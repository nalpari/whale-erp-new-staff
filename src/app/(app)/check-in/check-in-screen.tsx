"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Alert, BottomSheet, Button, Dock, MaskIcon, Toast, WorkTimeBar, afterSheetsClose } from "@/components/common";
import {
  distanceMeters,
  elapsedLabel,
  elapsedOf,
  kstMonthDayTime,
  kstTime,
  recordedReasonLabel,
  reviewReasonOf,
  termsCoverMap,
  type AttendanceKind,
  type RegisterProblem,
  type ReviewReason,
} from "@/lib/attendance-rules";
import { kstToday, stampLabel } from "@/lib/attendance-history";
import { browserLocation, checkAppConnection, readDeviceLocation, type AppProblem } from "@/lib/device-location";
import { isInApp } from "@/lib/native-bridge";
import type { AttendanceRecordResult, MyAttendance } from "@/lib/my-attendance";
import { nocontractHref, type CheckInSignWaiting } from "@/lib/sign-request";
import { changeConsentAction } from "../me/actions";
import { recordLocationReadAction, registerAttendanceAction } from "./actions";
import { Clock, GeoBlank, GeoMap, SiteCard, Sunken, Values } from "./check-in-parts";
import { KakaoGeoMap } from "./kakao-map";

/**
 * 휴대전화 위치. 출퇴근 탭에 들어올 때와 출근 · 퇴근 버튼을 누를 때 읽는다(ATT-22 v229, 2026-10-28 재영). 탭에서 읽은 위치는 지도에
 * 보여 주기만 하고, 판정은 버튼을 누를 때 다시 읽어 정한다 — 화면을 열어 둔 사이에 움직일 수 있다. 판정은 여기서 끝난다 —
 * 좌표는 서버로 보내지 않는다(ATT-05). 위치 조작 감지(ATT-21)는 운영체제가 알려 줄 때만 판정한다 — 설치형 앱 안에서는 앱이 좌표와
 * 모의 위치 여부를 같은 측정값에서 넘기고(measureLocation), 브라우저 위치(Geolocation API)는 모의 위치 여부를 알려 주지 않아 false 다.
 * 오차도 따로 판정하지 않는다(ATT-4).
 */
type Geo =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "denied" }
  | { status: "unavailable" }
  | { status: "broken"; reason: AppProblem }
  | { status: "ok"; distance: number; inRange: boolean; mocked: boolean; position: { latitude: number; longitude: number } };

/** 위치 읽음(확인자료)을 남기는 서버 요청이 예외로 끝났을 때(네트워크 끊김 등). 위치는 아직 읽지 않았다. */
const LOCATION_READ_REQUEST_FAILED = "요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요";

type Sheet = "consent" | "bye" | "hifar" | "dup" | "nopunch" | "nocontract" | "noperiod" | "closed" | null;

/** 화면이 미리 아는 출근 막힘(checkInBlock)마다 여는 시트 */
const blockSheet = { STORE_CLOSED: "closed", CONTRACT_PENDING_SIGNATURE: "nocontract", NO_CONTRACT: "noperiod" } as const satisfies Record<
  NonNullable<MyAttendance["checkInBlock"]>["reason"],
  Sheet
>;

/**
 * 앱 안인데 앱 위치를 받지 못했을 때의 안내(2026-11-23 창수 결정, 재영 #90 리뷰). 일시 장애(not-ready)는 출근 · 퇴근 버튼 대신
 * 「다시 시도」 버튼을 보이고, 계속되면 근무지 관리자가 관리자 웹에서 출퇴근을 대신 등록할 수 있게 문의로 잇는다.
 * 「업데이트」 안내는 실제로 앱과 약속이 어긋날 때만 보인다.
 */
const appProblemText: Record<AppProblem, string> = {
  "not-ready": "앱 연결이 잠깐 안 됐습니다. 다시 시도를 눌러 주세요. 계속되면 근무지 관리자에게 출퇴근 등록을 요청해 주세요.",
  forbidden: "지금 주소에서는 앱으로 위치를 확인할 수 없습니다. 근무지 관리자에게 출퇴근 등록을 요청해 주세요.",
  mismatch: "앱에서 위치를 받지 못했습니다. 앱을 최신 버전으로 업데이트하고, 계속되면 근무지 관리자에게 문의해 주세요.",
};

const GEO_OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 15_000, maximumAge: 0 };

/** 이미 출근 시트의 출근 시각 — 오늘이면 「오늘 09:02」(데모 check-in dup), 전날 연 출근이면 「10/24 09:02」 */
const checkedInLabel = (at: Date, now: Date) => (kstToday(at) === kstToday(now) ? `오늘 ${kstTime(at)}` : kstMonthDayTime(at));

// 출퇴근 등록 화면(목업 attendance.html · 데모 check-in). 출근은 확인 없이 바로 기록하고(ATT-9), 퇴근은 확인 시트를 한 번
// 거친다(WHALEERP-215). 반경 밖은 출근 · 퇴근 모두 시트에서 확인 필요가 붙는다고 알리고 받는다(ATT-11).
export function CheckInScreen({
  header,
  data,
  mapKey,
  signWaiting,
  pausedAt,
}: {
  /** 화면 머리줄 — 퇴근을 마친 화면에서는 그리지 않는다(데모 check-in done) */
  header: ReactNode;
  data: MyAttendance;
  mapKey: string | null;
  /** 위치 수집을 일시 중지한 시각(ISO, 내 정보 api). 일시 중지가 아니거나 못 받았으면 null */
  pausedAt: string | null;
  /** 출근이 체결할 계약(서명 대기 · 직원 수정 요청)으로 막혔을 때 계약 미체결 시트가 잇는 계약서(146). 막히지 않았으면 null */
  signWaiting: CheckInSignWaiting | null;
}) {
  const { store, locationConsent: consent, openCheckIn, checkInBlock } = data;
  const located = store.isLocationApplied;
  const target = store.latitude !== null && store.longitude !== null ? { latitude: store.latitude, longitude: store.longitude } : null;
  const needsConsent = located && (consent.state === "NOT_AGREED" || consent.state === "WITHDRAWN" || consent.needsReconsent);
  const paused = located && consent.state === "PAUSED";
  const canLocate = located && target !== null && !paused && !needsConsent;
  // 탭 진입 때 읽기 · 카카오 지도에 내 위치 그리기는 그 둘을 담은 약관(LOCATION v1.1)에 동의했을 때만 — api 가 아직 v1.1 을
  // 시행하지 않았으면(배포 순서 · 롤백) v1.0 동의로는 하지 않는다 — 버튼을 누를 때만 읽고, 지도는 근무지만 그린다(내 위치 없이 거리만
  // 알림, 2026-10-28 PR #45 리뷰)
  const mapConsented = termsCoverMap(consent.termsVersion);
  const working = openCheckIn?.staffMemberId === data.staffMemberId ? openCheckIn : null;

  const [geo, setGeo] = useState<Geo>({ status: "idle" });
  // 탭에 들어올 때 읽은 내 위치 — 지도에 보여 주기만 하고 판정 · 등록에는 쓰지 않는다(ATT-22 v229). 못 읽었으면 null
  const [seen, setSeen] = useState<Extract<Geo, { status: "ok" }> | null>(null);
  // 이번 버튼에서 읽은 위치 읽음 — 범위 밖 출근 · 퇴근 확인 시트가 등록할 때 함께 보낸다
  const [readId, setReadId] = useState<number | null>(null);
  const [sheet, setSheet] = useState<Sheet>(needsConsent ? "consent" : null);
  // 출근을 누른 뒤에야 api 가 체결할 계약(서명 대기 · 직원 수정 요청)으로 막았을 때 그 응답이 지목한 계약 — 화면이 미리 몰랐던(signWaiting 없음) 경우에 시트가 그 계약서로 잇는다
  const [pressBlockedId, setPressBlockedId] = useState<number | null>(null);
  const [declined, setDeclined] = useState(false);
  const [done, setDone] = useState<AttendanceRecordResult | null>(null);
  const [toast, setToast] = useState<{ key: number; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [now, setNow] = useState(() => new Date());

  // 현재 시각 · 근무 경과는 30초마다 다시 센다
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const { latitude, longitude, radiusMeters } = store;
  // 앱 안이면 앱이 잰 좌표와 모의 위치 여부를, 브라우저면 브라우저 위치를 쓴다(readDeviceLocation)
  const locate = useCallback(
    async (): Promise<Geo> => {
      if (latitude === null || longitude === null) return { status: "unavailable" };
      const read = await readDeviceLocation({ fromBrowser: () => browserLocation(GEO_OPTIONS) });
      if (read.status !== "ok") return read;
      const position = { latitude: read.latitude, longitude: read.longitude };
      const distance = distanceMeters(position, { latitude, longitude });
      return { status: "ok", distance, inRange: distance <= radiusMeters, mocked: read.mocked, position };
    },
    [latitude, longitude, radiusMeters],
  );

  // 탭에 들어오면 한 번 위치를 읽는다. 버튼과 같이 위치 읽음(확인자료)을 먼저 남기고, 남기지 못했으면 읽지 않는다 — 이때는 시트를
  // 띄우지 않고 근무지만 그린 지도로 둔다(까닭은 버튼을 누를 때 보인다). 버튼이 위치를 읽지 않는 상태면 탭에서도 읽지 않는다 —
  // 동의 없음 · 일시 중지 · 근무지 좌표 없음(canLocate), 근무 중이면 퇴근 기한 지남, 아니면 출근이 막혔거나(계약 대기 · 근무 기간 아님)
  // 다른 근무지에 열린 출근이 있을 때. 시행 중인 약관이 탭 진입 읽기를 담지 않았을 때(mapConsented)도 읽지 않는다.
  // 한 번만 읽도록 ref 로 막고 cleanup 으로 결과를 버리지 않는다 — 개발 모드(Strict Mode)는 effect 를 두 번 돌려, 결과를 버리면
  // 기록만 남고 위치를 그리지 못한다. 보여 주기만 하는 값이라 실패는 조용히 넘긴다
  const previewable = canLocate && mapConsented && (working ? !working.isCheckOutExpired : !checkInBlock && !openCheckIn);
  const previewed = useRef(false);
  useEffect(() => {
    if (!previewable || previewed.current) return;
    previewed.current = true;
    void (async () => {
      const read = await recordLocationReadAction(data.staffMemberId);
      if (!read.ok) return;
      const next = await locate();
      if (next.status === "ok") setSeen(next);
    })().catch((thrown: unknown) => console.error("[check-in-preview] 위치 미리보기 실패", thrown));
  }, [previewable, data.staffMemberId, locate]);

  // 알림은 시트가 실제로 닫힌 뒤에 띄운다 — 시트를 닫으면서 바로 띄우면 내려가는 동안(바깥 inert) 가려지고 화면 낭독기가 놓친다
  const show = (text: string) => afterSheetsClose(() => setToast({ key: Date.now(), text }));

  // 앱 연결이 잠깐 안 됐을 때(not-ready) 출근 · 퇴근 버튼 대신 보이는 「다시 시도」(2026-11-24 창수). 앱 연결(브리지)만 다시 확인하고
  // 위치는 읽지 않는다 — 위치는 출근 · 퇴근 버튼이 위치 읽음을 남긴 뒤에만 읽는다(ATT-22). 연결되면 원래 버튼으로 돌아가 다시 누르게 하고,
  // 이번에도 안 되면 안내를 그대로 둔다(관리자 대신 등록 안내 포함)
  const disconnected = geo.status === "broken" && geo.reason === "not-ready";
  const retryConnection = () =>
    startTransition(async () => {
      if (!(await checkAppConnection())) return show("아직 앱과 연결되지 않았습니다");
      setGeo({ status: "idle" });
      show(`앱과 다시 연결됐습니다. ${working ? "퇴근하기" : "출근하기"}를 눌러 주세요`);
    });
  const retryButton = (
    <Button disabled={pending || !canLocate} onClick={retryConnection}>
      다시 시도
    </Button>
  );

  const judged = located ? (geo.status === "ok" ? geo : null) : { inRange: true, mocked: false };
  const reasonFor = (kind: AttendanceKind) => (judged ? reviewReasonOf(kind, judged) : null);

  /** api 가 막은 까닭에 맞는 시트 · 상태로 */
  const fail = (problem: RegisterProblem) => {
    switch (problem.kind) {
      case "already-checked-in":
        return setSheet("dup");
      case "no-open-check-in":
        return setSheet("nopunch");
      case "contract-pending":
        setPressBlockedId(problem.contractId);
        return setSheet("nocontract");
      case "no-contract":
        return setSheet("noperiod");
      case "store-closed":
        return setSheet("closed");
      case "consent-required":
        setDeclined(false);
        return setSheet("consent");
      case "paused":
        return setSheet(null); // 화면을 다시 받아 일시 중지 화면으로 바뀐다
      default:
        setSheet(null);
        return setError(problem.message);
    }
  };

  const registerNow = async (kind: AttendanceKind, reason: ReviewReason | null, locationReadId: number | null) => {
    setError(null);
    const result = await registerAttendanceAction(kind, data.staffMemberId, reason, locationReadId);
    if (!result.ok) return fail(result.problem);
    setSheet(null);
    if (kind === "CHECK_OUT") setDone(result.record);
    else show(reason ? "출근을 등록했습니다 (관리자 확인 필요)" : "출근을 등록했습니다");
  };
  // 좌표 없는 근무지의 퇴근은 위치를 읽지 않으므로 위치 읽음도 보내지 않는다(api 가 위치 없이 받는다)
  const register = (kind: AttendanceKind, reason: ReviewReason | null) => startTransition(() => registerNow(kind, reason, target ? readId : null));

  /**
   * 버튼을 눌러 위치를 다시 읽는다(ATT-22) — 판정은 이 위치로 한다. api 에 위치 읽음(확인자료)을 먼저 남기고 그다음에 읽는다 — 확인자료 없이 위치를 읽는 일이
   * 없게(다른 기기에서 멈췄거나 철회했으면 api 가 막는다). 읽기가 실패해도 확인자료는 남아 있다. 읽은 위치로 판정한 확인 필요 사유와
   * 위치 읽음을 돌려주고, 남기지 못했거나 읽지 못했으면 null(화면이 까닭을 보인다).
   */
  const readLocation = async (kind: AttendanceKind): Promise<{ reason: ReturnType<typeof reviewReasonOf>; locationReadId: number } | null> => {
    setError(null);
    setGeo({ status: "loading" });
    // 예외가 나도 「위치를 확인하는 중」에 멈추지 않게 끝낸다. 서버 요청(확인자료 남기기)의 예외는 위치를 읽기 전이라 「위치를
    // 확인할 수 없음」이 아니라 요청 실패로 안내하고, 위치 읽기의 예외만 읽지 못함으로 둔다.
    let read: Awaited<ReturnType<typeof recordLocationReadAction>>;
    try {
      read = await recordLocationReadAction(data.staffMemberId);
    } catch (thrown) {
      console.error("[check-in] 위치 읽음을 남기지 못함", thrown);
      setGeo({ status: "idle" });
      setError(LOCATION_READ_REQUEST_FAILED);
      return null;
    }
    if (!read.ok) {
      setGeo({ status: "idle" });
      fail(read.problem);
      return null;
    }
    setReadId(read.locationReadId);
    let next: Geo;
    try {
      next = await locate();
    } catch (thrown) {
      console.error("[check-in] 위치를 읽지 못함", thrown);
      setGeo({ status: "unavailable" });
      return null;
    }
    setGeo(next);
    if (next.status !== "ok") return null;
    return { reason: reviewReasonOf(kind, next), locationReadId: read.locationReadId };
  };

  const pressCheckIn = () => {
    if (checkInBlock) return setSheet(blockSheet[checkInBlock.reason]);
    if (openCheckIn) return setSheet("dup");
    if (!located) return register("CHECK_IN", null);
    startTransition(async () => {
      const read = await readLocation("CHECK_IN");
      if (!read || read.reason === "blocked") return;
      if (read.reason) return setSheet("hifar");
      await registerNow("CHECK_IN", null, read.locationReadId);
    });
  };

  const pressCheckOut = () => {
    // 위치를 보지 않거나 근무지 좌표가 없으면 위치 없이 퇴근한다 — 열린 출근을 닫아야 다른 근무지 출근이 막히지 않는다(ATT-36)
    if (!located || !target) return setSheet("bye");
    startTransition(async () => {
      if (await readLocation("CHECK_OUT")) setSheet("bye");
    });
  };

  // 동의 시트는 지난 실패 문구 없이 연다 — 시트 안에 오류를 보이므로(아래 consent 시트)
  const openConsent = () => {
    setError(null);
    setSheet("consent");
  };
  const consentChange = (change: "location-agree" | "location-resume", done: string) =>
    startTransition(async () => {
      setError(null);
      // 동의는 시트에 보인 약관 버전으로 — 그사이 바뀌었으면 api 가 409 로 거절하고 다시 받은 시트가 새 문구를 보인다
      const result = await changeConsentAction(change, change === "location-agree" ? consent.termsVersion : undefined);
      if (!result.ok) return setError(result.error);
      setSheet(null);
      show(done);
    });

  const schedule = data.todaySchedules[0];
  const elapsed = working ? elapsedOf(new Date(working.recordedAt), now) : null;
  const distanceText = geo.status === "ok" ? `매장까지 ${distanceLabel(geo.distance)}` : "";
  const outOfRange = `${distanceText} · 출퇴근 범위 ${store.radiusMeters.toLocaleString("ko-KR")}m`;
  const workSummary = working && elapsed && (
    <Sunken>
      <Values
        rows={[
          ["출근", kstTime(new Date(working.recordedAt))],
          ["근무 시간", elapsedLabel(elapsed)],
        ]}
      />
    </Sunken>
  );

  // ── 화면 ──
  let body: ReactNode;
  let dock: ReactNode = null;
  // 근무 중 · 퇴근 완료 화면만 흰 바탕이다(정돈 시안 ⑯ · ⑰, 2026-11-20 사용자 지정) — 그 본문을 그리는 분기에서만 켠다
  let whitePage = false;

  if (done) {
    whitePage = true;
    // 퇴근 완료(정돈 시안 ⑰, 2026-11-20 사용자 지정): 남보라 체크 · 「HH:MM에 퇴근했습니다」 큰 제목 · 기록 상자 · 남보라 [홈으로].
    const checkedIn = done.checkInRecordedAt ? new Date(done.checkInRecordedAt) : null;
    const outAt = new Date(done.recordedAt);
    const rows: [string, string, boolean?][] = [
      ["근무지", done.storeName],
      ...(checkedIn ? ([["출근", kstTime(checkedIn)]] as [string, string][]) : []),
      ["퇴근", kstTime(outAt)],
      ...(checkedIn ? ([["근무 시간", elapsedLabel(elapsedOf(checkedIn, outAt)), true]] as [string, string, boolean][]) : []),
      ...(done.reviewReason ? ([["확인 필요", recordedReasonLabel(done.reviewReason) ?? "관리자 확인"]] as [string, string][]) : []),
    ];
    body = (
      <>
        <div className="flex flex-col items-center gap-[14px] pt-[16px] text-center break-keep">
          <span aria-hidden className="flex size-[56px] items-center justify-center rounded-full bg-staff-primary text-white">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h2 className="text-[24px] leading-[1.42] font-bold">
            <span className="text-staff-primary tabular-nums">{kstTime(outAt)}</span>에
            <br />
            퇴근했습니다
          </h2>
          <p className="text-[15px] text-staff-text-sub">오늘도 수고하셨습니다.</p>
        </div>
        {/* 줄 사이 #e4e8ef — staff-bg 바탕 위에서 옅은 테두리(staff-border-light)는 보이지 않아 한 단계 진하게 */}
        <dl className="overflow-hidden rounded-[16px] border border-staff-border bg-staff-bg">
          {rows.map(([label, value, strong]) => (
            <div key={label} className="flex gap-[12px] border-t border-[#e4e8ef] px-[18px] py-[13px] text-[14px] first:border-t-0">
              <dt className="w-[64px] shrink-0 text-staff-text-muted">{label}</dt>
              <dd className={`min-w-0 flex-1 ${strong ? "font-bold" : ""}`}>{value}</dd>
            </div>
          ))}
        </dl>
      </>
    );
    dock = (
      <Button href="/home">
        홈으로
      </Button>
    );
  } else if (paused) {
    body = (
      <>
        <GeoBlank tone="warning" text="위치 수집이 일시 중지되었습니다" />
        <Alert tone="warning">
          <strong>일시 중지 중에는 앱으로 출퇴근을 등록할 수 없습니다.</strong>
          <br />
          다시 켜거나, 근무지 관리자에게 문의해 주세요.
        </Alert>
        <Sunken prose label="다시 켜면 바로 등록할 수 있습니다">
          <b>새로 동의하지 않아도 됩니다.</b>
          {pausedAt && (
            <>
              <br />
              {stampLabel(pausedAt)}부터 일시 중지 중입니다.
            </>
          )}
        </Sunken>
      </>
    );
    dock = (
      <>
        <Button disabled={pending} onClick={() => consentChange("location-resume", "위치 수집을 다시 켰습니다")}>
          다시 켜기
        </Button>
        <Button variant="ghost" href="/me/consents/location">
          내 정보에서 관리
        </Button>
      </>
    );
  } else if (needsConsent && declined) {
    body = (
      <>
        <GeoBlank tone="muted" text="위치정보 동의가 필요합니다" />
        <Alert tone="danger">
          <strong>위치정보 이용에 동의하지 않으면 앱으로 출퇴근을 등록할 수 없습니다.</strong>
          <br />
          출퇴근 기록은 근무지 관리자에게 문의해 주세요.
          <br />
          {consent.state === "NOT_AGREED" ? "내 정보의 「동의하기」에서 직접 동의할 수 있습니다." : "내 정보의 「다시 동의하기」에서 직접 다시 동의할 수 있습니다."}
        </Alert>
        <Sunken prose label="관리자가 대신 등록하면">
          관리자가 <b>대신 등록</b>한 기록은 출퇴근 현황에 연필 표시로 보입니다.
        </Sunken>
      </>
    );
    // 다시 동의는 내 정보 › 출퇴근 위치정보 이용 동의 상세에서 한다(안내 문구가 가리키는 이름은 그 카드의 버튼과 같다 — 처음이면 「동의하기」). 일시 중지 화면처럼
    // 내 정보로 가는 버튼을 둔다 — 안내만 있고 갈 길이 없으면 막힌 화면이 된다(재영 리뷰 #77)
    dock = (
      <Button variant="ghost" href="/me/consents/location">
        내 정보에서 관리
      </Button>
    );
  } else {
    // 지도 위 안내 — 다시 읽는 중 · 탭에서 읽은 거리 · 버튼 안내 순
    const waitText =
      geo.status === "loading"
        ? // 앱 안에서는 처음에 OS 권한 창이 뜰 수 있고, 앱이 최대 75초까지 기다린다
          isInApp()
          ? "위치를 확인하는 중입니다. 권한 창이 떠 있으면 골라 주세요"
          : "위치를 확인하는 중입니다"
        : seen
          ? `매장까지 ${distanceLabel(seen.distance)}`
          : `${working ? "퇴근하기" : "출근하기"}를 누르면 위치를 확인합니다`;
    // 위치 블록: 위치를 보지 않는 근무지는 지도 없이 시각만 보인다
    const geoBlock = !located ? null : !target ? (
      <>
        <GeoBlank tone="muted" text="근무지 위치가 없습니다" />
        <Alert tone="warning">근무지 위치가 등록되지 않아 매장 안인지 확인할 수 없습니다. 근무지 관리자에게 문의해 주세요.</Alert>
      </>
    ) : needsConsent ? (
      <GeoBlank tone="muted" text="위치정보 동의 뒤에 위치를 확인합니다" />
    ) : geo.status === "idle" || geo.status === "loading" ? (
      // 버튼에서 읽은 위치가 아직 없으면(누르기 전 · 다시 읽는 중 · 남기지 못함) 탭에서 읽은 내 위치를 그린다. 그것도 없으면 근무지만 그린다
      <KakaoGeoMap
        appKey={mapKey}
        store={target}
        me={mapConsented && seen ? { ...seen.position, inRange: seen.inRange } : undefined}
        radiusMeters={store.radiusMeters}
        caption={waitText}
        fallback={seen ? <GeoMap tone={seen.inRange ? "in" : "out"} caption={waitText} /> : <GeoBlank tone="muted" text={waitText} />}
      />
    ) : geo.status === "denied" ? (
      <>
        <GeoBlank tone="muted" text="위치를 확인할 수 없습니다" />
        <Alert tone="danger">
          <strong>위치 권한이 꺼져 있습니다.</strong>
          <br />
          출퇴근하려면 설정에서 위치 접근을 허용해 주세요.
        </Alert>
      </>
    ) : geo.status === "broken" ? (
      <>
        <GeoBlank tone="muted" text="위치를 확인할 수 없습니다" />
        <Alert tone="warning">{appProblemText[geo.reason]}</Alert>
      </>
    ) : geo.status === "unavailable" ? (
      <>
        <GeoBlank tone="muted" text="위치를 확인할 수 없습니다" />
        <Alert tone="warning">지금 위치를 읽지 못했습니다. 잠시 뒤 다시 확인해 주세요.</Alert>
      </>
    ) : geo.mocked && !working ? (
      // 위치 조작 감지 — 출근은 막는다(ATT-21). 다시 확인 버튼은 두지 않고 출근을 다시 누르게 한다(2026-10-26 재영, ATT-22)
      <>
        <GeoBlank tone="muted" text="출근할 수 없습니다" />
        <Alert tone="danger">
          <strong>모의 위치가 켜져 있습니다.</strong>
          <br />
          모의 위치 설정이나 가상 위치 앱을 끄고 다시 시도해 주세요.
        </Alert>
      </>
    ) : !mapConsented ? (
      // 카카오 지도에 내 위치를 그리는 데 동의하지 않았으면 근무지만 그린 지도를 그대로 두고 거리만 알린다
      <KakaoGeoMap
        appKey={mapKey}
        store={target}
        radiusMeters={store.radiusMeters}
        caption={distanceText}
        fallback={<GeoMap tone={geo.inRange ? "in" : "out"} caption={distanceText} />}
      />
    ) : (
      <KakaoGeoMap
        appKey={mapKey}
        store={target}
        me={{ ...geo.position, inRange: geo.inRange }}
        radiusMeters={store.radiusMeters}
        caption={distanceText}
        fallback={<GeoMap tone={geo.inRange ? "in" : "out"} caption={distanceText} />}
      />
    );
    const out = geo.status === "ok" && !geo.inRange;
    // 위치를 보는 근무지는 근무지 좌표가 있어야 버튼을 눌러 위치를 읽을 수 있다
    const usable = !located || canLocate;

    if (working?.isCheckOutExpired) {
      // 출근한 다음 날이 지난 열린 출근은 앱으로 닫을 수 없다(api 409 CHECK_OUT_EXPIRED) — 근무 경과 · 퇴근 버튼 대신 관리자 보정을
      // 안내하고 위치도 읽지 않는다
      body = (
        <>
          <SiteCard title="퇴근 등록 기한이 지났습니다" sub={`${kstMonthDayTime(new Date(working.recordedAt))}에 출근했습니다`} />
          <Alert tone="warning">
            퇴근은 출근한 다음 날까지 등록할 수 있습니다. <strong>근무지 관리자에게 퇴근 보정</strong>을 요청해 주세요. 보정되면 다시 출근할 수
            있습니다.
          </Alert>
        </>
      );
    } else if (working && elapsed) {
      whitePage = true;
      body = (
        <>
          {geoBlock}
          {/* 근무 중 상자 — 흰 바탕 · 옅은 테두리(연보라 판은 튀었다), 근무지 이름은 머리줄에 있어 뺐다. 근무 중 점은 초록(2026-11-24 사용자 지정) */}
          <section className="flex items-center gap-[12px] rounded-[18px] border border-staff-border-light bg-white px-[20px] py-[16px]">
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="flex items-baseline gap-[4px] text-staff-text">
                <span className="text-[24px] leading-[1.25] font-bold tabular-nums">{kstTime(new Date(working.recordedAt))}</span>
                <span className="text-[14px] font-semibold">출근</span>
                <span className="ml-[12px] text-[13px] font-semibold">
                  <span aria-hidden className="mr-[6px] inline-block size-[7px] rounded-full bg-staff-success align-[1px] shadow-[0_0_0_3px_rgba(34,197,94,0.18)]" />
                  근무 중
                </span>
              </p>
            </div>
          </section>
          {out && (
            <Alert tone="warning">
              <strong>매장 범위 밖입니다.</strong>
              <br />
              여기서 퇴근하면 <strong>관리자 확인이 필요한 기록</strong>으로 남습니다.
            </Alert>
          )}
          <section className="flex flex-col gap-[12px] rounded-[18px] border border-staff-border bg-white px-[18px] pt-[16px] pb-[12px]">
            <div className="flex items-center justify-between gap-[8px]">
              <h2 className="text-[15px] font-bold">오늘 근무</h2>
              {/* 범례 — 점선 칸은 예정, 보라 칸은 실제 근무(전에는 막대 아래 문장으로 알렸다). 색은 WorkTimeBar 의 점선 #b6c1d5 · 바탕 #edf0f6 · 실제 근무 #7676e4 그대로 */}
              <p className="flex items-center gap-[10px] text-[12px] text-staff-text-sub">
                {schedule && (
                  <span className="flex items-center gap-[4px]">
                    <span aria-hidden className="h-[10px] w-[16px] rounded-[3px] border border-dashed border-[#b6c1d5] bg-[#edf0f6]" />
                    예정 {schedule.startTime} ~ {schedule.endTime}
                  </span>
                )}
                <span className="flex items-center gap-[4px]">
                  <span aria-hidden className="h-[10px] w-[16px] rounded-[3px] bg-[#7676e4]" />
                  실제 근무
                </span>
              </p>
            </div>
            <WorkTimeBar
              schedule={schedule && { start: schedule.startTime, end: schedule.endTime }}
              worked={{ start: kstTime(new Date(working.recordedAt)), end: kstTime(now) }}
              ongoing
            />
          </section>
          <Clock center label="근무 시간" note={`현재 시각 ${kstTime(now)}`}>
            {elapsed.hours}
            <span className="mr-[8px] ml-[2px] text-[16px]">시간</span>
            {elapsed.minutes}
            <span className="ml-[2px] text-[16px]">분</span>
          </Clock>
        </>
      );
      dock = (
        <>
          {/* 위치를 보지 않거나 근무지 좌표가 없는 퇴근은 앱 연결 없이도 되므로 다시 시도로 가리지 않는다(ATT-36) */}
          {disconnected && located && target ? (
            retryButton
          ) : (
            <Button disabled={pending || !(usable || !target)} onClick={pressCheckOut}>
              퇴근하기
            </Button>
          )}
        </>
      );
    } else {
      body = (
        <>
          {geoBlock}
          {out ? (
            <>
              <Alert tone="warning">
                <strong>매장 범위 밖입니다.</strong>
                <br />
                여기서 출근하면 <strong>관리자 확인이 필요한 기록</strong>으로 남습니다.
                <br />
                근무지가 맞는지 확인해 주세요.
              </Alert>
              <section className="flex flex-col rounded-[18px] border border-staff-border-light bg-white p-[20px]">
                <h2 className="text-[13px] font-semibold text-staff-text-sub">근무지</h2>
                <p className="pt-[6px] text-[16px] font-bold">{store.name}</p>
                {store.address && <p className="pt-[3px] text-[12px] text-staff-text-muted">{store.address}</p>}
              </section>
            </>
          ) : (
            // 근무지 이름 상자 대신 지도 바로 아래 위치 상태 한 줄 — 근무지는 머리줄에 있고, 연보라 상자는 튀었다(2026-11-24 사용자 지정)
            <LocationNote
              ok={located && geo.status === "ok"}
              text={
                !located
                  ? "위치를 확인하지 않는 근무지입니다"
                  : geo.status === "ok"
                    ? "출퇴근할 수 있는 위치입니다"
                    : // 읽는 중 · 누르기 전 안내는 바로 위 지도 안내와 같은 말이라 두지 않는다. 다만 탭에서 미리 읽은 거리가
                      // 지도 위에 보이면(「매장까지 N」) 누를 때 다시 확인한다는 말이 화면에 없어 둔다
                      geo.status !== "loading" && seen
                      ? "출근하기를 누르면 위치를 확인합니다"
                      : undefined
              }
            />
          )}
          {schedule && (
            <section className="flex flex-col gap-[7px] rounded-[18px] border border-staff-border-light bg-white p-[20px]">
              <h2 className="text-[13px] font-semibold text-staff-text-sub">오늘 근무</h2>
              {data.todaySchedules.map((s) => (
                <div key={s.startAt} className="flex items-center gap-[8px]">
                  <p className="min-w-0 flex-1 text-[20px] font-bold tracking-[-0.42px]">
                    {s.startTime} – {s.endTime}
                  </p>
                  {s.breakMinutes > 0 && (
                    <span className="rounded-[8px] bg-staff-info-bg px-[10px] py-[4px] text-[12px] font-semibold text-staff-text-sub">휴게 {s.breakMinutes}분</span>
                  )}
                </div>
              ))}
            </section>
          )}
          <Clock center label="현재 시각" dim={!usable || out}>
            {kstTime(now)}
          </Clock>
        </>
      );
      dock = (
        <>
          {/* 동의 시트를 닫기로 접었으면 다시 열 길이 있어야 한다 — 꺼진 출근 버튼만 남기지 않는다 */}
          {needsConsent ? (
            <Button disabled={pending} onClick={openConsent}>
              위치정보 동의하기
            </Button>
          ) : disconnected && located ? (
            retryButton
          ) : (
            <Button disabled={pending || !usable} onClick={pressCheckIn}>
              출근하기
              <Image src="/icons/arrow-right.svg" alt="" width={14} height={12} />
            </Button>
          )}
        </>
      );
    }
  }

  const byeReason = reasonFor("CHECK_OUT");
  const checkOutReason = byeReason === "blocked" ? null : byeReason;

  return (
    <>
      <div className={`flex flex-1 flex-col ${whitePage ? "bg-white" : ""}`}>
        {!done && header}
        <main className="flex flex-1 flex-col gap-[12px] px-[24px] pt-[12px] pb-[8px] leading-[1.5]">
          {error && <Alert tone="danger">{error}</Alert>}
          {body}
        </main>
        {dock && <Dock onPage>{dock}</Dock>}
      </div>

      {/* 위치정보 동의(운영 정책 ATT-06 · ATT-23): 서비스 약관과 따로, 첫 출근 등록 때 · 약관 버전이 바뀌면 다시. 문구는 법무 검토 중(ATT-8) — 반경 밖 확인 필요 표시 문장은 2026-10-26 재영 안(v1.1 갈래의 「와 사유」는 WHALEERP-780 · ATT-06 — 약관 본문이 아닌 시트 요약이라 약관 버전은 올리지 않는다),
          탭 진입 때 읽기 · 카카오 전달은 2026-10-28 재영 안(ATT-05 · ATT-22 v229). 카카오 전달을 「제공」 · 「위탁」 중 무엇으로 쓸지는 법무 결과에 따라 고친다.
          문구는 버전 갈래별 고정 요약이다 — 새 버전이 받는 곳 · 쓰는 곳을 바꾸면 갈래를 더한다. 문구는 시행 중인 약관 버전(mapConsented)에 맞춘다 — api 는 동의를 그 버전으로 기록하므로, v1.1 미만이면 v1.0 문구를 보여야
          보인 고지와 기록이 맞는다(배포 사이 · 롤백, 2026-10-28 PR #45 리뷰). v1.0 문구는 이미 나가 동의를 받은 문구라 고치지 않는다. */}
      <BottomSheet open={sheet === "consent"} onClose={() => setSheet(null)} title="위치정보 수집·이용 동의">
        {mapConsented ? (
          <p className="text-[14px] text-staff-text-sub [&_b]:font-bold [&_b]:text-staff-text">
            출퇴근 탭에 들어올 때와 출근 · 퇴근 버튼을 누를 때 위치를 읽어 <b>매장 안인지</b> 확인하고, 지도에 근무지와 내 위치를 보여
            줍니다. <b>위치는 서버로 보내지 않습니다.</b> 다만 지도를 보여 주려고 <b>카카오 지도에 대략적인 위치</b>가 전달됩니다.
            기록에는 <b>출퇴근 시각</b>이 남습니다. 반경 밖이면 <b>확인 필요 표시와 사유만</b> 남고 관리자 검토 뒤 지웁니다.
          </p>
        ) : (
          <p className="text-[14px] text-staff-text-sub [&_b]:font-bold [&_b]:text-staff-text">
            출근 · 퇴근 버튼을 누를 때 <b>매장 안인지</b>를 위치로 확인합니다. <b>위치는 휴대전화 안에서만 확인하고 서버로 보내지 않습니다.</b>{" "}
            기록에는 <b>출퇴근 시각</b>이 남습니다. 반경 밖이면 <b>확인 필요 표시만</b> 남고 관리자 검토 뒤 지웁니다.
          </p>
        )}
        <Sunken>
          <Values
            rows={
              mapConsented
                ? [
                    ["쓰는 곳", "출퇴근 등록 판정 · 출퇴근 화면 지도 표시"],
                    ["남기는 것", "출퇴근 시각 · 반경 밖이면 확인 필요 표시와 사유(관리자 검토 뒤 지움)"],
                    ["전달하는 곳", "카카오(지도 표시, 대략적인 위치)"],
                    ["동의 철회", "내 정보에서 언제든"],
                  ]
                : [
                    ["쓰는 곳", "출퇴근 등록 판정"],
                    ["남기는 것", "출퇴근 시각 · 반경 밖이면 확인 필요 표시(관리자 검토 뒤 지움)"],
                    ["동의 철회", "내 정보에서 언제든"],
                  ]
            }
          />
        </Sunken>
        <p className="text-[12px] font-bold text-staff-text-sub">동의해야 앱으로 출퇴근을 등록할 수 있습니다.</p>
        <p className="text-[12px] text-staff-text-sub">
          서비스 약관과 따로 받는 동의입니다. 동의하지 않으면 출퇴근 기록을 근무지 관리자에게 문의해야 합니다.
          {consent.termsVersion && <span className="text-staff-text-muted"> 위치정보 수집·이용 동의 {consent.termsVersion}</span>}
        </p>
        {/* 시트가 화면을 가리므로 동의 실패(그사이 약관이 바뀐 409 등)는 시트 안에서 알린다 — 409 뒤에는 다시 받은 새 문구가 위에 보인다 */}
        {error && <Alert tone="danger">{error}</Alert>}
        <Button disabled={pending} onClick={() => consentChange("location-agree", "위치정보 수집에 동의했습니다")}>
          동의합니다
        </Button>
        <Button
          variant="ghost"
          disabled={pending}
          onClick={() => {
            setDeclined(true);
            setSheet(null);
          }}
        >
          동의하지 않습니다
        </Button>
      </BottomSheet>

      {/* 퇴근 확인(WHALEERP-215): 바로 퇴근하지 않는다. 닫거나 뒤로 가면 아무것도 남지 않는다. */}
      <BottomSheet
        open={sheet === "bye"}
        onClose={() => setSheet(null)}
        title={checkOutReason === "MOCK_LOCATION" ? "모의 위치 상태로 퇴근하시겠습니까?" : checkOutReason ? "현재 매장 범위 밖에 있습니다." : "퇴근하시겠습니까?"}
        description={
          // 매장 범위 밖: 제목은 지금 상황, 본문 끝에 묻는 말(2026-11-23 사용자 지정)
          checkOutReason === "MOCK_LOCATION"
            ? "관리자 확인이 필요한 기록으로 남습니다.\n퇴근하면 오늘 근무가 종료됩니다."
            : checkOutReason
            ? "지금 퇴근하면 관리자 확인이 필요한 기록으로 남으며, 오늘 근무가 종료됩니다.\n퇴근하시겠습니까?"
            : "퇴근하면 오늘 근무가 종료됩니다.\n다시 출근하려면 출근을 새로 등록해야 합니다."
        }
        closeLabel="취소"
      >
        {workSummary}
        {checkOutReason === "OUT_OF_RADIUS_CHECKOUT" && <Alert tone="warning">{outOfRange}</Alert>}
        {checkOutReason === "MOCK_LOCATION" && <Alert tone="warning">사유 · 모의 위치 감지</Alert>}
        <Button disabled={pending} onClick={() => register("CHECK_OUT", checkOutReason)}>
          퇴근하기
        </Button>
      </BottomSheet>

      {/* 범위 밖 출근(ATT-11): 확인 필요로 받는다. 근무지 자동 선택이 없어(ATT-07) 출근할 근무지 이름을 크게 보인다. */}
      <BottomSheet
        open={sheet === "hifar"}
        onClose={() => setSheet(null)}
        title="현재 매장 범위 밖에 있습니다."
        description={"지금 출근하면 관리자 확인이 필요한 기록으로 남습니다.\n출근하시겠습니까?"}
        closeLabel="취소"
      >
        <Sunken prose label="출근할 근무지">
          <p className="text-[16px] font-bold text-staff-text">{store.name}</p>
          <p className="pt-[3px] text-[12px] text-staff-text-muted">근무지가 다르면 취소한 뒤 홈에서 근무지를 바꿔 주세요.</p>
        </Sunken>
        <Alert tone="warning">{outOfRange}</Alert>
        <Button disabled={pending} onClick={() => register("CHECK_IN", "OUT_OF_RADIUS_CHECKIN")}>
          출근하기
        </Button>
      </BottomSheet>

      <BottomSheet
        open={sheet === "dup"}
        onClose={() => setSheet(null)}
        title="이미 출근했습니다"
        description={
          openCheckIn?.isCheckOutExpired
            ? `${kstMonthDayTime(new Date(openCheckIn.recordedAt))}에 ${openCheckIn.storeName}에 출근했고 퇴근 등록 기한이 지났습니다. 그 근무지 관리자에게 퇴근 보정을 요청해 주세요.`
            : openCheckIn
            ? <>{`${checkedInLabel(new Date(openCheckIn.recordedAt), now)}에 ${openCheckIn.storeName}에 출근했습니다.\n`}<strong>퇴근을 먼저 등록해 주세요.</strong></>
            : <>{"이미 출근한 기록이 있습니다.\n"}<strong>퇴근을 먼저 등록해 주세요.</strong></>
        }
      >
        {openCheckIn && !openCheckIn.isCheckOutExpired && openCheckIn.staffMemberId !== data.staffMemberId && (
          <Sunken prose>
            <b>{openCheckIn.storeName}</b>에서 퇴근하려면 홈이나 근무 정보에서 근무지를 그곳으로 바꿔 주세요.
          </Sunken>
        )}
      </BottomSheet>

      <BottomSheet
        open={sheet === "nopunch"}
        onClose={() => setSheet(null)}
        title="출근 기록이 없습니다"
        description={<>{"출근을 등록해야 퇴근할 수 있습니다.\n"}<strong>오늘 출근을 등록하지 못했다면 관리자에게 알려 주세요.</strong></>}
      >
        <Sunken prose>관리자는 최근 3개월 이내의 기록만 수정할 수 있습니다.</Sunken>
      </BottomSheet>

      {/* 근로계약 기간 밖 출근(ATT-08 · ATT-12): 직원 서명 대기나 직원 수정 요청 계약이 있으면(수정 요청만 있어도 같다, CTR-27 · WHALEERP-777)
          경고판(확인할 계약 수 · 남은 기한)과 [계약서 보기]로 그 계약서(staff #44)에 잇는다(146). 두 시트 본문 첫 문장은 정책 문구 그대로. 출근을 누른 뒤 api 가 막았는데 화면이 미리 몰랐으면
          (signWaiting 없음) api 응답이 지목한 계약서로, 그것도 없으면 그 근무지 계약서 목록으로 간다. 남은 기한이 7일 이내면 기한 글자만 굵게(홈 카드와 같다) */}
      <BottomSheet
        open={sheet === "nocontract"}
        onClose={() => setSheet(null)}
        title="근로계약을 체결해야 출근할 수 있습니다"
        description="오늘 날짜가 들어간 서명 완료 근로계약이 있어야 출퇴근을 등록할 수 있습니다."
      >
        {signWaiting && signWaiting.count !== null && signWaiting.count > 0 && (
          <Link
            href={signWaiting.href}
            transitionTypes={["nav-forward"]}
            className="flex min-h-[52px] items-center gap-[12px] rounded-[12px] bg-[#fff6e5] p-[14px] text-[#956013] transition-opacity duration-150 ease-out active:opacity-80"
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[14px] font-semibold">확인할 근로계약서 {signWaiting.count}건</span>
              <span className="sr-only">, </span>
              {/* 기한이 없는 서명 대기(api 는 발송 때 기한을 넣어 나오지 않는다 — 방어용)는 홈 카드와 같은 글자 */}
              <span className={`text-[12px] ${signWaiting.urgent ? "font-bold" : ""}`}>{signWaiting.left ?? "서명을 기다립니다"}</span>
            </span>
            <MaskIcon src="/icons/chevron-right-muted.svg" size={12} flipY />
          </Link>
        )}
        <Button href={nocontractHref(signWaiting, store.storeId, pressBlockedId)} transitionTypes={["nav-forward"]}>
          계약서 보기
        </Button>
      </BottomSheet>

      <BottomSheet
        open={sheet === "noperiod"}
        onClose={() => setSheet(null)}
        title="오늘은 근로계약 기간이 아닙니다"
        description={<>{"오늘 날짜가 들어간 서명 완료 근로계약이 있어야 출퇴근을 등록할 수 있습니다.\n"}<strong>근무지 관리자에게 문의해 주세요.</strong></>}
      >
        {null}
      </BottomSheet>

      {/* 폐점한 근무지(WHALEERP-643) — 출근은 막고 폐점 전에 연 출근의 퇴근은 받는다. 직원 앱에는 「폐점」을 보이지 않는다 — 폐점은 시스템을
          쓰지 않는 것일 뿐 실제로 문을 닫은 게 아닐 수 있다(2026-11-03 재영) */}
      <BottomSheet open={sheet === "closed"} onClose={() => setSheet(null)} title="이 근무지에서는 출근을 등록할 수 없습니다">
        <Sunken prose>근무지 관리자에게 문의해 주세요.</Sunken>
      </BottomSheet>

      {toast && <Toast key={toast.key}>{toast.text}</Toast>}
    </>
  );
}

/** 「850m」 · 「23.7km」 — 1km 가 넘으면 km 로 줄인다(2026-11-24 사용자 지정: 「23,723m」은 읽기 어려웠다) */
function distanceLabel(meters: number): string {
  return meters < 1000 ? `${Math.round(meters).toLocaleString("ko-KR")}m` : `${(meters / 1000).toFixed(1)}km`;
}

/** 지도 아래 위치 상태 한 줄 — 확인됨은 초록 체크, 그 밖은 회색 안내 아이콘. 문구가 없으면 그리지 않는다 */
function LocationNote({ ok, text }: { ok: boolean; text?: string }) {
  if (!text) return null;
  return (
    <p className={`flex items-center gap-[6px] px-[4px] text-[13px] ${ok ? "text-[#13785e]" : "text-staff-text-sub"}`}>
      <span aria-hidden className="flex shrink-0">
        {/* pin.svg 는 Figma 가 뒤집어 내보내 세운다(지도 위 핀과 같다) — 체크는 그대로 */}
        <MaskIcon src={ok ? "/icons/check.svg" : "/icons/pin.svg"} size={14} flipY={!ok} />
      </span>
      {text}
    </p>
  );
}

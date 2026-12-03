import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RedirectType, notFound, redirect } from "next/navigation";
import { Button, MaskIcon, PageHeader } from "@/components/common";
import { parseId, periodText } from "@/lib/contract-rules";
import { getContract } from "@/lib/contracts";
import { getEnumOrEmpty, labelOf } from "@/lib/enums";
import { getMyMemberships } from "@/lib/my-profile";
import { keepNotificationOrigin, notificationOrigin } from "@/lib/notifications";
import { kstDateLabel, kstDateTimeLabel } from "@/lib/profile";
import { requireSession } from "@/lib/session";
import { ChangedToast } from "../../../me/changed-toast";
import { ContractFrame, InfoBox, Tiny } from "../../_components/parts";

export const metadata: Metadata = { title: "근로계약서 처리 완료 · Whale ERP" };

const TOAST = { signed: "서명을 완료했습니다", rejected: "계약서를 거절했습니다" } as const;

/**
 * 처리 결과 머리 — 둥근 표시(서명 완료는 연보라 바탕 체크, 거절은 회색 바탕 ×) · 제목 22px · 처리 시각 한 줄. 전엔 「서명 시각 20:11」을 42px 로
 * 크게 보여 출퇴근 화면처럼 시각이 주인공이었다 — 이 화면의 핵심은 계약이 맺어졌다는 사실이다(2026-12-03 사용자 지정)
 */
function Result({ tone, title, at, verb }: { tone: "done" | "rejected"; title: ReactNode; at: string | null; verb: string }) {
  return (
    <div className="flex flex-col items-center gap-[10px] pt-[16px] pb-[8px] text-center">
      <span className={`grid size-[56px] place-items-center rounded-full ${tone === "done" ? "bg-staff-primary-inactive text-staff-primary" : "bg-staff-bg text-staff-text-sub"}`}>
        {tone === "done" ? (
          <MaskIcon src="/icons/check.svg" size={28} />
        ) : (
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M5 5l12 12M17 5 5 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <h2 className="text-[22px] font-bold">{title}</h2>
      {at && (
        <p className="text-[14px] text-staff-text-sub">
          {kstDateLabel(at)} {kstDateTimeLabel(at).slice(-5)}에 {verb}
        </p>
      )}
    </div>
  );
}

/** 다음에 할 일 · 알림 상자 — 테두리 radius 16, 작은 머리(eyebrow) · 제목 16px · 설명 13px */
function NextBox({ eyebrow, title, children }: { eyebrow?: string; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[6px] rounded-[16px] border border-staff-border p-[16px]">
      {eyebrow && <p className="text-[12px] font-bold text-staff-primary">{eyebrow}</p>}
      <h3 className="text-[16px] font-bold">{title}</h3>
      <p className="text-[13px] text-staff-text-sub">{children}</p>
    </section>
  );
}

// 날인 · 거절을 마친 화면(WHALEERP-147, 데모 contract 의 signed · rejected). 액션이 `?done=signed|rejected` 로 보내 알림을 한 번
// 띄우고 주소에서 지운다. 계약을 다시 읽어 지금 상태로 그린다 — 체결 완료면 날인 완료, 거부면 거절 완료, 그 밖이면 상세로.
// 날인 뒤에는 그 근무지 소속의 신고 정보 처음 넣기(WHALEERP-150, `/me/memberships/[staffMemberId]/tax-profile/new`)로 잇는다 —
// 소속은 계약 상세의 직원 레코드 id(staffMemberId)로 소속 목록에서 찾는다 — 근무지로 찾으면 퇴직 뒤 재입사한 직원의 옛 레코드와
// 헷갈린다. 찾지 못하면(목록을 못 받음 · 계약 상세에 staffMemberId 가 없는 옛 api 등) 홈으로. 신고 정보를 냈는지는 소속 목록의 taxProfileSubmitted(api)로 보아 따로 조회(복호화)하지
// 않는다 — 냈으면 입력 대신 「이미 냈습니다」와 보기 · 홈. 그 칸이 없는 옛 api 면 입력 버튼을 그대로 둔다 — 입력 화면이 이미 낸 소속을
// 보기 화면으로 보낸다.
// 소속 근무지에서 왔으면(`?store=`) 뒤로 가기 · 알림 뒤 주소에 이어 준다.
export default async function ContractDonePage({ params, searchParams }: PageProps<"/contracts/[contractId]/done">) {
  await requireSession();
  const [{ contractId: rawId }, query] = await Promise.all([params, searchParams]);
  const contractId = parseId(rawId);
  const c = contractId === null ? null : await getContract(contractId);
  if (!c) notFound();
  const storeId = parseId(query.store);
  // 알림에서 연 계약이면(?from=notifications) 완료 화면 · 상세로 돌아가서도 뒤로 가기가 보던 분량의 알림함으로 가게 이어 준다(WHALEERP-781)
  const keep = new URLSearchParams();
  if (storeId !== null) keep.set("store", String(storeId));
  keepNotificationOrigin(keep, notificationOrigin(query.from, query.more));
  const storeQuery = keep.size > 0 ? `?${keep}` : "";
  const detailHref = `/contracts/${c.contractId}${storeQuery}`;
  const done = query.done;
  const toast = done === "signed" || done === "rejected" ? TOAST[done] : undefined;
  const toastNode = done !== undefined && <ChangedToast path={`/contracts/${c.contractId}/done${storeQuery}`}>{toast}</ChangedToast>;
  const header = <PageHeader title="근로계약서 서명" backHref={detailHref} />;

  if (c.status === "REJECTED")
    return (
      <>
        <ContractFrame header={<PageHeader title="근로계약서" backHref={detailHref} />} white>
          <Result tone="rejected" title="근로계약서를 거절했습니다" at={c.processedAt} verb="거절했습니다." />
          <NextBox title="근무지 관리자에게 알렸습니다">관리자가 근로계약서를 다시 보내면 홈에 표시됩니다.</NextBox>
          {/* 버튼은 내용 바로 아래 — 화면 맨 아래 버튼 줄은 내용과 멀리 떨어져 보였다(2026-12-03 사용자 지정, 서명 화면과 같다) */}
          <div className="flex flex-col gap-[8px] pt-[8px]">
            <Button href="/home">홈으로</Button>
          </div>
        </ContractFrame>
        {toastNode}
      </>
    );
  if (c.status !== "SIGNED" || c.contractMethod === "PAPER") redirect(detailHref, RedirectType.replace);

  const [employmentTypes, memberships] = await Promise.all([getEnumOrEmpty("EmploymentType"), getMyMemberships()]);
  const membership = memberships?.items.find((m) => m.staffMemberId === c.staffMemberId);
  const staffMemberId = membership?.staffMemberId;
  const taxSubmitted = membership?.taxProfileSubmitted === true;
  const taxHref = staffMemberId === undefined ? null : `/me/memberships/${staffMemberId}/tax-profile`;
  return (
    <>
      {/* 처리 완료 화면은 흰 바탕 · 결과 머리 → 계약 요약(서명 화면과 같은 상자) → 다음에 할 일 → 버튼(2026-12-03 사용자 지정) */}
      <ContractFrame header={header} white>
        <Result
          tone="done"
          title={
            <>
              <span className="text-staff-primary">근로계약</span>이 체결되었습니다
            </>
          }
          at={c.processedAt}
          verb="서명했습니다."
        />
        <InfoBox
          rows={[
            ["근무지", c.employer.storeName],
            ["고용 형태", c.employmentType && labelOf(employmentTypes, c.employmentType)],
            ["계약 기간", periodText(c.startDate, c.endDate)],
          ]}
        />
        {taxSubmitted ? (
          // 이미 낸 경우는 할 일이 아니라 알림 — 연보라 바탕 · 정보 아이콘 · 보라 제목, 두 줄 모두 한 줄에 들어가게 짧게(2026-12-03 사용자 지정 시안)
          <section className="flex gap-[10px] rounded-[16px] bg-staff-primary-inactive p-[16px]">
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="mt-[1px] shrink-0 text-staff-primary">
              <circle cx="11" cy="11" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M11 10v5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="11" cy="6.8" r="1.1" fill="currentColor" />
            </svg>
            <div className="flex flex-col gap-[4px]">
              <h3 className="text-[15px] font-bold text-staff-primary">신고 정보는 이미 제출되었습니다.</h3>
              <p className="text-[13px] text-staff-text-sub">수정은 아래 「신고 정보 보기」에서 할 수 있습니다.</p>
            </div>
          </section>
        ) : (
          staffMemberId !== undefined && (
            <NextBox eyebrow="다음 단계" title="신고 정보를 입력해 주세요">
              급여 지급과 원천징수, 4대보험 신고(가입 대상인 경우)에 필요한 정보입니다.
            </NextBox>
          )
        )}
        {/* 버튼은 내용 바로 아래 — 화면 맨 아래 버튼 줄은 내용과 멀리 떨어져 보였다(2026-12-03 사용자 지정, 서명 화면과 같다) */}
        <div className="flex flex-col gap-[8px] pt-[8px]">
          {taxHref && taxSubmitted ? (
            <>
              <Button href="/home">
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M2.5 8 9 2.5 15.5 8v7a.5.5 0 0 1-.5.5h-3.5v-4.5h-5V15.5H3a.5.5 0 0 1-.5-.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                </svg>
                홈으로
              </Button>
              <Button variant="outline" href={taxHref}>
                <MaskIcon src="/icons/doc-line.svg" size={18} />
                신고 정보 보기
              </Button>
            </>
          ) : taxHref ? (
            // 신고 정보 처음 넣기 화면은 WHALEERP-150(PR #42)이 만든다. 건너뛰기는 두지 않는다(TAX-4).
            <Button href={`${taxHref}/new?from=sign`}>신고 정보 입력하기</Button>
          ) : (
            <Button href="/home">홈으로</Button>
          )}
        </div>
        <Tiny>계약 내용을 변경하려면 근무지 관리자에게 문의해 주세요.</Tiny>
      </ContractFrame>
      {toastNode}
    </>
  );
}

// 직원 알림함 · 수신 설정(WHALEERP-266 · 267 · 269)의 순수 계산 — 갈 곳 경로, 받은 시각, 수신 설정 묶음.
// node --test 가 직접 읽으므로 값 import 는 두지 않는다(타입 import 는 지워진다).
import type { Schemas } from "./api";

export type MyNotification = Schemas["MyNotificationItemDto"];
export type NotificationTarget = Schemas["StaffNotificationTargetDto"];
export type PreferenceCategory = Schemas["PreferenceCategory"];

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

/** 알림함이 한 번에 받는 건수와 「더 보기」로 늘릴 수 있는 최대 횟수 — api 최대(200)까지(14일치라 그보다 많을 일은 드물다) */
export const NOTIFICATION_PAGE_SIZE = 20;
export const NOTIFICATION_MAX_PAGES = 10;

/** 주소의 「더 보기」 횟수(?more=). 1 ~ NOTIFICATION_MAX_PAGES 밖이나 숫자가 아니면 1 — 알림함 · 알림이 연 상세가 같은 범위로 본다(WHALEERP-781) */
export function notificationMore(raw: unknown): number {
  if (typeof raw !== "string" || !/^\d{1,3}$/.test(raw)) return 1;
  return Math.min(Math.max(Number(raw), 1), NOTIFICATION_MAX_PAGES);
}

/** 알림이 연 화면이 주소에 싣는 출처 — `from=notifications`(펼친 분량이 1보다 크면 `&more=N`). 뒤로 가기가 보던 분량의 알림함으로 간다(LST-04) */
export const fromNotificationsQuery = (more: number) => `from=notifications${more > 1 ? `&more=${more}` : ""}`;

/**
 * 클라이언트 주소(URLSearchParams)의 값 하나 — 같은 키가 여럿이면 없는 것으로 본다. 서버 화면의 searchParams 는 같은 키가 여럿이면 배열이라
 * notificationMore 가 기본값으로 보므로, 클라이언트도 같게 읽는다(PR #108 리뷰)
 */
export const singleParam = (params: Pick<URLSearchParams, "getAll">, name: string): string | undefined => {
  const all = params.getAll(name);
  return all.length === 1 ? all[0] : undefined;
};

/** 주소의 출처 값을 읽는다 — 알림에서 왔으면 펼친 분량(1 이상), 아니면 null. 알림이 연 화면들이 같은 규칙으로 본다(WHALEERP-781) */
export const notificationOrigin = (from: unknown, more: unknown): number | null => (from === "notifications" ? notificationMore(more) : null);

/** 알림에서 왔으면(origin 이 null 아님) 이어 줄 주소 값에 from · more 를 넣는다 */
export function keepNotificationOrigin(keep: URLSearchParams, origin: number | null): void {
  if (origin === null) return;
  keep.set("from", "notifications");
  if (origin > 1) keep.set("more", String(origin));
}

/** 알림이 연 화면의 뒤로 주소 — 보던 분량의 알림함(LST-04, WHALEERP-781) */
export const notificationsBackHref = (more: number) => (more > 1 ? `/notifications?more=${more}` : "/notifications");

/**
 * 알림을 눌러 열 경로. api 가 정한 갈 곳(무엇을 열지)을 이 앱의 경로로 바꾼다. 없으면 null — 「열 수 없습니다」.
 * [more] 는 알림함에서 펼친 분량 — 연 화면의 뒤로 가기가 그 분량으로 돌아오게 함께 싣는다(LST-04, WHALEERP-781).
 */
export function targetHref(target: NotificationTarget | null | undefined, more = 1): string | null {
  if (!target) return null;
  const from = fromNotificationsQuery(more);
  if (target.type === "WORK_SCHEDULE")
    return target.workDate ? `/work?tab=schedule&month=${target.workDate.slice(0, 7)}&day=${target.workDate}&${from}` : null;
  if (target.type === "TODO") return `/work?tab=todo&${from}`;
  // 상세(급여명세서 · 근로계약서)는 ?from=notifications 를 붙여 뒤로 가기가 알림 목록으로 오게 한다(2026-11-24 사용자 지정).
  // 근무 탭(근무스케줄 · TO-DO)도 알림에서 왔으면 뒤로 가기를 두어 알림 목록으로 돌아간다(탭 · 달을 바꿔도 이어진다)
  if (target.type === "PAYSLIP") return target.payslipId ? `/pay/${target.payslipId}?${from}` : null;
  // 근로계약서는 계약 상세로 — 서명을 마친 계약도 연다(api 는 직원 앱이 여는 내 계약(서명 대기 이후)이면 갈 곳을 준다, WHALEERP-741)
  if (target.type === "CONTRACT") return target.contractId ? `/contracts/${target.contractId}?${from}` : null;
  return null;
}

/** 주소의 알림 번호(앱 푸시가 여는 /notifications/<번호>). 1 이상의 정수가 아니면 null */
export function parseNotificationId(raw: string): number | null {
  if (!/^[1-9]\d{0,15}$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

/** 앱 푸시로 연 알림을 열지 못한 까닭 — 알림함 주소 `?open=` 으로 넘겨 안내한다 */
const OPEN_FAILURES = {
  unavailable: "해당 내용을 열 수 없습니다. 삭제되었거나 더 이상 볼 수 없는 내용입니다.",
  notfound: "이 알림은 더 이상 볼 수 없습니다.",
  failed: "알림을 열지 못했습니다. 아래 목록에서 다시 눌러 주세요.",
};
export const notificationOpenFailurePath = (reason: keyof typeof OPEN_FAILURES) => `/notifications?open=${reason}`;
export const notificationOpenFailure = (raw: unknown): string | null =>
  typeof raw === "string" && Object.hasOwn(OPEN_FAILURES, raw) ? OPEN_FAILURES[raw as keyof typeof OPEN_FAILURES] : null;

const kstDay = (at: Date) => Math.floor((at.getTime() + KST_OFFSET_MS) / DAY_MS);
const kstTime = (at: Date) => new Date(at.getTime() + KST_OFFSET_MS).toISOString().slice(11, 16);

/** 알림 줄의 받은 시각(목업 notify.html) — 방금 · n분 전 · 오늘은 n시간 전 · 어제 HH:MM · n일 전. 날짜는 한국 날짜다 */
export function timeLabel(createdAt: string, now: Date): string {
  const at = new Date(createdAt);
  const minutes = Math.floor((now.getTime() - at.getTime()) / MINUTE_MS);
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  const days = kstDay(now) - kstDay(at);
  if (days <= 0) return `${Math.floor(minutes / 60)}시간 전`;
  if (days === 1) return `어제 ${kstTime(at)}`;
  return `${days}일 전`;
}

/** 수신 설정 묶음(api enum 순서)과 화면 글자 — 목업 「알림 설정」. 네 묶음 모두 끌 수 있다(NOTI-8) */
export const PREFERENCE_ITEMS: { category: PreferenceCategory; title: string; description: string }[] = [
  { category: "CONTRACT", title: "근로계약서", description: "근로계약서를 받으면 알려 드립니다" },
  { category: "SCHEDULE", title: "근무스케줄 변경", description: "근무 시간이나 근무일이 바뀌면 알려 드립니다" },
  { category: "TODO", title: "TO-DO", description: "해야 할 시간이 다가오면 알려 드립니다" },
  { category: "PAYSLIP", title: "급여명세서", description: "급여명세서를 받으면 알려 드립니다" },
];

export const isPreferenceCategory = (value: unknown): value is PreferenceCategory =>
  PREFERENCE_ITEMS.some((i) => i.category === value);

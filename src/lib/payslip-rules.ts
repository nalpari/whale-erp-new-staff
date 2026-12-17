import { fromNotificationsQuery, notificationMore, notificationsBackHref } from "./notifications.ts";
import type { PayslipDetail, PayslipItem, PayslipLog, PayslipSummary } from "./payslips";

// 급여명세서 화면 규칙과 문구. 상태 없는 순수 함수만 둔다 — 가져오기는 payslips.ts 다.
// 합계 · 실지급액은 다시 더하지 않고 api 가 저장한 값(grossPayAmount · totalDeductionAmount · netPayAmount)을 보인다.

const TIME_ZONE = "Asia/Seoul";
const MAX_ID = 2_147_483_647;

/** 보이는 금액: 관리자 수정값 > 시스템 계산값. 둘 다 없으면 0 — 관리자 화면의 합계도 0 으로 센다. */
export function itemAmount(item: PayslipItem): number {
  return item.adjustedAmount ?? item.calculatedAmount ?? 0;
}

export const isEarning = (item: PayslipItem) => item.itemCategory === "EARNING";

// 공제 보이는 순서 — 관리자 웹 [급여명세서 미리보기](front src/app/payslips/payslip-row.ts 의 sortDeductions)와 같다: 4대보험(국민연금 · 건강보험 ·
// 장기요양보험 · 고용보험) → 세금(소득세 · 지방소득세) → 3.3% 두 줄 → 추가 공제(받은 순서). api 는 고용보험을 장기요양보험 앞에, 3.3% 를 추가 공제 뒤에 준다
const DEDUCTION_ORDER = ["NATIONAL_PENSION", "HEALTH_INSURANCE", "LONG_TERM_CARE_INSURANCE", "EMPLOYMENT_INSURANCE", "INCOME_TAX", "LOCAL_INCOME_TAX", "BUSINESS_INCOME_TAX", "BUSINESS_LOCAL_INCOME_TAX"];

/** 공제 줄을 관리자 미리보기 순서로 — 모르는 기본 공제는 세금 뒤, 추가 공제(ADDITIONAL)는 맨 뒤에 받은 순서대로 */
export function sortDeductions<T extends Pick<PayslipItem, "itemCode" | "itemCategory">>(items: readonly T[]): T[] {
  const rank = (item: T) => {
    if (item.itemCategory === "ADDITIONAL") return DEDUCTION_ORDER.length + 1;
    const i = DEDUCTION_ORDER.indexOf(item.itemCode);
    return i < 0 ? DEDUCTION_ORDER.length : i;
  };
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => rank(a.item) - rank(b.item) || a.index - b.index)
    .map((x) => x.item);
}

/** 3.3% 원천징수를 켜면 소득세 · 지방소득세가 빠진다 — 3.3% 가 사업소득세 3% + 지방소득세 0.3% 라서다(PAY-03). */
const REPLACED_BY_WITHHOLDING = new Set(["INCOME_TAX", "LOCAL_INCOME_TAX"]);

/** 건강보험 · 국민연금 가입이면 보이는 기본 공제 — 장기요양보험은 건강보험료에 붙어 같이 간다(WHALEERP-756) */
const HEALTH_PENSION_ITEM_CODES = new Set(["NATIONAL_PENSION", "HEALTH_INSURANCE", "LONG_TERM_CARE_INSURANCE"]);
/** 고용보험 · 산재보험 가입이면 보이는 기본 공제 — 산재보험은 사업주만 내 명세서 줄이 없다(WHALEERP-756) */
const EMPLOYMENT_INJURY_ITEM_CODES = new Set(["EMPLOYMENT_INSURANCE"]);

/** 명세서의 4대보험 가입 여부 — api 가 급여 기간에 효력이 있던 근로계약 중 하나라도 체크했으면 true 로 준다(WHALEERP-756) */
export type PayslipInsurance = Pick<PayslipDetail, "isHealthPensionInsured" | "isEmploymentInjuryInsured">;

/**
 * 이 명세서에 보이는 줄. 관리자 화면(whale-erp-front src/lib/payslips.ts 의 isItemShown) · api PDF 와 같은 규칙이다 — api 는 저장된 줄을
 * 모두 준다. 원천징수 둘은 3.3% 를 켰을 때만, 그때 기본 공제의 소득세 · 지방소득세는 뺀다. 4대보험은 근로계약에서 가입했으면 보인다 —
 * 건강보험 · 국민연금이면 국민연금 · 건강보험 · 장기요양보험, 고용보험 · 산재보험이면 고용보험(WHALEERP-756, 2026-11-20 김지영). 미가입이면
 * 금액이 비었거나(미입력) 0 원일 때만 숨는다 — 0 아닌 금액이 든 줄은 보여 합계와 맞는다(2026-11-24 사용자 결정).
 */
export function isItemShown(
  item: Pick<PayslipItem, "itemCategory" | "itemCode" | "isEntered" | "adjustedAmount" | "calculatedAmount">,
  isWithholdingApplied: boolean,
  insurance: PayslipInsurance,
): boolean {
  if (item.itemCategory === "WITHHOLDING") return isWithholdingApplied;
  if (item.itemCategory !== "BASIC") return true;
  if (REPLACED_BY_WITHHOLDING.has(item.itemCode)) return !isWithholdingApplied;
  const filled = item.isEntered && (item.adjustedAmount ?? item.calculatedAmount ?? 0) !== 0;
  // 가입 여부 칸이 없는 응답(api 를 앞 버전으로 되돌린 경우)은 숨기지 않는다 — 명시적으로 false 일 때만 미가입(PR pr-agent)
  if (HEALTH_PENSION_ITEM_CODES.has(item.itemCode)) return insurance.isHealthPensionInsured !== false || filled;
  if (EMPLOYMENT_INJURY_ITEM_CODES.has(item.itemCode)) return insurance.isEmploymentInjuryInsured !== false || filled;
  return true;
}

const byTime = (a: PayslipLog, b: PayslipLog) => Date.parse(a.changedAt) - Date.parse(b.changedAt);
const sends = (logs: readonly PayslipLog[]) => logs.filter((l) => l.logType === "SEND").sort(byTime);

const parts = (iso: string, options: Intl.DateTimeFormatOptions) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hourCycle: "h23", ...options })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );

/** 처리 내역의 시각 「9월 10일 09:12」(한국 시각). */
export function formatHistoryTime(iso: string): string {
  const p = parts(iso, { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  return `${p.month}월 ${p.day}일 ${p.hour}:${p.minute}`;
}

/** 「9월 10일」(한국 시각). */
export function sentDateLabel(iso: string): string {
  const p = parts(iso, { month: "numeric", day: "numeric" });
  return `${p.month}월 ${p.day}일`;
}

/**
 * 처리 내역(PAY-1 · PAY-20): 발송 · 확정 취소만 보인다(api 가 이 둘만 준다). 발송이 여럿이면 가장 최근 발송 한 줄만
 * 「발송」으로 보이고 앞의 발송은 보이지 않는다(다시 보낸 것을 드러내지 않는다, WHALEERP-778) — 「재발송」 줄을 따로 두지 않는다. 확정 취소는 모두 「정정을 위해 확정 취소」로
 * 보인다. 관리자 이름은 적지 않는다. 최근 것이 위.
 */
export function historyEntries(logs: readonly PayslipLog[]): { at: string; label: string }[] {
  const latestSend = sends(logs).at(-1);
  return [...logs]
    .sort(byTime)
    .filter((l) => l.logType === "CANCEL_CONFIRMATION" || l === latestSend)
    .map((l) => ({ at: formatHistoryTime(l.changedAt), label: l.logType === "SEND" ? "발송" : "정정을 위해 확정 취소" }))
    .reverse();
}

const ymd = (date: string) => date.split("-").map(Number) as [number, number, number];

/** 「9월」 — api 의 이번 달(YYYY-MM, 한국 시간) */
export function receivedMonthLabel(month: string): string {
  return `${Number(month.slice(5, 7))}월`;
}

/** 고를 수 있는 연도 — 한국 시간 올해부터 3년 전까지(보관 3년, PAY-4 · PAY-10). */
export function filterYears(now: Date = new Date()): number[] {
  const thisYear = Number(parts(now.toISOString(), { year: "numeric" }).year);
  return [0, 1, 2, 3].map((n) => thisYear - n);
}

/**
 * 받은 명세서의 급여 기간 연도, 최신순. 하나도 없으면 allowed 의 첫해(올해) 하나.
 * 보관은 작성일부터 3년이라(PAY-4) 급여 기간이 그보다 앞선 명세서(예: 2022년 12월분을 2023년 1월에 작성)도 api 목록에 남는다 —
 * 받은 해는 모두 고를 수 있어야 그 명세서가 보인다. 보관 범위는 api 가 거른다(리뷰 반영).
 */
export function receivedYears(periodStartDates: readonly string[], allowed: readonly number[]): number[] {
  const years = [...new Set(periodStartDates.map((d) => Number(d.slice(0, 4))))].filter((y) => Number.isInteger(y) && y > 0).sort((a, b) => b - a);
  return years.length > 0 ? years : [allowed[0]];
}

/** 주소의 점포 · 연도 필터. 숫자가 아니거나 고를 수 없는 연도면 없는 것으로 본다(연도는 올해). */
export function parsePayFilter(
  raw: { store?: string | string[]; year?: string | string[] },
  years: readonly number[],
): { storeId?: number; year: number } {
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const storeId = parsePayslipId(one(raw.store) ?? "") ?? undefined;
  const year = Number(one(raw.year));
  return { storeId, year: years.includes(year) ? year : years[0] };
}

/** 「2026년 8월」 */
export function monthLabel(periodStartDate: string): string {
  const [y, m] = ymd(periodStartDate);
  return `${y}년 ${m}월`;
}

/** GET /enums 의 값 · 한글 목록. enums.ts 는 next/server 를 읽어 node --test 가 직접 못 읽으므로 모양만 받는다(work-breakdown.ts 와 같다). */
type EnumLabels = readonly { value: string; label: string }[];
/** 목록에 없는 값(enum 조회 실패로 빈 목록 등)은 값 그대로 — enums.ts 의 labelOf 와 같은 규칙 */
const labelOf = (values: EnumLabels, value: string) => values.find((v) => v.value === value)?.label ?? value;

/**
 * 고용 형태가 바뀌어 나눈 명세서(isSplit)의 장 이름 「12월 · 파트타이머(12/1 ~ 12/6)」 — 월 · 일은 0 을 채우지 않는다.
 * 형태 한글은 GET /enums `EmploymentType`(앱에 대응표를 두지 않는다). api 메일 · PDF · 관리자 웹과 같은 글자다(WHALEERP-821, PAY-25).
 */
export function splitLabel(start: string, end: string, employmentType: PayslipSummary["employmentType"], employmentTypes: EnumLabels): string {
  const [, sm, sd] = ymd(start);
  const [, em, ed] = ymd(end);
  return `${sm}월 · ${labelOf(employmentTypes, employmentType)}(${sm}/${sd} ~ ${em}/${ed})`;
}

type PayslipTitleSource = Pick<PayslipSummary, "isSplit" | "periodStartDate" | "periodEndDate" | "employmentType">;

/** 급여 탭 목록 줄 제목 — 나눈 명세서면 「12월 · 파트타이머(12/1 ~ 12/6) 급여」, 아니면 「2026년 12월 급여」(WHALEERP-821) */
export function payslipListTitle(p: PayslipTitleSource, employmentTypes: EnumLabels): string {
  return p.isSplit
    ? `${splitLabel(p.periodStartDate, p.periodEndDate, p.employmentType, employmentTypes)} 급여`
    : `${monthLabel(p.periodStartDate)} 급여`;
}

/** 상세 제목 — 나눈 명세서면 「2026년 12월 · 파트타이머(12/1 ~ 12/6) 급여명세서」, 아니면 「2026년 12월 급여명세서」(WHALEERP-821) */
export function payslipDetailTitle(p: PayslipTitleSource, employmentTypes: EnumLabels): string {
  if (!p.isSplit) return `${monthLabel(p.periodStartDate)} 급여명세서`;
  return `${ymd(p.periodStartDate)[0]}년 ${splitLabel(p.periodStartDate, p.periodEndDate, p.employmentType, employmentTypes)} 급여명세서`;
}

/** 「2026년 8월 1일 – 8월 31일」. 해를 넘으면 끝에도 해를 적는다. */
export function periodLabel(start: string, end: string): string {
  const [sy, sm, sd] = ymd(start);
  const [ey, em, ed] = ymd(end);
  return `${sy}년 ${sm}월 ${sd}일 – ${ey === sy ? "" : `${ey}년 `}${em}월 ${ed}일`;
}

export const formatWon = (amount: number) => amount.toLocaleString("ko-KR");

/** 경로의 명세서 번호. api 의 id 는 integer 라 1..2147483647 밖은 없는 명세서다. 다른 글자를 api 경로에 싣지 않으려고도 거른다. */
export function parsePayslipId(raw: string): number | null {
  if (!/^[1-9][0-9]*$/.test(raw)) return null;
  const id = Number(raw);
  return id <= MAX_ID ? id : null;
}

/**
 * 급여명세서 PDF 받기(`/pay/[payslipId]/pdf`)가 실패해 상세로 돌려보낼 때 다는 `?download=` 값. 받기는 같은 탭에서 여는 링크라,
 * 실패를 글자 응답으로 주면 화면이 그 글자로 덮인다(앱 밖 브라우저). 계약서 파일 받기와 같은 방식이다.
 * notfound: 명세서가 없음(api 404), reviewing: 관리자가 다시 검토하는 중(api 409), failed: 그 밖의 실패.
 */
export type PayslipDownloadFailure = "notfound" | "reviewing" | "failed";

/** api 응답 상태로 받기 실패 까닭을 고른다. 성공(2xx)이나 다시 로그인(401)은 부른 쪽이 먼저 처리한다. */
export function payslipDownloadFailure(status: number): PayslipDownloadFailure {
  if (status === 404) return "notfound";
  if (status === 409) return "reviewing";
  return "failed";
}

/** 상세가 보일 받기 실패 안내. 주소에서 오는 값이라 정한 키만 받는다(프로토타입 이름 막기). */
export const PAYSLIP_DOWNLOAD_ALERT: Record<PayslipDownloadFailure, string> = {
  notfound: "급여명세서를 찾을 수 없습니다. 화면을 새로 고친 뒤 다시 받아 주세요.",
  reviewing: "관리자가 명세서를 다시 검토하고 있습니다. 다시 받은 뒤에 내려받을 수 있습니다.",
  failed: "명세서를 내려받지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
};

export function payslipDownloadAlert(value: unknown): string | null {
  return typeof value === "string" && Object.hasOwn(PAYSLIP_DOWNLOAD_ALERT, value) ? PAYSLIP_DOWNLOAD_ALERT[value as PayslipDownloadFailure] : null;
}

const isStoreParam = (v: string | null | undefined): v is string => typeof v === "string" && /^\d{1,10}$/.test(v);
const isYearParam = (v: string | null | undefined): v is string => typeof v === "string" && /^\d{4}$/.test(v);

/**
 * 명세서 상세로 돌아갈 때 이어 줄 주소 값(어디서 왔는지 · 보던 목록 조건). 상세의 뒤로 가기가 알림 목록 · 소속 근무지 목록 · 거른 급여 목록으로
 * 가는 데 쓴다(LST-04). 정한 값만 남긴다 — from=notifications(와 펼친 분량 more), from=sites 와 숫자 store, 출처가 없으면 급여 탭의
 * 연도(숫자 4자리) · 근무지(숫자) 필터(WHALEERP-781).
 */
export function payslipKeepQuery(get: (name: string) => string | null | undefined): string {
  const from = get("from");
  const store = get("store");
  if (from === "notifications") return `?${fromNotificationsQuery(notificationMore(get("more")))}`;
  const keep = new URLSearchParams();
  if (from === "sites") {
    if (isStoreParam(store)) {
      keep.set("from", "sites");
      keep.set("store", store);
    }
  } else if (from === null || from === undefined) {
    // 출처가 없을 때만 연도 · 근무지를 잇는다 — 정한 적 없는 출처(직접 고친 주소)면 아무것도 잇지 않아 뒤로 가기가 기본 목록으로 간다
    const year = get("year");
    if (isYearParam(year)) keep.set("year", year);
    if (isStoreParam(store)) keep.set("store", store);
  }
  return keep.size > 0 ? `?${keep}` : "";
}

/** 명세서 상세의 뒤로 주소 — 알림함(보던 분량) · 내 근무지의 그 근무지 목록 · 보던 연도 · 근무지의 급여 목록(LST-04, WHALEERP-781) */
export function payslipBackHref(get: (name: string) => string | null | undefined): string {
  const from = get("from");
  if (from === "notifications") return notificationsBackHref(notificationMore(get("more")));
  return `/pay${payslipKeepQuery(get)}`;
}

/** 급여 탭 목록에서 상세로 갈 주소 — 지금 연도 · 고른 근무지를 실어 상세의 뒤로 가기가 같은 목록으로 온다(LST-04, WHALEERP-781) */
export function payslipDetailHref(payslipId: number, filter: { storeId?: number; year: number }): string {
  const q = new URLSearchParams({ year: String(filter.year) });
  if (filter.storeId !== undefined) q.set("store", String(filter.storeId));
  return `/pay/${payslipId}?${q}`;
}

/**
 * 받기에 실패해 돌려보낼 명세서 상세 주소. [keep] 은 payslipKeepQuery 의 결과(빈 문자열이거나 `?` 로 시작).
 * 설치형 앱은 경로 `/pay/<id>` 와 `download` 키로 이 안내 화면을 알아보므로(앱 `isPayslipFailurePage`) 모양을 바꾸면 앱도 고친다.
 */
export function payslipFailurePath(payslipId: number, keep: string, reason: PayslipDownloadFailure): string {
  return `/pay/${payslipId}${keep}${keep ? "&" : "?"}download=${reason}`;
}

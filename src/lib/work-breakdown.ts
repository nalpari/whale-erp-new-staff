import { formatWon } from "./payslip-rules.ts";
import type { PayslipDetail, PayslipWorkWeek } from "./payslips";

// 급여명세서 상세의 「일자별 근무 내역」 표 줄(WHALEERP-794, S-LISIJZ · S-DOVWAR). 관리자 웹 · PDF 와 같은 줄 차례 · 시간 · 금액 글자이고(시급만 주 머리 줄 — S-LISIJZ),
// 휴대폰 폭에 맞춰 날짜(요일) · 근무시간 · 금액 세 칸으로 둔다. 시급은 주 머리 줄에 한 번, 머리 줄과 다른 줄에만 그 줄에 적는다.
// 금액 · 소계 · 주휴 시간 · 안내 여부는 api 가 저장 · 셈한 값을 그대로 쓴다 — 여기서는 더하거나 곱하지 않고 분 → 시간 글자만 바꾼다.
// node --test 가 직접 읽으므로 값 import 는 같은 폴더의 순수 모듈(.ts 확장자)만 둔다.

/** enum 조회(`getEnumOrEmpty`)가 준 값 · 한글 목록. 순수 모듈이라 enums.ts 를 값으로 가져오지 않고 모양만 받는다. */
type EnumLabels = readonly { value: string; label: string }[];

export interface WorkBreakdownLabels {
  /** GET /enums `Weekday` — 월 · 화 … 한 글자 */
  weekdays: EnumLabels;
  /** GET /enums `PayslipWeeklyHolidayStatus` — 주휴를 주지 않은 까닭 */
  holidayStatuses: EnumLabels;
}

export interface WorkBreakdownRow {
  key: string;
  /** 날짜 줄은 「12/1 (화)」, 그 밖은 줄 이름 */
  label: string;
  /** 「6.5 h (연장 1 h)」 · 「8 h (앞 달 근무 32 h 포함)」. 없으면 빈 글자 */
  hours: string;
  /** 「시급 10,500원」 — 주 머리 줄 시급과 다를 때만 */
  wage: string | null;
  amount: string;
  /** 주휴를 주지 않은 까닭 */
  note: string | null;
  /** 날짜 줄이 아닌 줄(앞 달 근무 연장 가산 · 소계 · 주휴 수당) — 굵게 */
  group: boolean;
}

export interface WorkBreakdownWeek {
  key: string;
  /** 주 머리 줄 「11/30 – 12/6」(월~일) */
  label: string;
  /** 「시급 10,030원」 — 첫 날짜 줄 시급, 날짜 줄이 없으면 주휴 시급, 둘 다 없으면 null */
  wage: string | null;
  rows: WorkBreakdownRow[];
}

export interface WorkBreakdownView {
  weeks: WorkBreakdownWeek[];
  /** 급여 소계 */
  total: string;
  notice: string | null;
}

export const WORK_BREAKDOWN_NOTICE = "계산값 기준 내역이며 고친 금액과 다를 수 있습니다";

/** 표 안 시간 글자 — 근로계약 소정근로시간 표 · 관리자 웹 · PDF 와 같은 「8 h」 · 「6.5 h」 · 「7.83 h」(지급 항목의 「7시간 50분」과 다르다) */
export const hoursText = (minutes: number) => `${Number((minutes / 60).toFixed(2))} h`;

const won = (amount: number) => `${formatWon(amount)}원`;
const wageText = (wage: number) => `시급 ${won(wage)}`;
const labelOf = (values: EnumLabels, value: string) => values.find((v) => v.value === value)?.label ?? value;

/** 「12/1」 */
function monthDay(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}/${d}`;
}

/** 주 머리 줄 「11/30 – 12/6」 — 월요일부터 일요일까지 */
function weekLabel(weekStartDate: string): string {
  const [y, m, d] = weekStartDate.split("-").map(Number);
  const sunday = new Date(Date.UTC(y, m - 1, d + 6));
  return `${monthDay(weekStartDate)} – ${sunday.getUTCMonth() + 1}/${sunday.getUTCDate()}`;
}

function weekOf(w: PayslipWorkWeek, labels: WorkBreakdownLabels): WorkBreakdownWeek {
  const headWage = w.days[0]?.hourlyWage ?? w.weeklyHolidayHourlyWage;
  // 머리 줄과 다른 시급만 그 줄에 적는다
  const ownWage = (wage: number | null) => (wage !== null && wage !== headWage ? wageText(wage) : null);
  const group = (key: string, label: string, hours: string, wage: number | null, amount: number, note: string | null = null): WorkBreakdownRow => ({
    key,
    label,
    hours,
    wage: ownWage(wage),
    amount: won(amount),
    note,
    group: true,
  });

  const rows: WorkBreakdownRow[] = w.days.map((d) => ({
    key: d.workDate,
    label: `${monthDay(d.workDate)} (${labelOf(labels.weekdays, d.weekday)})`,
    hours: hoursText(d.workedMinutes) + (d.overtimeMinutes > 0 ? ` (연장 ${hoursText(d.overtimeMinutes)})` : ""),
    wage: ownWage(d.hourlyWage),
    amount: won(d.amount),
    note: null,
    group: false,
  }));
  // 가산을 끈 명세서는 금액이 0 이라 줄이 없다(S-DOVWAR)
  if (w.priorMonthOvertimeAmount > 0)
    rows.push(group("prior-overtime", "앞 달 근무 연장 가산", hoursText(w.priorMonthOvertimeMinutes), w.priorMonthOvertimeHourlyWage, w.priorMonthOvertimeAmount));
  rows.push(group("subtotal", "주간 소계", hoursText(w.workedMinutes), null, w.amount));
  rows.push(
    w.weeklyHolidayStatus === "PAID"
      ? group(
          "holiday",
          "주휴 수당",
          hoursText(w.weeklyHolidayMinutes) + (w.priorMonthWorkedMinutes > 0 ? ` (앞 달 근무 ${hoursText(w.priorMonthWorkedMinutes)} 포함)` : ""),
          w.weeklyHolidayHourlyWage,
          w.weeklyHolidayAmount,
        )
      : group("holiday", "주휴 수당", "", null, w.weeklyHolidayAmount, labelOf(labels.holidayStatuses, w.weeklyHolidayStatus)),
  );
  rows.push(group("total", "주간 소계(주휴 포함)", "", null, w.totalAmount));

  return { key: w.weekStartDate, label: weekLabel(w.weekStartDate), wage: headWage === null ? null : wageText(headWage), rows };
}

/**
 * 급여명세서 상세의 일자별 근무 내역. 내역이 없으면(정직원 · 세 금액 미계산 · 이 기능 전 명세서) null, 「검토 중」(correcting, PAY-20)이면
 * 금액 · 항목처럼 가려 null 이다.
 */
export function workBreakdownView(
  payslip: Pick<PayslipDetail, "correcting" | "workBreakdown">,
  labels: WorkBreakdownLabels,
): WorkBreakdownView | null {
  const b = payslip.workBreakdown;
  if (payslip.correcting || !b) return null;
  return {
    weeks: b.weeks.map((w) => weekOf(w, labels)),
    total: won(b.totalAmount),
    notice: b.isDifferentFromItems ? WORK_BREAKDOWN_NOTICE : null,
  };
}

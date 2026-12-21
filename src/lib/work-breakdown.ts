// 급여명세서 상세의 「일자별 근무 내역」 표 줄(WHALEERP-794, S-DOVWAR). 관리자 웹 급여명세서 검토 · 미리보기의 표(whale-erp-front
// src/app/payslips/[payslipId]/work-breakdown.ts)를 그대로 옮겼다 — 사장님이 미리보기로 본 표와 직원이 받는 표가 같아야 해서다(2026-12-11 통합테스트 사용자 지정).
// 관리자 쪽을 고치면 여기도 같이 고친다. node --test 가 이 파일을 직접 읽으므로 값 import 는 상대 경로 + .ts 로 쓴다.
import { formatWon as formatAmount } from "./payslip-rules.ts";
import type { PayslipItem, PayslipWorkBreakdown } from "./payslips";

/** 표 한 줄. 날짜 줄(day)은 날짜 · 요일 칸, 그 밖(summary — 앞 달 근무 연장 가산 · 주간 소계 · 주휴 수당 · 주간 소계(주휴 포함) · 급여 소계)은 이름 칸 */
export type WorkBreakdownRow = {
  key: string;
  kind: "day" | "summary";
  /** 「2026-12-01」 — 날짜 줄만 */
  date: string;
  /** 요일 한 글자(GET /enums Weekday) — 날짜 줄만 */
  weekday: string;
  /** 줄 이름 — 날짜 줄이 아닐 때만 */
  label: string;
  /** 비고 칸(요일 뒤) — 날짜 줄은 「연장근로 1 h」 · 「10월 명세서에 포함」(공식 휴일이면 앞에 「공휴일 · 성탄절」), 주휴 수당 줄은 「10월 근무 12.5 h 포함」이나 주휴를 주지 않은 까닭(GET /enums PayslipWeeklyHolidayStatus) */
  note: string | null;
  hours: string;
  wage: string;
  amount: string;
  /** 한 달 합계 줄(기본급 · 연장근로수당 · 주휴수당)만 — 계산 방법 식을 셀 분 · 시급(한 달에 하나일 때만) · 출퇴근으로 셈한 금액 */
  calculation?: { minutes: number; wage: number | null; amount: number };
};

/** 표 안 시간 글자 — 근로계약 소정근로시간 표(detail-format.ts hoursText)와 같은 「8 h」 · 「6.5 h」 · 「7.83 h」. 지급 항목의 「7시간 50분」과 다르다 */
export const workHoursText = (minutes: number) => `${Number((minutes / 60).toFixed(2))} h`;

// 관리자 화면의 원 표기 「11,000 원」(소정근로시간 표와 같다)
const won = (amount: number) => `${formatAmount(amount)} 원`;

/** 날짜는 다른 관리자 화면처럼 「2026-12-01」 그대로 쓴다(2026-12-11 통합테스트 사용자 지정 — 전엔 「12/1」) */
const dateText = (ymd: string) => ymd;

// 요일 코드(GET /enums Weekday 값) — 근무하지 않은 날 줄의 요일을 날짜로 셈한다
const WEEKDAY_CODES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

/** 「2026-11-30」에서 n 일 뒤(UTC 로 셈해 시간대와 상관없다) */
const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const weekdayCode = (ymd: string) => WEEKDAY_CODES[new Date(`${ymd}T00:00:00Z`).getUTCDay()];
/** 급여월 시작일에서 n 달 옮긴 달 「10월」 */
const monthName = (start: string, n: number) => `${((Number(start.slice(5, 7)) - 1 + n + 12) % 12) + 1}월`;

/** 그 날이 든 주의 월요일 */
const mondayOf = (ymd: string) => addDays(ymd, -((new Date(`${ymd}T00:00:00Z`).getUTCDay() + 6) % 7));

/** 근무 · 금액 없이 앞 · 다음 달 명세서가 맡는 주(달 첫 주 · 끝 주) — 소계 세 줄이 0 뿐이라 날짜 줄(비고에 까닭) + 「주간 소계 -」 한 줄만 둔다(2026-12-11 통합테스트 사용자 지정).
 *  결근 · 15시간 미만처럼 이 달이 맡은 주는 근무가 없어도 소계 · 까닭을 둔다. */
const otherMonthWeek = (w: PayslipWorkBreakdown["weeks"][number]) =>
  w.days.length === 0 &&
  w.totalAmount === 0 &&
  w.priorMonthOvertimeAmount === 0 &&
  (w.weeklyHolidayStatus === "PAID_IN_PREVIOUS_MONTH" || w.weeklyHolidayStatus === "COUNTED_IN_NEXT_MONTH");


/** 계산 방법 식의 시간 「13시간 20분」 — 표의 「13.33 h」는 반올림이라 시급을 곱하면 금액과 어긋난다(2026-12-11 통합테스트 리뷰). 주휴는 ÷ 5 라 「7시간 50.4분」도 된다 */
export function exactHoursText(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Number((minutes - h * 60).toFixed(1));
  return m === 0 ? `${h}시간` : h === 0 ? `${m}분` : `${h}시간 ${m}분`;
}

/**
 * 「시간 × 시급(× 배율)」 식 — 그 곱을 원 단위로 반올림한 값이 금액과 꼭 같을 때만. 금액은 날마다(주휴는 주마다) 반올림해 더한 값이라 몇 원 어긋날 수 있고,
 * 그때 식을 두면 곱해 본 직원이 금액이 틀렸다고 읽는다 — null 이면 부르는 쪽이 「일자별 근무 내역 합계」로 쓴다(근로기준법 시행령 제27조의2 계산방법)
 */
export function exactFormula(minutes: number, wage: number | null, amount: number, rate?: 1 | 1.5): string | null {
  if (!minutes || !wage) return null;
  if (Math.round((minutes * wage * (rate ?? 1)) / 60) !== amount) return null;
  return `${exactHoursText(minutes)} × ${won(wage)}${rate === undefined ? "" : ` × ${rate}배`}`;
}

/** 식이 맞지 않을 때의 계산 방법 글자 — 위 「일자별 근무 내역」 표의 날짜별 금액을 더한 값이라는 뜻 */
export const WORK_TABLE_SUM = "일자별 근무 내역 합계";

/**
 * workBreakdown → 표 줄. period(명세서 급여월 1일 ~ 말일)를 주면 근무하지 않은 날도 「-」 줄로 넣어 그 달 1일부터 말일까지 모든 날짜를 보인다
 * (2026-12-11 통합테스트 사용자 지정 — 전엔 근무한 날만이라 토 · 일이 빠져 보였다). 주마다 날짜 줄 → (가산분이 있으면) 앞 달 근무 연장 가산 →
 * 주간 소계 → 주휴 수당 → 주간 소계(주휴 포함), 맨 아래 급여 소계. 주 머리 줄은 두지 않는다 — 주는 주간 소계 줄로 갈린다. null 이면 줄 없음
 */
export function workBreakdownRows(
  b: PayslipWorkBreakdown | null,
  labels: { weekday: (value: string) => string; holidayStatus: (value: string) => string },
  period?: { start: string; end: string },
): WorkBreakdownRow[] {
  if (!b) return [];
  const summary = (key: string, label: string, hours: string, wage: string, amount: string, note: string | null = null): WorkBreakdownRow => ({
    key,
    kind: "summary",
    date: "",
    weekday: "",
    label,
    note,
    hours,
    wage,
    amount,
  });
  const rows: WorkBreakdownRow[] = [];
  // 「앞 · 다음 달」 대신 실제 달 — 급여월을 모르면 앞 · 다음 달
  const elsewhereText = (status: string) =>
    status === "PAID_IN_PREVIOUS_MONTH" ? `${period ? monthName(period.start, -1) : "앞 달"} 명세서에 포함` : `${period ? monthName(period.start, 1) : "다음 달"} 명세서에 포함`;
  // 공식 휴일인 날은 비고 맨 앞에 「공휴일 · 이름」, 다른 비고가 있으면 뒤에 「 · 」로 잇는다 — 근무하지 않은 날도(WHALEERP-825, S-DOVWAR)
  // holidays 가 없는 응답(이번 칸 전 api — 이 앱만 두고 api 를 되돌린 경우)이면 공휴일 비고만 빼고 표는 그대로 그린다
  const holidayNames = new Map((b.holidays ?? []).map((h) => [h.date, h.name]));
  const withHoliday = (date: string, note: string | null) => {
    const name = holidayNames.get(date);
    if (name === undefined) return note;
    return note === null ? `공휴일 · ${name}` : `공휴일 · ${name} · ${note}`;
  };
  const weeks = new Map(b.weeks.map((w) => [w.weekStartDate, w]));
  // api 가 준 주에 더해, 급여월 날짜가 든 모든 주를 차례로 걷는다 — api 가 빠뜨린 주의 날짜도 보이게
  const starts = new Set(b.weeks.map((w) => w.weekStartDate));
  if (period) for (let monday = mondayOf(period.start); monday <= period.end; monday = addDays(monday, 7)) starts.add(monday);
  for (const start of [...starts].sort()) {
    const w = weeks.get(start);
    const at = (suffix: string) => `${start}/${suffix}`;
    // 다른 달 명세서가 맡는 주휴는 「10월 명세서에 포함」, 이 달이 주지 않은 주휴는 「미지급 · 까닭」(2026-12-11 통합테스트 사용자 지정)
    const holidayNote = (status: string) => (status === "PAID_IN_PREVIOUS_MONTH" || status === "COUNTED_IN_NEXT_MONTH" ? elsewhereText(status) : `미지급 · ${labels.holidayStatus(status)}`);
    // 앞 · 다음 달 명세서가 맡는 주는 그 날짜 줄 비고에 까닭(「앞 달 명세서에서 지급」)을 쓴다(2026-12-11 통합테스트 사용자 지정)
    // 「앞 · 다음 달」 대신 실제 달 「10월 명세서에 포함」(2026-12-11 통합테스트 사용자 지정)
    const elsewhere = !w || !otherMonthWeek(w) ? null : elsewhereText(w.weeklyHolidayStatus);
    const worked = new Map((w?.days ?? []).map((d) => [d.workDate, d]));
    // period 가 있으면 그 주의 급여월 날짜 모두, 없으면 근무한 날만
    const dates = period
      ? Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((date) => date >= period.start && date <= period.end)
      : [...worked.keys()];
    for (const date of dates) {
      const d = worked.get(date);
      rows.push(
        d
          ? {
              key: at(d.workDate),
              kind: "day",
              date: dateText(d.workDate),
              weekday: labels.weekday(d.weekday),
              label: "",
              // 연장은 근무시간 뒤 괄호가 아니라 비고 칸에 쓴다(2026-12-11 통합테스트 사용자 지정)
              note: withHoliday(d.workDate, d.overtimeMinutes > 0 ? `연장근로 ${workHoursText(d.overtimeMinutes)}` : null),
              hours: workHoursText(d.workedMinutes),
              wage: won(d.hourlyWage),
              amount: won(d.amount),
            }
          : // 근무하지 않은 날 — 시간 · 금액은 「-」, 시급은 비운다
            { key: at(date), kind: "day", date: dateText(date), weekday: labels.weekday(weekdayCode(date)), label: "", note: withHoliday(date, elsewhere), hours: "-", wage: "", amount: "-" },
      );
    }
    // 앞 · 다음 달 명세서가 맡는 주(또는 api 가 주지 않은 주)도 주간 소계 한 줄로 닫는다 — 소계가 없으면 그 주 날짜가 다음 주 묶음에 붙어
    // 보였다(11/1(일)이 11/2 ~ 11/8 묶음에 들어간 것처럼). 묶음 하나는 월 ~ 일 한 주다(2026-12-11 통합테스트 사용자 지정)
    if (!w || otherMonthWeek(w)) {
      if (dates.length) rows.push(summary(at("subtotal"), "주간 소계", "-", "", "-"));
      continue;
    }
    // 가산 끔이면 금액이 0 이라 줄이 없다
    if (w.priorMonthOvertimeAmount > 0)
      rows.push(
        summary(
          at("prior-overtime"),
          "앞 달 근무 연장 가산",
          workHoursText(w.priorMonthOvertimeMinutes),
          w.priorMonthOvertimeHourlyWage === null ? "" : won(w.priorMonthOvertimeHourlyWage),
          won(w.priorMonthOvertimeAmount),
        ),
      );
    // 주간 소계 시간은 이 달 날 근무만(앞 달 연장 가산 분은 넣지 않는다) — api 의 workedMinutes 그대로
    // 시급은 비운다 — 소계에는 연장 1.5배 · 주휴가 섞여 시간 × 시급이 금액과 맞지 않는다(2026-12-11 통합테스트 리뷰)
    rows.push(summary(at("subtotal"), "주간 소계", workHoursText(w.workedMinutes), "", won(w.amount)));
    rows.push(
      w.weeklyHolidayStatus === "PAID"
        ? summary(
            at("holiday"),
            "주휴 수당",
            workHoursText(w.weeklyHolidayMinutes),
            w.weeklyHolidayHourlyWage === null ? "" : won(w.weeklyHolidayHourlyWage),
            won(w.weeklyHolidayAmount),
            w.priorMonthWorkedMinutes > 0 ? `${period ? monthName(period.start, -1) : "앞 달"} 근무 ${workHoursText(w.priorMonthWorkedMinutes)} 포함` : null,
          )
        : summary(at("holiday"), "주휴 수당", "", "", won(w.weeklyHolidayAmount), holidayNote(w.weeklyHolidayStatus)),
    );
    // 시간도 합친다 — 이 달 근무 + 받은 주휴 시간(앞 달 연장 가산 분은 주간 소계처럼 넣지 않는다, 2026-12-11 통합테스트 사용자 지정)
    rows.push(
      summary(
        at("total"),
        "주간 소계(주휴 포함)",
        workHoursText(w.workedMinutes + (w.weeklyHolidayStatus === "PAID" ? w.weeklyHolidayMinutes : 0)),
        "",
        won(w.totalAmount),
      ),
    );
  }
  // 맨 아래 달 합계 — 아래 지급 항목과 같은 이름 · 금액으로 나눈다: 기본급(날 근무 중 계약 시간 안) · 연장근로수당(날 연장 + 앞 달 연장 가산, 있을 때만) · 주휴수당 · 급여 소계.
  // 전엔 「근무 합계」(기본급 + 연장)라 지급 항목 기본급과 금액이 달랐다(2026-12-11 통합테스트 사용자 지정)
  // 시간 · 시급(달 전체가 하나일 때만)도 둔다(2026-12-11 통합테스트 사용자 지정)
  const sum = (pick: (w: PayslipWorkBreakdown["weeks"][number]) => number) => b.weeks.reduce((total, w) => total + pick(w), 0);
  const single = (wages: number[]) => (new Set(wages).size === 1 ? won(wages[0]) : "");
  const paid = (w: PayslipWorkBreakdown["weeks"][number]) => w.weeklyHolidayStatus === "PAID";
  const dayWages = b.weeks.flatMap((w) => w.days.map((d) => d.hourlyWage));
  const holidayWages = b.weeks.flatMap((w) => (paid(w) && w.weeklyHolidayHourlyWage !== null ? [w.weeklyHolidayHourlyWage] : []));
  const workMinutes = sum((w) => w.workedMinutes);
  const holidayMinutes = sum((w) => (paid(w) ? w.weeklyHolidayMinutes : 0));
  const days = b.weeks.flatMap((w) => w.days);
  const overtimeMinutes = days.reduce((t, d) => t + d.overtimeMinutes, 0);
  const overtimeAmount = days.reduce((t, d) => t + d.overtimeAmount, 0) + sum((w) => w.priorMonthOvertimeAmount);
  const one = (wages: number[]) => (new Set(wages).size === 1 ? wages[0] : null);
  const baseAmount = days.reduce((t, d) => t + d.baseAmount, 0);
  const holidayAmount = sum((w) => w.weeklyHolidayAmount);
  rows.push({
    ...summary("month/work", "기본급", workHoursText(workMinutes - overtimeMinutes), single(dayWages), won(baseAmount)),
    calculation: { minutes: workMinutes - overtimeMinutes, wage: one(dayWages), amount: baseAmount },
  });
  // 연장 시간에는 앞 달 날 연장 가산 시간도 더한다 — 금액에 들어 있어서. 시급은 배율이 섞여 비운다
  if (overtimeMinutes > 0 || overtimeAmount > 0)
    rows.push({
      ...summary("month/overtime", "연장근로수당", workHoursText(overtimeMinutes + sum((w) => w.priorMonthOvertimeMinutes)), "", won(overtimeAmount)),
      // 식은 이 달 날 연장만 센다 — 앞 달 근무 연장 가산이 섞이면 금액이 맞지 않아 식 대신 「일자별 근무 내역 합계」가 된다
      calculation: { minutes: overtimeMinutes, wage: one(dayWages), amount: overtimeAmount },
    });
  rows.push({
    ...summary("month/holiday", "주휴수당", workHoursText(holidayMinutes), single(holidayWages), won(holidayAmount)),
    calculation: { minutes: holidayMinutes, wage: one(holidayWages), amount: holidayAmount },
  });
  rows.push(summary("total", "급여 소계", workHoursText(workMinutes + holidayMinutes), single([...dayWages, ...holidayWages]), won(b.totalAmount)));
  return rows;
}


/**
 * 맨 아래 한 달 합계 줄(기본급 · 연장근로수당 · 주휴수당)을 지급 항목 금액에 맞춘다 — 관리자가 고친 금액이 있으면 그 금액, 급여 소계는 세 줄의 합.
 * 날 · 주 줄은 출퇴근으로 셈한 그대로다(관리자 미리보기의 표와 같은 규칙, 2026-12-11 통합테스트 사용자 지정)
 */
export function withItemAmounts(rows: WorkBreakdownRow[], items: readonly Pick<PayslipItem, "itemCode" | "adjustedAmount" | "calculatedAmount">[]): WorkBreakdownRow[] {
  const codes: Record<string, string> = { "month/work": "BASE_PAY", "month/overtime": "OVERTIME_PAY", "month/holiday": "WEEKLY_HOLIDAY_PAY" };
  let changed = false;
  let total = 0;
  const next = rows.map((r) => {
    const code = codes[r.key];
    if (!code) return r;
    const calculated = Number(r.amount.replace(/[^\d]/g, "")) || 0;
    const item = items.find((i) => i.itemCode === code);
    // 관리자 미리보기(칸 값 = 고친 값 ?? 계산값)와 같게
    const now = item ? (item.adjustedAmount ?? item.calculatedAmount) : null;
    if (now === null || now === calculated) {
      total += calculated;
      return r;
    }
    changed = true;
    total += now;
    return { ...r, amount: won(now) };
  });
  return changed ? next.map((r) => (r.key === "total" ? { ...r, amount: won(total) } : r)) : next;
}

/** 명세서 「계산 방법」 표 한 줄 — 항목 · 산출식 · 금액 */
export interface CalculationRow {
  key: number;
  name: string;
  formula: string;
  amount: number;
}

type CalculationItem = Pick<PayslipItem, "payslipItemId" | "itemCode" | "itemName" | "itemCategory" | "calculatedAmount" | "adjustedAmount" | "workMinutes" | "calculationText">;

/**
 * 「계산 방법」 표 줄 — 근로기준법 시행령 제27조의2(항목별 계산방법 · 연장 · 야간 · 휴일근로 시간 수). 관리자 미리보기(whale-erp-front payslip-review.tsx calculationRows)와
 * 같은 규칙 · 글자다(2026-12-11 통합테스트 사용자 지정). 시스템 계산 항목은 식(기본급 「136.5 h × 10,500 원」 · 연장근로수당 「2 h × 10,500 원 × 1.5배」),
 * 관리자가 고친 금액 · 직접 입력하는 야간 · 휴일근로수당은 시간 + 「사업장 지급 금액」, 고친 3.3% 는 「사업장 공제 금액」. 식이 없는 줄(상여 · 비과세 · 4대보험)과 0원 줄은 두지 않는다
 */
export function calculationRows(
  payslip: { isPremiumApplied: boolean | null; isWithholdingApplied: boolean; grossPayAmount: number | null; items: readonly CalculationItem[] },
  rows: readonly WorkBreakdownRow[] | null,
): CalculationRow[] {
  const out: CalculationRow[] = [];
  const amountOf = (i: CalculationItem) => i.adjustedAmount ?? i.calculatedAmount ?? 0;
  const edited = (i: CalculationItem) => i.adjustedAmount !== null && i.adjustedAmount !== i.calculatedAmount;
  const month = (key: string) => rows?.find((r) => r.key === key);
  const paid = (minutes: number | null) => (minutes ? `${workHoursText(minutes)} · 사업장 지급 금액` : "사업장 지급 금액");
  for (const i of payslip.items) {
    const amount = amountOf(i);
    if (amount === 0) continue;
    let formula: string | null = null;
    if (i.itemCode === "BASE_PAY" || i.itemCode === "WEEKLY_HOLIDAY_PAY") {
      const r = month(i.itemCode === "BASE_PAY" ? "month/work" : "month/holiday");
      // 시간 × 시급이 금액과 꼭 같을 때만 식(exactFormula), 아니면 「일자별 근무 내역 합계」 — 관리자 미리보기와 같다(2026-12-11 통합테스트 리뷰)
      formula = edited(i) ? "사업장 지급 금액" : r?.calculation ? (exactFormula(r.calculation.minutes, r.calculation.wage, amount) ?? WORK_TABLE_SUM) : i.calculationText;
    } else if (i.itemCode === "OVERTIME_PAY") {
      const calculation = month("month/overtime")?.calculation;
      formula = edited(i)
        ? paid(i.workMinutes)
        : calculation && i.workMinutes && payslip.isPremiumApplied !== null
          ? (exactFormula(calculation.minutes, calculation.wage, amount, payslip.isPremiumApplied ? 1.5 : 1) ?? WORK_TABLE_SUM)
          : i.calculationText;
    } else if (i.itemCode === "NIGHT_WORK_PAY" || i.itemCode === "HOLIDAY_WORK_PAY") {
      formula = paid(i.workMinutes);
    }
    if (formula) out.push({ key: i.payslipItemId, name: i.itemName, formula, amount });
  }
  // 3.3% — 사업소득세 = 지급액계의 3%(10원 미만 버림), 지방소득세 = 사업소득세의 10%. 그 값과 다르면 고친 금액
  const income = payslip.items.find((i) => i.itemCode === "BUSINESS_INCOME_TAX");
  const local = payslip.items.find((i) => i.itemCode === "BUSINESS_LOCAL_INCOME_TAX");
  const gross = payslip.grossPayAmount;
  if (payslip.isWithholdingApplied && income && amountOf(income) !== 0 && gross !== null)
    out.push({
      key: income.payslipItemId,
      name: income.itemName,
      formula: amountOf(income) === Math.floor((gross * 3) / 1000) * 10 ? `${formatAmount(gross)} × 3%` : "사업장 공제 금액",
      amount: amountOf(income),
    });
  if (payslip.isWithholdingApplied && income && local && amountOf(local) !== 0)
    out.push({
      key: local.payslipItemId,
      name: local.itemName,
      formula: amountOf(local) === Math.floor(amountOf(income) / 100) * 10 ? `${formatAmount(amountOf(income))} × 10%` : "사업장 공제 금액",
      amount: amountOf(local),
    });
  return out;
}

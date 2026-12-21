// node --test "src/app/payslips/[payslipId]/work-breakdown.test.ts"
import assert from "node:assert/strict";
import { test } from "node:test";
import type { PayslipWorkBreakdown, PayslipWorkDay, PayslipWorkWeek } from "./payslips.ts";
import { calculationRows, withItemAmounts, workBreakdownRows, workHoursText } from "./work-breakdown.ts";

const WEEKDAY: Record<string, string> = { MON: "월", TUE: "화", WED: "수", THU: "목", FRI: "금", SAT: "토", SUN: "일" };
const REASON: Record<string, string> = {
  PAID: "지급",
  UNDER_15_HOURS: "소정 주 15시간 미만",
  ABSENT: "소정근로일 결근",
  OUTSIDE_CONTRACT: "근로계약 기간 밖 날 포함",
  PAID_IN_PREVIOUS_MONTH: "앞 달 명세서에서 지급",
  COUNTED_IN_NEXT_MONTH: "다음 달 명세서에서 셈",
};
const labels = { weekday: (v: string) => WEEKDAY[v] ?? v, holidayStatus: (v: string) => REASON[v] ?? v };

const day = (over: Partial<PayslipWorkDay>): PayslipWorkDay => ({
  workDate: "2026-12-01",
  weekday: "TUE",
  workedMinutes: 480,
  overtimeMinutes: 0,
  hourlyWage: 10_030,
  baseAmount: 80_240,
  overtimeAmount: 0,
  amount: 80_240,
  ...over,
});

const week = (over: Partial<PayslipWorkWeek>): PayslipWorkWeek => ({
  weekStartDate: "2026-11-30",
  days: [],
  workedMinutes: 0,
  priorMonthOvertimeMinutes: 0,
  priorMonthOvertimeHourlyWage: null,
  priorMonthOvertimeAmount: 0,
  amount: 0,
  weeklyHolidayStatus: "UNDER_15_HOURS",
  priorMonthWorkedMinutes: 0,
  weeklyHolidayBaseMinutes: 0,
  weeklyHolidayMinutes: 0,
  weeklyHolidayHourlyWage: null,
  weeklyHolidayAmount: 0,
  totalAmount: 0,
  ...over,
});

const breakdown = (weeks: PayslipWorkWeek[], over: Partial<PayslipWorkBreakdown> = {}): PayslipWorkBreakdown => ({
  weeks,
  totalAmount: 0,
  isDifferentFromItems: false,
  holidays: [],
  ...over,
});

test("시간 글자 — 근로계약 소정근로시간 표와 같은 「8 h」 · 「6.5 h」 · 「7.83 h」, 0분은 「0 h」", () => {
  assert.equal(workHoursText(480), "8 h");
  assert.equal(workHoursText(390), "6.5 h");
  assert.equal(workHoursText(470), "7.83 h");
  assert.equal(workHoursText(0), "0 h");
  // 주휴 시간은 ÷ 5 라 소수 분일 수 있다 — 2352 ÷ 5 = 470.4분
  assert.equal(workHoursText(470.4), "7.84 h");
});

test("null 이면 줄이 없다", () => {
  assert.deepEqual(workBreakdownRows(null, labels), []);
});

test("주마다 날짜 줄 → 주간 소계 → 주휴 수당 → 주간 소계(주휴 포함), 맨 아래 급여 소계 — 급여월을 주지 않으면 근무 없이 앞 · 다음 달 명세서가 맡는 주는 빼고, 값은 api 그대로", () => {
  const b = breakdown(
    [
      week({
        weekStartDate: "2026-11-30",
        days: [
          day({ workDate: "2026-12-01", weekday: "TUE", workedMinutes: 390, overtimeMinutes: 60, hourlyWage: 10_030, baseAmount: 55_165, overtimeAmount: 11_033, amount: 66_198 }),
          day({ workDate: "2026-12-02", weekday: "WED", workedMinutes: 480, hourlyWage: 10_030, amount: 80_240 }),
        ],
        workedMinutes: 870,
        amount: 146_438,
        weeklyHolidayStatus: "PAID",
        weeklyHolidayBaseMinutes: 810,
        weeklyHolidayMinutes: 162,
        weeklyHolidayHourlyWage: 10_030,
        weeklyHolidayAmount: 27_081,
        totalAmount: 173_519,
      }),
      week({ weekStartDate: "2026-12-07", days: [], weeklyHolidayStatus: "COUNTED_IN_NEXT_MONTH" }),
    ],
    { totalAmount: 173_519 },
  );
  assert.deepEqual(workBreakdownRows(b, labels), [
    { key: "2026-11-30/2026-12-01", kind: "day", date: "2026-12-01", weekday: "화", label: "", note: "연장근로 1 h", hours: "6.5 h", wage: "10,030 원", amount: "66,198 원" },
    { key: "2026-11-30/2026-12-02", kind: "day", date: "2026-12-02", weekday: "수", label: "", note: null, hours: "8 h", wage: "10,030 원", amount: "80,240 원" },
    { key: "2026-11-30/subtotal", kind: "summary", date: "", weekday: "", label: "주간 소계", note: null, hours: "14.5 h", wage: "", amount: "146,438 원" },
    { key: "2026-11-30/holiday", kind: "summary", date: "", weekday: "", label: "주휴 수당", note: null, hours: "2.7 h", wage: "10,030 원", amount: "27,081 원" },
    { key: "2026-11-30/total", kind: "summary", date: "", weekday: "", label: "주간 소계(주휴 포함)", note: null, hours: "17.2 h", wage: "", amount: "173,519 원" },
    { key: "month/work", kind: "summary", date: "", weekday: "", label: "기본급", note: null, hours: "13.5 h", wage: "10,030 원", amount: "135,405 원", calculation: { minutes: 810, wage: 10_030, amount: 135_405 } },
    { key: "month/overtime", kind: "summary", date: "", weekday: "", label: "연장근로수당", note: null, hours: "1 h", wage: "", amount: "11,033 원", calculation: { minutes: 60, wage: 10_030, amount: 11_033 } },
    { key: "month/holiday", kind: "summary", date: "", weekday: "", label: "주휴수당", note: null, hours: "2.7 h", wage: "10,030 원", amount: "27,081 원", calculation: { minutes: 162, wage: 10_030, amount: 27_081 } },
    { key: "total", kind: "summary", date: "", weekday: "", label: "급여 소계", note: null, hours: "17.2 h", wage: "10,030 원", amount: "173,519 원" },
  ]);
});

test("앞 달 근무 연장 가산 줄은 금액 > 0 일 때만 날짜 줄 뒤에 — 주간 소계 시간에는 넣지 않는다(week.workedMinutes 그대로)", () => {
  const withPremium = week({
    weekStartDate: "2026-11-30",
    days: [day({ workDate: "2026-12-01", weekday: "TUE" })],
    workedMinutes: 480,
    priorMonthOvertimeMinutes: 120,
    priorMonthOvertimeHourlyWage: 10_030,
    priorMonthOvertimeAmount: 10_030,
    amount: 90_270,
  });
  const rows = workBreakdownRows(breakdown([withPremium]), labels);
  assert.deepEqual(
    rows.map((r) => r.label || r.date),
    ["2026-12-01", "앞 달 근무 연장 가산", "주간 소계", "주휴 수당", "주간 소계(주휴 포함)", "기본급", "연장근로수당", "주휴수당", "급여 소계"],
  );
  assert.deepEqual(rows[1], {
    key: "2026-11-30/prior-overtime",
    kind: "summary",
    date: "",
    weekday: "",
    label: "앞 달 근무 연장 가산",
    note: null,
    hours: "2 h",
    wage: "10,030 원",
    amount: "10,030 원",
  });
  assert.equal(rows[2].hours, "8 h");

  // 가산 끔 — 분이 있어도 금액이 0 이라 줄이 없다
  const off = workBreakdownRows(breakdown([{ ...withPremium, priorMonthOvertimeAmount: 0 }]), labels);
  assert.ok(!off.some((r) => r.key.endsWith("/prior-overtime")));
});

test("같은 주에 시급이 다른 날 — 날짜 줄마다 그 날 시급을 api 그대로 보인다", () => {
  const rows = workBreakdownRows(
    breakdown([
      week({
        days: [
          day({ workDate: "2026-12-01", weekday: "TUE", hourlyWage: 10_030, amount: 80_240 }),
          day({ workDate: "2026-12-02", weekday: "WED", hourlyWage: 11_000, amount: 88_000 }),
        ],
      }),
    ]),
    labels,
  );
  assert.deepEqual(
    rows.filter((r) => r.kind === "day").map((r) => ({ date: r.date, wage: r.wage, amount: r.amount })),
    [
      { date: "2026-12-01", wage: "10,030 원", amount: "80,240 원" },
      { date: "2026-12-02", wage: "11,000 원", amount: "88,000 원" },
    ],
  );  // 시급이 둘이면 주간 소계(주휴 포함) 시급 칸은 비운다
  assert.equal(rows.find((r) => r.label === "주간 소계")!.wage, "");
  assert.equal(rows.find((r) => r.label === "주간 소계(주휴 포함)")!.wage, "");
});

test("앞 달 근무 연장 가산 — 금액 > 0 인데 시급이 null 이면 시급 칸만 비운다", () => {
  const rows = workBreakdownRows(
    breakdown([week({ priorMonthOvertimeMinutes: 120, priorMonthOvertimeHourlyWage: null, priorMonthOvertimeAmount: 10_030 })]),
    labels,
  );
  const prior = rows.find((r) => r.key.endsWith("/prior-overtime"))!;
  assert.deepEqual({ hours: prior.hours, wage: prior.wage, amount: prior.amount }, { hours: "2 h", wage: "", amount: "10,030 원" });
});

test("주휴 수당 줄 — 앞 달 근무가 들어가면 「(앞 달 근무 N h 포함)」", () => {
  const rows = workBreakdownRows(
    breakdown([
      week({
        weeklyHolidayStatus: "PAID",
        priorMonthWorkedMinutes: 750,
        weeklyHolidayBaseMinutes: 2400,
        weeklyHolidayMinutes: 480,
        weeklyHolidayHourlyWage: 10_030,
        weeklyHolidayAmount: 80_240,
      }),
    ]),
    labels,
  );
  const holiday = rows.find((r) => r.label === "주휴 수당")!;
  assert.equal(holiday.hours, "8 h");
  assert.equal(holiday.wage, "10,030 원");
  assert.equal(holiday.note, "앞 달 근무 12.5 h 포함");
});

test("주휴를 주지 않은 주 — 금액 0 원과 까닭(GET /enums 한글), 시간 · 시급은 비운다", () => {
  for (const status of ["UNDER_15_HOURS", "ABSENT", "OUTSIDE_CONTRACT", "PAID_IN_PREVIOUS_MONTH", "COUNTED_IN_NEXT_MONTH"] as const) {
    // 앞 · 다음 달이 맡는 주는 근무 날이 없으면 빠지므로 날 하나를 둔다
    const holiday = workBreakdownRows(breakdown([week({ weeklyHolidayStatus: status, days: [day({})] })]), labels).find((r) => r.label === "주휴 수당")!;
    assert.deepEqual({ hours: holiday.hours, wage: holiday.wage, amount: holiday.amount, note: holiday.note }, {
      hours: "",
      wage: "",
      amount: "0 원",
      note: status === "PAID_IN_PREVIOUS_MONTH" ? "앞 달 명세서에 포함" : status === "COUNTED_IN_NEXT_MONTH" ? "다음 달 명세서에 포함" : `미지급 · ${REASON[status]}`,
    });
  }
});

test("0분 출근 날은 0 h · 0 원 줄로 남는다", () => {
  const rows = workBreakdownRows(
    breakdown([week({ days: [day({ workDate: "2026-12-03", weekday: "THU", workedMinutes: 0, baseAmount: 0, amount: 0 })] })]),
    labels,
  );
  const zero = rows.find((r) => r.kind === "day")!;
  assert.deepEqual({ date: zero.date, weekday: zero.weekday, hours: zero.hours, amount: zero.amount }, { date: "2026-12-03", weekday: "목", hours: "0 h", amount: "0 원" });
});

test("급여월을 주지 않으면 근무 날 없이 앞 · 다음 달 명세서가 맡는 주는 빼고, 결근한 주는 둔다", () => {
  const rows = workBreakdownRows(
    breakdown([
      week({ weekStartDate: "2026-10-26", weeklyHolidayStatus: "PAID_IN_PREVIOUS_MONTH" }),
      week({ weekStartDate: "2026-11-02", weeklyHolidayStatus: "ABSENT" }),
      week({ weekStartDate: "2026-11-30", weeklyHolidayStatus: "COUNTED_IN_NEXT_MONTH" }),
    ]),
    labels,
  );
  assert.deepEqual(
    rows.filter((r) => r.label === "주간 소계").map((r) => r.key),
    ["2026-11-02/subtotal"],
  );
});

test("급여월을 주면 1일 ~ 말일 모든 날짜 — 근무하지 않은 날은 「-」, 맡지 않은 주는 날짜 줄과 「주간 소계 -」 한 줄", () => {
  const rows = workBreakdownRows(
    breakdown([
      week({ weekStartDate: "2026-10-26", weeklyHolidayStatus: "PAID_IN_PREVIOUS_MONTH" }),
      week({ weekStartDate: "2026-11-02", days: [day({ workDate: "2026-11-02", weekday: "MON" })], workedMinutes: 480, amount: 80_240, totalAmount: 80_240 }),
    ]),
    labels,
    { start: "2026-11-01", end: "2026-11-30" },
  );
  const days = rows.filter((r) => r.kind === "day");
  assert.equal(days.length, 30);
  assert.deepEqual(days[0], { key: "2026-10-26/2026-11-01", kind: "day", date: "2026-11-01", weekday: "일", label: "", note: "10월 명세서에 포함", hours: "-", wage: "", amount: "-" });
  assert.equal(days[1].amount, "80,240 원");
  assert.equal(days[29].date, "2026-11-30");
  // 묶음은 월 ~ 일 — 맡지 않은 10/26 주(11/1 하나)와 api 가 주지 않은 11/30 주도 「주간 소계 -」 한 줄로 닫는다
  assert.deepEqual(rows[1], { key: "2026-10-26/subtotal", kind: "summary", date: "", weekday: "", label: "주간 소계", note: null, hours: "-", wage: "", amount: "-" });
  assert.deepEqual(
    rows.filter((r) => r.label === "주간 소계").map((r) => r.key),
    ["2026-10-26/subtotal", "2026-11-02/subtotal", "2026-11-09/subtotal", "2026-11-16/subtotal", "2026-11-23/subtotal", "2026-11-30/subtotal"],
  );
});

test("관리자가 고친 지급 항목 금액은 한 달 합계 줄 · 급여 소계에 그대로 — 관리자 미리보기와 같다", () => {
  const rows = [
    { key: "month/work", kind: "summary", date: "", weekday: "", label: "기본급", note: null, hours: "8 h", wage: "10,030 원", amount: "80,240 원" },
    { key: "month/overtime", kind: "summary", date: "", weekday: "", label: "연장근로수당", note: null, hours: "2 h", wage: "", amount: "30,090 원" },
    { key: "month/holiday", kind: "summary", date: "", weekday: "", label: "주휴수당", note: null, hours: "0 h", wage: "", amount: "0 원" },
    { key: "total", kind: "summary", date: "", weekday: "", label: "급여 소계", note: null, hours: "10 h", wage: "", amount: "110,330 원" },
  ] as const;
  const items = [
    { itemCode: "BASE_PAY", calculatedAmount: 80_240, adjustedAmount: null },
    { itemCode: "OVERTIME_PAY", calculatedAmount: 30_090, adjustedAmount: 10_000 },
  ];
  assert.deepEqual(withItemAmounts([...rows], items).map((r) => r.amount), ["80,240 원", "10,000 원", "0 원", "90,240 원"]);
  // 고친 값이 없으면 그대로
  assert.deepEqual(withItemAmounts([...rows], [items[0]]).map((r) => r.amount), ["80,240 원", "30,090 원", "0 원", "110,330 원"]);
});

// ※ 계산 방법 — 관리자 미리보기 · api PDF 와 같은 글자(근로기준법 시행령 제27조의2, 2026-12-11 통합테스트)
const calculationItem = (id: number, itemCode: string, itemName: string, over: Record<string, unknown> = {}) => ({
  payslipItemId: id,
  itemCode,
  itemName,
  itemCategory: "EARNING" as const,
  calculatedAmount: null as number | null,
  adjustedAmount: null as number | null,
  workMinutes: null as number | null,
  calculationText: null as string | null,
  ...over,
});
const monthRows = [
  { key: "month/work", kind: "summary", date: "", weekday: "", label: "기본급", note: null, hours: "13.33 h", wage: "10,320 원", amount: "137,600 원", calculation: { minutes: 800, wage: 10_320, amount: 137_600 } },
  { key: "month/overtime", kind: "summary", date: "", weekday: "", label: "연장근로수당", note: null, hours: "3 h", wage: "", amount: "46,440 원", calculation: { minutes: 180, wage: 10_320, amount: 46_440 } },
  { key: "month/holiday", kind: "summary", date: "", weekday: "", label: "주휴수당", note: null, hours: "3.1 h", wage: "10,320 원", amount: "31,992 원", calculation: { minutes: 186, wage: 10_320, amount: 31_992 } },
] as Parameters<typeof calculationRows>[1];
const calculationOf = (items: ReturnType<typeof calculationItem>[], over: Partial<Parameters<typeof calculationRows>[0]> = {}, rows = monthRows) =>
  calculationRows({ isPremiumApplied: true, isWithholdingApplied: false, grossPayAmount: 1_250_000, items, ...over }, rows).map((r) => [r.name, r.formula, r.amount]);

test("공식 휴일이면 근무 여부와 상관없이 비고 맨 앞에 「공휴일 · 이름」, 다른 비고는 「 · 」로 뒤에 잇는다(WHALEERP-825)", () => {
  const rows = workBreakdownRows(
    breakdown(
      [
        week({ weekStartDate: "2026-10-26", weeklyHolidayStatus: "PAID_IN_PREVIOUS_MONTH" }),
        week({
          weekStartDate: "2026-11-02",
          days: [day({ workDate: "2026-11-03", weekday: "TUE", overtimeMinutes: 60 })],
          workedMinutes: 480,
          amount: 80_240,
          totalAmount: 80_240,
        }),
      ],
      {
        holidays: [
          { date: "2026-11-01", name: "앞 주 휴일" },
          { date: "2026-11-03", name: "근무한 휴일" },
          { date: "2026-11-05", name: "쉰 휴일" },
        ],
      },
    ),
    labels,
    { start: "2026-11-01", end: "2026-11-30" },
  );
  const noteOf = (date: string) => rows.find((r) => r.kind === "day" && r.date === date)!.note;
  assert.equal(noteOf("2026-11-01"), "공휴일 · 앞 주 휴일 · 10월 명세서에 포함");
  assert.equal(noteOf("2026-11-03"), "공휴일 · 근무한 휴일 · 연장근로 1 h");
  assert.equal(noteOf("2026-11-05"), "공휴일 · 쉰 휴일");
  assert.equal(noteOf("2026-11-04"), null);
});

test("holidays 칸이 없는 응답(이번 칸 전 api)이면 공휴일 비고만 빼고 표는 그대로 그린다(WHALEERP-825)", () => {
  const old: Partial<PayslipWorkBreakdown> = breakdown([week({ days: [day({ overtimeMinutes: 60 })] })]);
  delete old.holidays;
  const rows = workBreakdownRows(old as PayslipWorkBreakdown, labels);
  assert.deepEqual(
    rows.filter((r) => r.kind === "day").map((r) => r.note),
    ["연장근로 1 h"],
  );
});

test("계산 방법 — 기본급 · 주휴수당은 「N시간 M분 × 시급」, 연장은 × 1.5배, 0 원 줄 · 식 없는 줄(상여 · 비과세)은 없다", () => {
  const items = [
    calculationItem(1, "BASE_PAY", "기본급", { calculatedAmount: 137_600 }),
    calculationItem(2, "WEEKLY_HOLIDAY_PAY", "주휴수당", { calculatedAmount: 31_992 }),
    calculationItem(3, "OVERTIME_PAY", "연장근로수당", { calculatedAmount: 46_440, workMinutes: 180 }),
    calculationItem(4, "BONUS", "상여", { adjustedAmount: 50_000 }),
    calculationItem(5, "NIGHT_WORK_PAY", "야간근로수당", { calculatedAmount: 0 }),
  ];
  assert.deepEqual(calculationOf(items), [
    ["기본급", "13시간 20분 × 10,320 원", 137_600],
    ["주휴수당", "3시간 6분 × 10,320 원", 31_992],
    ["연장근로수당", "3시간 × 10,320 원 × 1.5배", 46_440],
  ]);
  // 시간 × 시급 × 배율이 금액과 다르면(앞 달 근무 연장 가산 · 날마다 반올림) 식 대신 「일자별 근무 내역 합계」
  assert.equal(calculationOf(items, { isPremiumApplied: false })[2][1], "일자별 근무 내역 합계");
});

test("계산 방법 — 고친 금액은 「사업장 지급 금액」(연장 · 야간 · 휴일은 시간 함께), 시급이 둘인 달은 「일자별 근무 내역 합계」 · 표가 없으면 api 식", () => {
  assert.deepEqual(
    calculationOf([
      calculationItem(1, "BASE_PAY", "기본급", { calculatedAmount: 137_600, adjustedAmount: 140_000 }),
      calculationItem(3, "OVERTIME_PAY", "연장근로수당", { calculatedAmount: 46_440, adjustedAmount: 20_000, workMinutes: 180 }),
      calculationItem(4, "HOLIDAY_WORK_PAY", "휴일근로수당", { adjustedAmount: 30_000, workMinutes: 120 }),
    ]).map((r) => r[1]),
    ["사업장 지급 금액", "3 h · 사업장 지급 금액", "2 h · 사업장 지급 금액"],
  );
  const base = calculationItem(1, "BASE_PAY", "기본급", { calculatedAmount: 137_600, calculationText: "8.0시간 × 10,030원 + 5.3시간 × 10,320원" });
  const twoWages = [{ ...monthRows![0], wage: "", calculation: { minutes: 800, wage: null, amount: 137_600 } }];
  assert.equal(calculationOf([base], {}, twoWages)[0][1], "일자별 근무 내역 합계");
  assert.equal(calculationOf([base], {}, null)[0][1], "8.0시간 × 10,030원 + 5.3시간 × 10,320원");
});

test("계산 방법 — 3.3% 는 지급액계 × 3% · 사업소득세 × 10%(10원 미만 버림), 다르면 「사업장 공제 금액」", () => {
  const tax = (income: number, local: number) => [
    calculationItem(7, "BUSINESS_INCOME_TAX", "사업소득세(3%)", { itemCategory: "WITHHOLDING", calculatedAmount: income }),
    calculationItem(8, "BUSINESS_LOCAL_INCOME_TAX", "지방소득세(0.3%)", { itemCategory: "WITHHOLDING", calculatedAmount: local }),
  ];
  assert.deepEqual(calculationOf(tax(37_500, 3_750), { isWithholdingApplied: true }), [
    ["사업소득세(3%)", "1,250,000 × 3%", 37_500],
    ["지방소득세(0.3%)", "37,500 × 10%", 3_750],
  ]);
  assert.deepEqual(
    calculationOf(tax(30_000, 3_750), { isWithholdingApplied: true }).map((r) => r[1]),
    ["사업장 공제 금액", "사업장 공제 금액"],
  );
  // 3.3% 를 끄면 줄이 없다
  assert.deepEqual(calculationOf(tax(37_500, 3_750)), []);
});

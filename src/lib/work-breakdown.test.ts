// node --test src/lib/work-breakdown.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import type { PayslipWorkBreakdown, PayslipWorkDay, PayslipWorkWeek } from "./payslips.ts";
import { WORK_BREAKDOWN_NOTICE, hoursText, workBreakdownView } from "./work-breakdown.ts";

const labels = {
  weekdays: [
    { value: "MON", label: "월" },
    { value: "TUE", label: "화" },
    { value: "WED", label: "수" },
    { value: "THU", label: "목" },
    { value: "SAT", label: "토" },
  ],
  holidayStatuses: [
    { value: "PAID", label: "지급" },
    { value: "UNDER_15_HOURS", label: "소정 주 15시간 미만" },
    { value: "ABSENT", label: "소정근로일 결근" },
    { value: "COUNTED_IN_NEXT_MONTH", label: "다음 달 명세서에서 셈" },
  ],
};

const day = (workDate: string, weekday: PayslipWorkDay["weekday"], over: Partial<PayslipWorkDay> = {}): PayslipWorkDay => ({
  workDate,
  weekday,
  workedMinutes: 480,
  overtimeMinutes: 0,
  hourlyWage: 10_030,
  baseAmount: 80_240,
  overtimeAmount: 0,
  amount: 80_240,
  ...over,
});

const week = (weekStartDate: string, over: Partial<PayslipWorkWeek> = {}): PayslipWorkWeek => ({
  weekStartDate,
  days: [],
  workedMinutes: 0,
  priorMonthOvertimeMinutes: 0,
  priorMonthOvertimeHourlyWage: null,
  priorMonthOvertimeAmount: 0,
  amount: 0,
  weeklyHolidayStatus: "COUNTED_IN_NEXT_MONTH",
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
  totalAmount: 123_456,
  isDifferentFromItems: false,
  ...over,
});

test("시간 글자 — 근로계약 소정근로시간 표와 같은 「8 h」 · 「6.5 h」 · 「7.83 h」 · 「0 h」", () => {
  assert.equal(hoursText(480), "8 h");
  assert.equal(hoursText(390), "6.5 h");
  assert.equal(hoursText(470), "7.83 h");
  assert.equal(hoursText(0), "0 h");
  assert.equal(hoursText(96), "1.6 h");
});

test("내역이 없거나(정직원 · 옛 명세서 · 미계산) 「검토 중」이면 표가 없다(PAY-20)", () => {
  assert.equal(workBreakdownView({ correcting: false, workBreakdown: null }, labels), null);
  assert.equal(workBreakdownView({ correcting: true, workBreakdown: breakdown([week("2026-12-07")]) }, labels), null);
});

test("주마다 날짜 줄 → 주간 소계 → 주휴 수당 → 주간 소계(주휴 포함), 맨 아래 급여 소계 — 값은 api 그대로", () => {
  const view = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-11-30", {
          days: [
            day("2026-12-01", "TUE", { workedMinutes: 390, overtimeMinutes: 60, baseAmount: 55_165, overtimeAmount: 15_045, amount: 70_210 }),
            day("2026-12-02", "WED", { workedMinutes: 0, baseAmount: 0, amount: 0 }),
          ],
          workedMinutes: 390,
          amount: 70_210,
          weeklyHolidayStatus: "PAID",
          weeklyHolidayBaseMinutes: 330,
          weeklyHolidayMinutes: 66,
          weeklyHolidayHourlyWage: 10_030,
          weeklyHolidayAmount: 11_033,
          totalAmount: 81_243,
        }),
      ]),
    },
    labels,
  );
  assert.ok(view);
  assert.equal(view.total, "123,456원");
  assert.equal(view.notice, null);
  assert.equal(view.weeks.length, 1);
  const [w] = view.weeks;
  assert.equal(w.label, "11/30 – 12/6");
  assert.equal(w.wage, "시급 10,030원");
  assert.deepEqual(
    w.rows.map((r) => [r.label, r.hours, r.wage, r.amount, r.note, r.group]),
    [
      ["12/1 (화)", "6.5 h (연장 1 h)", null, "70,210원", null, false],
      ["12/2 (수)", "0 h", null, "0원", null, false],
      ["주간 소계", "6.5 h", null, "70,210원", null, true],
      ["주휴 수당", "1.1 h", null, "11,033원", null, true],
      ["주간 소계(주휴 포함)", "", null, "81,243원", null, true],
    ],
  );
});

test("앞 달 근무 연장 가산 줄은 금액이 0 보다 클 때만, 날짜 줄 다음 · 주간 소계 앞에 — 주간 소계 시간에는 넣지 않는다", () => {
  const base = {
    days: [day("2026-12-01", "TUE")],
    workedMinutes: 480,
    weeklyHolidayStatus: "PAID" as const,
    weeklyHolidayBaseMinutes: 2400,
    weeklyHolidayMinutes: 480,
    weeklyHolidayHourlyWage: 10_030,
    weeklyHolidayAmount: 80_240,
    priorMonthWorkedMinutes: 1920,
  };
  const on = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-11-30", {
          ...base,
          priorMonthOvertimeMinutes: 120,
          priorMonthOvertimeHourlyWage: 10_030,
          priorMonthOvertimeAmount: 10_030,
          amount: 90_270,
          totalAmount: 170_510,
        }),
      ]),
    },
    labels,
  );
  assert.deepEqual(
    on?.weeks[0].rows.map((r) => [r.label, r.hours, r.amount]),
    [
      ["12/1 (화)", "8 h", "80,240원"],
      ["앞 달 근무 연장 가산", "2 h", "10,030원"],
      ["주간 소계", "8 h", "90,270원"],
      ["주휴 수당", "8 h (앞 달 근무 32 h 포함)", "80,240원"],
      ["주간 소계(주휴 포함)", "", "170,510원"],
    ],
  );
  // 가산을 끄면 분이 있어도 금액이 0 이라 줄이 없다
  const off = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-11-30", { ...base, priorMonthOvertimeMinutes: 120, priorMonthOvertimeHourlyWage: 10_030, amount: 80_240, totalAmount: 160_480 }),
      ]),
    },
    labels,
  );
  assert.deepEqual(
    off?.weeks[0].rows.map((r) => [r.label, r.amount]),
    [
      ["12/1 (화)", "80,240원"],
      ["주간 소계", "80,240원"],
      ["주휴 수당", "80,240원"],
      ["주간 소계(주휴 포함)", "160,480원"],
    ],
  );
});

test("주휴를 주지 않은 주는 0원과 까닭(GET /enums 한글), 시간 · 시급은 비운다", () => {
  const view = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-12-07", { days: [day("2026-12-07", "MON")], workedMinutes: 480, amount: 80_240, weeklyHolidayStatus: "UNDER_15_HOURS", totalAmount: 80_240 }),
        week("2026-12-14", { days: [day("2026-12-14", "MON", { hourlyWage: 10_500 })], weeklyHolidayStatus: "ABSENT" }),
        week("2026-12-28", { weeklyHolidayStatus: "COUNTED_IN_NEXT_MONTH" }),
      ]),
    },
    labels,
  );
  const holiday = (i: number) => view?.weeks[i].rows.find((r) => r.label === "주휴 수당");
  assert.deepEqual(holiday(0), { key: "holiday", label: "주휴 수당", hours: "", wage: null, amount: "0원", note: "소정 주 15시간 미만", group: true });
  assert.equal(holiday(1)?.note, "소정근로일 결근");
  assert.equal(holiday(2)?.note, "다음 달 명세서에서 셈");
});

test("enum 한글을 못 받으면 값 그대로 보인다", () => {
  const view = workBreakdownView(
    { correcting: false, workBreakdown: breakdown([week("2026-12-07", { days: [day("2026-12-07", "MON")], weeklyHolidayStatus: "ABSENT" })]) },
    { weekdays: [], holidayStatuses: [] },
  );
  assert.equal(view?.weeks[0].rows[0].label, "12/7 (MON)");
  assert.equal(view?.weeks[0].rows.find((r) => r.label === "주휴 수당")?.note, "ABSENT");
});

test("주 머리 줄 시급은 첫 날짜 줄 시급 — 시급이 바뀐 날짜 줄 · 앞 달 연장 가산 · 주휴 줄에만 시급을 적는다(S-LISIJZ)", () => {
  const view = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-11-30", {
          days: [day("2026-12-01", "TUE"), day("2026-12-02", "WED", { hourlyWage: 10_500 }), day("2026-12-05", "SAT")],
          priorMonthOvertimeMinutes: 60,
          priorMonthOvertimeHourlyWage: 9_860,
          priorMonthOvertimeAmount: 4_930,
          weeklyHolidayStatus: "PAID",
          weeklyHolidayBaseMinutes: 1440,
          weeklyHolidayMinutes: 288,
          weeklyHolidayHourlyWage: 10_500,
          weeklyHolidayAmount: 50_400,
        }),
      ]),
    },
    labels,
  );
  const w = view?.weeks[0];
  assert.equal(w?.wage, "시급 10,030원");
  assert.deepEqual(
    w?.rows.map((r) => [r.label, r.wage]),
    [
      ["12/1 (화)", null],
      ["12/2 (수)", "시급 10,500원"],
      ["12/5 (토)", null],
      ["앞 달 근무 연장 가산", "시급 9,860원"],
      ["주간 소계", null],
      ["주휴 수당", "시급 10,500원"],
      ["주간 소계(주휴 포함)", null],
    ],
  );
});

test("시급이 10,030 → 10,500 → 10,500 으로 바뀌면 바뀐 뒤 날짜 줄마다 시급을 적는다 — 앞 줄이 아니라 머리 줄과 견준다", () => {
  const view = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-11-30", {
          days: [
            day("2026-12-01", "TUE"),
            day("2026-12-02", "WED", { hourlyWage: 10_500, baseAmount: 84_000, amount: 84_000 }),
            day("2026-12-03", "THU", { hourlyWage: 10_500, baseAmount: 84_000, amount: 84_000 }),
          ],
          workedMinutes: 1440,
          amount: 248_240,
          weeklyHolidayStatus: "PAID",
          weeklyHolidayBaseMinutes: 1440,
          weeklyHolidayMinutes: 288,
          weeklyHolidayHourlyWage: 10_500,
          weeklyHolidayAmount: 50_400,
          totalAmount: 298_640,
        }),
      ]),
    },
    labels,
  );
  const w = view?.weeks[0];
  assert.equal(w?.wage, "시급 10,030원");
  assert.deepEqual(
    w?.rows.map((r) => [r.label, r.wage, r.amount]),
    [
      ["12/1 (화)", null, "80,240원"],
      ["12/2 (수)", "시급 10,500원", "84,000원"],
      ["12/3 (목)", "시급 10,500원", "84,000원"],
      ["주간 소계", null, "248,240원"],
      ["주휴 수당", "시급 10,500원", "50,400원"],
      ["주간 소계(주휴 포함)", null, "298,640원"],
    ],
  );
});

test("날짜 줄이 없는 주의 머리 줄 시급은 주휴 시급, 둘 다 없으면 적지 않는다", () => {
  const view = workBreakdownView(
    {
      correcting: false,
      workBreakdown: breakdown([
        week("2026-11-30", {
          weeklyHolidayStatus: "PAID",
          priorMonthWorkedMinutes: 1200,
          weeklyHolidayBaseMinutes: 1200,
          weeklyHolidayMinutes: 240,
          weeklyHolidayHourlyWage: 10_030,
          weeklyHolidayAmount: 40_120,
        }),
        week("2026-12-28"),
      ]),
    },
    labels,
  );
  assert.equal(view?.weeks[0].wage, "시급 10,030원");
  assert.equal(view?.weeks[0].rows.find((r) => r.label === "주휴 수당")?.wage, null);
  assert.equal(view?.weeks[1].wage, null);
  assert.equal(view?.weeks[1].label, "12/28 – 1/3");
});

test("안내 문구는 api 의 isDifferentFromItems 대로", () => {
  const view = workBreakdownView({ correcting: false, workBreakdown: breakdown([week("2026-12-07")], { isDifferentFromItems: true }) }, labels);
  assert.equal(view?.notice, WORK_BREAKDOWN_NOTICE);
  assert.equal(WORK_BREAKDOWN_NOTICE, "계산값 기준 내역이며 고친 금액과 다를 수 있습니다");
});

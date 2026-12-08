// node --test src/lib/contract-rules.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  contractSubText,
  formatBizNumber,
  formatTelephone,
  daysLeftText,
  deadlineOf,
  deadlineText,
  currentPeriod,
  groupContracts,
  upcomingStartText,
  phaseLabel,
  phaseOf,
  articleLayout,
  bodyMissing,
  maskPhone,
  paperDocuments,
  signBlockOf,
  canDecideOf,
  signedCopyOf,
  parseId,
  listClosedDay,
  listPeriod,
  periodText,
  statusTone,
} from "./contract-rules.ts";
import type { ContractArticle, ContractBlock, ContractDocument, ContractListItem } from "./contracts.ts";

const item = (over: Partial<ContractListItem> = {}): ContractListItem => ({
  contractId: 1,
  staffMemberId: 5,
  storeId: 10,
  storeName: "웨일카페 강남역점",
  status: "PENDING_SIGNATURE",
  employmentType: "PART_TIME",
  contractMethod: "ELECTRONIC",
  startDate: "2026-09-15",
  endDate: "2027-03-14",
  sentAt: "2026-08-14T01:00:00Z",
  signDeadlineAt: "2026-09-12T01:23:00Z", // 한국 9월 12일 10:23 — api 기한은 발송 시각 + 30일 그 시각(하루 끝이 아님)
  processedAt: "2026-08-14T01:00:00Z",
  workEndDate: null,
  awaitingSignature: true,
  ...over,
});

test("남은 기한은 한국 달력으로 센다 — 7일 이내만 강조, 오늘 · 내일만 시각까지", () => {
  // 한국 9월 10일 오전 9시
  const d = deadlineOf(item(), new Date("2026-09-10T00:00:00Z"));
  assert.deepEqual(d, { at: "2026-09-12T01:23:00Z", date: "2026년 9월 12일", dateTime: "2026년 9월 12일 10:23", daysLeft: 2, urgent: true });
  assert.equal(deadlineText(d!, "list"), "서명 기한 2026.09.12 · D-2");
  assert.equal(deadlineText(d!, "detail"), "서명 기한 2026.09.12 · 2일 남음");

  // 한국 9월 5일 0시 30분(UTC 로는 9월 4일) — 7일 남아 강조, 한국 9월 4일 23시 30분이면 8일이라 강조하지 않는다
  assert.equal(deadlineOf(item(), new Date("2026-09-04T15:30:00Z"))!.daysLeft, 7);
  assert.equal(deadlineOf(item(), new Date("2026-09-04T15:30:00Z"))!.urgent, true);
  assert.equal(deadlineOf(item(), new Date("2026-09-04T14:30:00Z"))!.urgent, false);

  // 한국 9월 11일 오전 9시 — 내일이 기한이면 목록도 시각까지(내일 이른 시각이면 남은 시간이 짧다)
  assert.equal(deadlineText(deadlineOf(item(), new Date("2026-09-11T00:00:00Z"))!, "list"), "서명 기한 2026.09.12 10:23 · D-1");
});

test("기한 당일 오전(기한 전)은 시각까지 · D-day · 오늘 마감", () => {
  // 한국 9월 12일 08:00
  const morning = deadlineOf(item(), new Date("2026-09-11T23:00:00Z"))!;
  assert.equal(morning.daysLeft, 0);
  assert.equal(morning.urgent, true);
  assert.equal(deadlineText(morning, "list"), "서명 기한 2026.09.12 10:23 · D-day");
  assert.equal(deadlineText(morning, "detail"), "서명 기한 2026.09.12 10:23 · 오늘 마감");
});

test("기한 당일 오후(기한 뒤) — 날인 여부는 api 의 awaitingSignature 로: 아직 받는다고 하면 오늘 마감, 아니면 만료", () => {
  // 한국 9월 12일 15:00(서버 시계로는 기한 뒤)
  const afternoon = new Date("2026-09-12T06:00:00Z");
  const still = deadlineOf(item(), afternoon)!;
  assert.equal(still.daysLeft, 0);
  assert.equal(deadlineText(still, "detail"), "서명 기한 2026.09.12 10:23 · 오늘 마감");
  const closed = item({ awaitingSignature: false });
  assert.equal(deadlineOf(closed, afternoon), null);
  assert.equal(phaseOf(closed, afternoon), "EXPIRED");
  assert.equal(contractSubText(closed, afternoon, "계약 기간 만료"), "서명 기한 2026.09.12 지남");
});

test("기한 전인데 api 가 날인할 수 없다고 하면(퇴직 등) 서명 불가 — 기한 · 강조 없음", () => {
  const now = new Date("2026-09-10T00:00:00Z");
  const retired = item({ awaitingSignature: false });
  assert.equal(deadlineOf(retired, now), null);
  assert.equal(phaseOf(retired, now), "UNSIGNABLE");
  assert.equal(statusTone(phaseOf(retired, now)), "waiting");
  assert.equal(contractSubText(retired, now, "서명 불가"), "지금은 서명할 수 없습니다");
  assert.equal(phaseOf(item(), now), "PENDING_SIGNATURE");
});

test("서명 대기가 아니거나 기한이 없으면 기한이 없다", () => {
  assert.equal(deadlineOf(item({ status: "SIGNED" }), new Date("2026-09-10T00:00:00Z")), null);
  assert.equal(deadlineOf(item({ signDeadlineAt: null }), new Date("2026-09-10T00:00:00Z")), null);
});

test("목록 둘째 줄은 상태마다 다르다", () => {
  const now = new Date("2026-10-28T00:00:00Z");
  assert.equal(contractSubText(item({ status: "SIGNED", processedAt: "2026-08-22T16:00:00Z" }), now, "서명 완료"), "서명 2026.08.23");
  assert.equal(
    contractSubText(item({ status: "SIGNED", contractMethod: "PAPER", processedAt: "2026-04-02T01:00:00Z" }), now, "서명 완료"),
    "종이 계약 · 2026.04.02 등록",
  );
  assert.equal(contractSubText(item({ status: "REJECTED", processedAt: "2026-06-25T01:00:00Z" }), now, phaseLabel("REJECTED", "서명 거절")), "거절 2026.06.25");
  assert.equal(contractSubText(item({ status: "EXPIRED", signDeadlineAt: "2026-07-31T14:59:59Z" }), now, "계약 기간 만료"), "서명 기한 2026.07.31 지남");
  assert.equal(contractSubText(item({ status: "ENDED", startDate: "2025-03-01", endDate: "2026-08-31" }), now, "계약 종료"), "2025.03.01 – 2026.08.31");
});

test("상세 머리 카드는 체결 완료 · 만료에 받은 날을 더한다(데모 contract readonly · expired)", () => {
  const now = new Date("2026-10-28T00:00:00Z");
  const sent = "2026-07-31T16:00:00Z"; // 한국 8월 1일
  assert.equal(contractSubText(item({ status: "SIGNED", sentAt: sent, processedAt: "2026-08-22T16:00:00Z" }), now, "서명 완료", "detail"), "서명 2026.08.23 · 받은 날 2026.08.01");
  assert.equal(
    contractSubText(item({ status: "EXPIRED", sentAt: "2026-07-01T01:00:00Z", signDeadlineAt: "2026-07-31T01:00:00Z" }), now, "계약 기간 만료", "detail"),
    "받은 날 2026.07.01 · 서명 기한 2026.07.31",
  );
  assert.equal(contractSubText(item({ status: "SIGNED", sentAt: null, processedAt: "2026-08-22T16:00:00Z" }), now, "서명 완료", "detail"), "서명 2026.08.23");
});

test("계약 기간 — 끝이 없으면 기간 정함 없음", () => {
  assert.equal(periodText("2026-03-01", null), "2026.03.01부터 · 기간 정함 없음");
  assert.equal(periodText(null, null), "-");
});

test("목록 기간 — 근무가 끝난 계약은 근무 종료일까지, 끝난 계약에 「기간 정함 없음」은 없다(WHALEERP-798)", () => {
  // 근무가 끝났으면(api workEndDate) 합의한 계약 종료일이 있어도 근무 종료일까지 「근무 기간」
  assert.deepEqual(listPeriod(item({ status: "ENDED", startDate: "2025-03-01", endDate: "2026-12-31", workEndDate: "2026-09-30" })), {
    label: "근무 기간",
    text: "2025.03.01 – 2026.09.30",
  });
  assert.deepEqual(listPeriod(item({ status: "ENDED", startDate: "2025-03-01", endDate: null, workEndDate: "2026-08-31" })), {
    label: "근무 기간",
    text: "2025.03.01 – 2026.08.31",
  });
  assert.deepEqual(listPeriod(item({ status: "SIGNED", startDate: "2025-03-01", endDate: null, workEndDate: "2026-10-05" })), {
    label: "근무 기간",
    text: "2025.03.01 – 2026.10.05",
  });
  // 근무하지 않은 종료는 합의한 계약 기간 — 끝이 없거나 시작보다 앞서면 줄을 두지 않는다(대신 listClosedDay)
  assert.deepEqual(listPeriod(item({ status: "ENDED", startDate: "2026-11-01", endDate: "2027-10-31", workEndDate: null })), {
    label: "계약 기간",
    text: "2026.11.01 – 2027.10.31",
  });
  assert.equal(listPeriod(item({ status: "ENDED", startDate: "2026-11-01", endDate: null, workEndDate: null })), null);
  // 시작보다 앞선 근무 종료일은 믿지 않는다(옛 api)
  assert.equal(listPeriod(item({ status: "ENDED", startDate: "2026-03-01", endDate: null, workEndDate: "2026-02-20" })), null);
  // 닫힌 날도 모르는 옛 종료는 시작일만 — 상자가 비지 않게
  assert.deepEqual(listPeriod(item({ status: "ENDED", startDate: "2025-03-01", endDate: null, workEndDate: null, processedAt: null })), {
    label: "계약 기간",
    text: "2025.03.01부터",
  });
  // 재직 중 서명 완료 · 서명 대기는 지금처럼
  assert.deepEqual(listPeriod(item({ status: "SIGNED", startDate: "2026-03-01", endDate: null })), {
    label: "계약 기간",
    text: "2026.03.01부터 · 기간 정함 없음",
  });
  assert.equal(listPeriod(item({ startDate: null })), null);
});

test("목록 종료일 — 기간 줄이 없는 종료만 닫힌 날(processedAt)을 보인다", () => {
  const closed = { status: "ENDED", startDate: "2026-11-01", endDate: null, workEndDate: null } as const;
  assert.equal(listClosedDay(item({ ...closed, processedAt: "2026-10-05T01:00:00Z" })), "2026-10-05T01:00:00Z");
  // 닫힌 날을 모르면(이력 없는 옛 계약) 기간 줄이 시작일을 보이므로 두지 않는다
  assert.equal(listClosedDay(item({ ...closed, processedAt: null })), null);
  // 기간 줄이 있으면 따로 두지 않는다
  assert.equal(listClosedDay(item({ ...closed, workEndDate: "2026-11-30", processedAt: "2026-12-01T01:00:00Z" })), null);
  assert.equal(listClosedDay(item({ status: "REJECTED", endDate: null, processedAt: "2026-10-05T01:00:00Z" })), null);
});

test("묶음: 서명 대기 · 수정 요청은 서명 대기, 서명 완료는 현재, 나머지는 지난 — api 순서 유지", () => {
  const items = [
    item({ contractId: 1 }),
    item({ contractId: 2, status: "SIGNED", startDate: "2026-09-01", endDate: null }),
    item({ contractId: 3, status: "CORRECTION_REQUESTED" }),
    item({ contractId: 4, status: "EXPIRED" }),
    item({ contractId: 5, status: "ENDED" }),
    item({ contractId: 6, status: "REJECTED" }),
  ];
  const now = new Date("2026-09-10T00:00:00Z");
  const { waiting, current, past } = groupContracts(items, now);
  assert.deepEqual(waiting.map((c) => c.contractId), [1, 3]);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.upcoming, e.nextStart, e.appliedEnd]), [[2, false, null, null]]);
  assert.deepEqual(past.map((p) => [p.item.contractId, p.endedOn]), [[4, null], [5, null], [6, null]]);
});

test("묶음: api 가 날인할 수 없다고 한 서명 대기(기한 지남 · 퇴직)는 지난 쪽", () => {
  const now = new Date("2026-10-01T00:00:00Z");
  const items = [
    item({ contractId: 1, signDeadlineAt: "2026-10-20T01:00:00Z" }),
    item({ contractId: 2, awaitingSignature: false, signDeadlineAt: "2026-09-12T01:23:00Z" }),
    item({ contractId: 3, awaitingSignature: false, signDeadlineAt: "2026-10-20T01:00:00Z" }),
  ];
  const { waiting, past } = groupContracts(items, now);
  assert.deepEqual(waiting.map((c) => c.contractId), [1]);
  assert.deepEqual(past.map((p) => p.item.contractId), [2, 3]);
  assert.deepEqual(past.map((p) => phaseOf(p.item, now)), ["EXPIRED", "UNSIGNABLE"]);
});

// 판교점 1206 김알바: 12-08 부터 기간 정함 없음(112)에 이어 12-09 부터 기간 정함 없음(113)에 서명했다
const renewal = [
  item({ contractId: 113, status: "SIGNED", startDate: "2026-12-09", endDate: null, awaitingSignature: false }),
  item({ contractId: 112, status: "SIGNED", startDate: "2026-12-08", endDate: null, awaitingSignature: false }),
  item({ contractId: 111, status: "ENDED", startDate: "2026-12-07", endDate: null, workEndDate: "2026-12-07", awaitingSignature: false }),
];

test("재계약: 시작 전인 다음 계약은 적용 예정(위), 앞 계약은 다음 계약 시작 전날까지 적용 중", () => {
  const now = new Date("2026-12-08T03:00:00Z"); // 한국 12월 8일 정오
  const { current, past } = groupContracts(renewal, now);
  assert.deepEqual(
    current.map((e) => [e.item.contractId, e.upcoming, e.nextStart, e.appliedEnd]),
    [
      [113, true, null, null],
      [112, false, "2026-12-09", "2026-12-08"],
    ],
  );
  assert.deepEqual(past.map((p) => p.item.contractId), [111]);
  assert.deepEqual(currentPeriod(current[1]), { label: "적용 기간", text: "2026.12.08 – 2026.12.08", next: "2026.12.09부터 새 근로계약 적용" });
  // 이어지는 계약이 없으면 목록 기간 줄 그대로
  assert.deepEqual(currentPeriod(current[0]), { label: "계약 기간", text: "2026.12.09부터 · 기간 정함 없음", next: null });
  assert.equal(upcomingStartText("2026-12-09", now), "2026년 12월 9일 (내일)");
  assert.equal(upcomingStartText("2026-12-10", now), "2026년 12월 10일");
});

test("재계약: 다음 계약이 시작되면 앞 계약은 배치가 종료하기 전이라도 지난 쪽 — 한국 날짜 기준", () => {
  // 한국 12월 9일 0시 30분(UTC 12월 8일 15:30) — 배치가 아직 112 를 종료하지 않았다
  const { current, past } = groupContracts(renewal, new Date("2026-12-08T15:30:00Z"));
  assert.deepEqual(current.map((e) => [e.item.contractId, e.upcoming]), [[113, false]]);
  // 배치 전이라 112 는 아직 서명 완료 — 화면이 계약 종료 모양으로 그리게 적용 마지막 날을 함께 준다
  assert.deepEqual(past.map((p) => [p.item.contractId, p.endedOn]), [[112, "2026-12-08"], [111, null]]);
  // 한국 12월 8일 23시 59분까지는 112 가 적용 중
  const before = groupContracts(renewal, new Date("2026-12-08T14:59:00Z"));
  assert.deepEqual(before.current.map((e) => e.item.contractId), [113, 112]);
});

test("현재: 다른 소속(재입사 · 다른 근무지)의 계약은 이어지는 계약으로 보지 않는다", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const items = [
    item({ contractId: 2, staffMemberId: 9, storeId: 11, status: "SIGNED", startDate: "2026-12-09", endDate: null }),
    item({ contractId: 1, staffMemberId: 5, status: "SIGNED", startDate: "2026-12-01", endDate: null }),
  ];
  const { current } = groupContracts(items, now);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.upcoming, e.nextStart]), [
    [2, true, null],
    [1, false, null],
  ]);
});

test("현재: 계약 종료일 · 근무 종료일이 지난 서명 완료는 지난 쪽, 오늘이면 현재", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const items = [
    item({ contractId: 1, status: "SIGNED", startDate: "2026-11-01", endDate: "2026-12-07" }),
    item({ contractId: 2, staffMemberId: 6, status: "SIGNED", startDate: "2026-11-01", endDate: "2026-12-08" }),
    item({ contractId: 3, staffMemberId: 7, status: "SIGNED", startDate: "2026-11-01", endDate: null, workEndDate: "2026-12-05" }),
  ];
  const { current, past } = groupContracts(items, now);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.appliedEnd]), [[2, "2026-12-08"]]);
  assert.deepEqual(past.map((p) => [p.item.contractId, p.endedOn]), [[1, "2026-12-07"], [3, null]]);
});

test("퇴직: 시작 뒤 퇴직은 지난 쪽이되 계약 종료로 덮지 않고, 시작 전 퇴직은 적용된 적 없어 지난 쪽", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const retired = (id: number) => (id === 5 ? "2026-12-05" : null);
  const items = [
    // 다음 계약(12-15) 시작 전에 퇴직 — api 는 근무 종료일을 주지 않는다
    item({ contractId: 2, status: "SIGNED", startDate: "2026-12-15", endDate: null, workEndDate: null }),
    // 시작 뒤 퇴직 — api 가 근무 종료일(퇴직일)을 준다
    item({ contractId: 1, status: "SIGNED", startDate: "2026-11-01", endDate: null, workEndDate: "2026-12-05" }),
  ];
  const { current, past } = groupContracts(items, now, retired);
  assert.deepEqual(current, []);
  assert.deepEqual(past.map((p) => [p.item.contractId, p.endedOn]), [[2, null], [1, null]]);
});

test("퇴직 예정: 퇴직일이 오늘 · 뒤면 현재, 이어지는 계약 줄 대신 계약 기간 그대로", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const items = [
    item({ contractId: 2, status: "SIGNED", startDate: "2026-12-20", endDate: null }),
    item({ contractId: 1, status: "SIGNED", startDate: "2026-11-01", endDate: null }),
  ];
  const { current, past } = groupContracts(items, now, () => "2026-12-10");
  // 12-20 계약은 퇴직(12-10) 뒤라 적용되지 않는다
  assert.deepEqual(past.map((p) => [p.item.contractId, p.endedOn]), [[2, null]]);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.appliedEnd]), [[1, "2026-12-10"]]);
  assert.equal(currentPeriod(current[0])?.next, null);
});

test("퇴직 예정: 퇴직일이 다음 계약 시작 전날이어도 새 근로계약 적용 줄을 붙이지 않는다", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const items = [
    item({ contractId: 2, status: "SIGNED", startDate: "2026-12-11", endDate: null }),
    item({ contractId: 1, status: "SIGNED", startDate: "2026-11-01", endDate: null }),
  ];
  const { current, past } = groupContracts(items, now, () => "2026-12-10");
  assert.deepEqual(past.map((p) => [p.item.contractId, p.endedOn]), [[2, null]]);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.nextStart, e.appliedEnd]), [[1, null, "2026-12-10"]]);
  assert.equal(currentPeriod(current[0])?.next, null);
});

test("현재: 종료일이 다음 계약 시작 전날보다 이르면 다음 계약 줄 없이 계약 기간 그대로", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const items = [
    item({ contractId: 2, status: "SIGNED", startDate: "2026-12-20", endDate: null }),
    item({ contractId: 1, status: "SIGNED", startDate: "2026-12-01", endDate: "2026-12-10" }),
  ];
  const { current } = groupContracts(items, now);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.appliedEnd]), [[2, null], [1, "2026-12-10"]]);
  assert.deepEqual(currentPeriod(current[1]), { label: "계약 기간", text: "2026.12.01 – 2026.12.10", next: null });
});

test("현재: 적용 예정이 둘 이어지면 앞 예정 상자에도 다음 계약 줄", () => {
  const now = new Date("2026-12-08T03:00:00Z");
  const items = [
    item({ contractId: 3, status: "SIGNED", startDate: "2026-12-15", endDate: null }),
    item({ contractId: 2, status: "SIGNED", startDate: "2026-12-09", endDate: null }),
    item({ contractId: 1, status: "SIGNED", startDate: "2026-12-01", endDate: null }),
  ];
  const { current } = groupContracts(items, now);
  assert.deepEqual(current.map((e) => [e.item.contractId, e.upcoming, e.appliedEnd]), [
    [3, true, null],
    [2, true, "2026-12-14"],
    [1, false, "2026-12-08"],
  ]);
  assert.equal(currentPeriod(current[1])?.next, "2026.12.15부터 새 근로계약 적용");
});

test("적용 시작 「(내일)」은 한국 날짜로 — 한국 자정을 넘기면 다음 날이 내일", () => {
  // UTC 12월 8일 15:30 = 한국 12월 9일 0시 30분
  const now = new Date("2026-12-08T15:30:00Z");
  assert.equal(upcomingStartText("2026-12-10", now), "2026년 12월 10일 (내일)");
  assert.equal(upcomingStartText("2026-12-09", now), "2026년 12월 9일");
});

test("배지 색 — 서명 대기 경고, 거절 · 계약 기간 만료 오류, 서명 완료 정상, 계약 종료 중립", () => {
  assert.equal(statusTone("PENDING_SIGNATURE"), "warning");
  assert.equal(statusTone("REJECTED"), "danger");
  assert.equal(statusTone("EXPIRED"), "danger");
  assert.equal(statusTone("SIGNED"), "success");
  assert.equal(statusTone("ENDED"), "waiting");
});

const text = (t: string): ContractBlock => ({ type: "TEXT", text: t });
const article = (blocks: ContractBlock[]): ContractArticle => ({ title: "제3조(소정근로시간)", blocks });

test("조항 첫 TEXT 는 제목 뒤에 잇고, 나머지 블록은 받은 순서대로 아래에 둔다 — api PDF 와 같은 규칙", () => {
  const table: ContractBlock = { type: "TABLE", header: ["요일", "근로"], tableRows: [{ cells: ["월", "5시간"], off: false }] };
  const values: ContractBlock = { type: "VALUES", values: [{ label: "주 소정근로시간", value: "14시간" }] };
  const tail = text("세부 근무일정은 근무스케줄로 정한다.");
  assert.deepEqual(articleLayout(article([text("요일별 근로시간은 아래와 같다."), table, values, tail])), {
    lead: "요일별 근로시간은 아래와 같다.",
    rest: [table, values, tail],
  });
});

test("문장 하나뿐인 조항은 제목 뒤 문장만 — 아래 블록이 없다", () => {
  assert.deepEqual(articleLayout(article([text("2026년 9월 15일부터 기간의 정함이 없는 것으로 한다.")])), {
    lead: "2026년 9월 15일부터 기간의 정함이 없는 것으로 한다.",
    rest: [],
  });
});

test("전자계약인데 조항이 비면 본문이 없는 것 — 서명 · 거절 · 수정 요청을 열지 않는다. 종이 계약은 본문을 그리지 않아 해당 없음", () => {
  assert.equal(bodyMissing({ contractMethod: "ELECTRONIC", articles: [] }), true);
  assert.equal(bodyMissing({ contractMethod: "ELECTRONIC", articles: [article([text("…")])] }), false);
  assert.equal(bodyMissing({ contractMethod: "PAPER", articles: [] }), false);
});

test("첫 블록이 TEXT 가 아니면 제목만 한 줄, 모든 블록을 아래에", () => {
  const values: ContractBlock = { type: "VALUES", values: [] };
  assert.deepEqual(articleLayout(article([values, text("뒤 문장")])), { lead: null, rest: [values, text("뒤 문장")] });
  assert.deepEqual(articleLayout(article([])), { lead: null, rest: [] });
});

test("휴대전화번호는 가운데를 가린다", () => {
  assert.equal(maskPhone("01012345521"), "010-****-5521");
  assert.equal(maskPhone("010-1234-5521"), "010-****-5521");
  assert.equal(maskPhone("0101234552"), "010-****-4552");
  // 휴대전화번호 모양이 아니면 끝 4자리만
  assert.equal(maskPhone("+82 10-1234-5521"), "****-5521");
  assert.equal(maskPhone("02-123-4567"), "****-4567");
  assert.equal(maskPhone("123"), "****");
  assert.equal(maskPhone(null), null);
});

test("종이 계약 파일은 날인본 · 임금계약서만, 날인본 먼저", () => {
  const doc = (contractDocumentId: number, kind: ContractDocument["kind"]): ContractDocument => ({ contractDocumentId, kind, fileName: `${kind}.pdf` });
  const docs = [doc(1, "WAGE_CONTRACT"), doc(2, "SIGNATURE"), doc(3, "PAPER_EMPLOYMENT_CONTRACT"), doc(4, "SENT_ORIGINAL")];
  assert.deepEqual(
    paperDocuments(docs).map((d) => d.contractDocumentId),
    [3, 1],
  );
});

test("번호는 1..2147483647 의 맨 숫자만", () => {
  assert.equal(parseId("12"), 12);
  for (const raw of ["0", "01", "-1", "1.5", "", "2147483648", "../me", undefined, ["1"]]) {
    assert.equal(parseId(raw), null, JSON.stringify(raw));
  }
});

test("상태 한글은 enum 한글 그대로 — 서명 거절은 화면에서 거절(용어집 2026-10-28), 서명 불가는 화면 단계", () => {
  assert.equal(phaseLabel("SIGNED", "서명 완료"), "서명 완료");
  assert.equal(phaseLabel("REJECTED", "서명 거절"), "거절");
  assert.equal(phaseLabel("UNSIGNABLE", "UNSIGNABLE"), "서명 불가");
});

test("직원 본인 화면이라 enum 한글의 「직원」을 뗀다 — 서명 대기 · 수정 요청 (WHALEERP-659)", () => {
  assert.equal(phaseLabel("PENDING_SIGNATURE", "직원 서명 대기"), "서명 대기");
  assert.equal(phaseLabel("CORRECTION_REQUESTED", "직원 수정 요청"), "수정 요청");
  assert.equal(phaseLabel("EXPIRED", "계약 기간 만료"), "계약 기간 만료");
  assert.equal(phaseLabel("ENDED", "계약 종료"), "계약 종료");
  const now = new Date("2026-10-28T00:00:00Z");
  const asked = item({ status: "CORRECTION_REQUESTED", processedAt: "2026-06-25T01:00:00Z" });
  assert.equal(contractSubText(asked, now, phaseLabel("CORRECTION_REQUESTED", "직원 수정 요청")), "수정 요청 2026.06.25");
});

test("처리 완료본은 체결 완료 · 종료된 전자계약의 SIGNED_COPY 만, 여럿이면 나중 것", () => {
  const doc = (contractDocumentId: number, kind: ContractDocument["kind"]): ContractDocument => ({ contractDocumentId, kind, fileName: `${kind}.pdf` });
  const docs = [doc(1, "SIGNATURE"), doc(5, "SIGNED_COPY"), doc(3, "SIGNED_COPY")];
  const electronic = { contractMethod: "ELECTRONIC" as const, documents: docs };
  assert.equal(signedCopyOf({ ...electronic, status: "SIGNED" })?.contractDocumentId, 5);
  assert.equal(signedCopyOf({ ...electronic, status: "ENDED" })?.contractDocumentId, 5);
  for (const status of ["PENDING_SIGNATURE", "CORRECTION_REQUESTED", "REJECTED", "EXPIRED"] as const)
    assert.equal(signedCopyOf({ ...electronic, status }), null, status);
  // 아직 만들어지지 않았거나 종이 계약이면 없음
  assert.equal(signedCopyOf({ ...electronic, status: "SIGNED", documents: [doc(1, "SIGNATURE")] }), null);
  assert.equal(signedCopyOf({ contractMethod: "PAPER", status: "SIGNED", documents: docs }), null);
  // 계약 방식이 비어 있는 옛 계약도 전자계약으로 본다
  assert.equal(signedCopyOf({ contractMethod: null, status: "SIGNED", documents: docs })?.contractDocumentId, 5);
});

test("signBlockOf — 서명 대기인데 서명할 수 없는 까닭: 대조가 다르면 대조, 대조가 맞고 근무지가 운영 중이 아니면 근무지(api #301), 그 밖은 모름", () => {
  const c = { awaitingSignature: true, signable: false, storeNotOperating: false, mismatches: [] as ("name" | "phone")[] };
  assert.equal(signBlockOf({ ...c, storeNotOperating: true }), "STORE");
  // 둘 다면 api 가 대조를 먼저 알린다(409 IDENTITY_MISMATCH) — 대조 안내
  assert.equal(signBlockOf({ ...c, storeNotOperating: true, mismatches: ["name"] }), "IDENTITY");
  assert.equal(signBlockOf({ ...c, mismatches: ["phone"] }), "IDENTITY");
  // 대조도 맞고 근무지도 운영 중인데 서명할 수 없다고 하면 까닭을 모른다 — 대조 안내로 보이지 않게
  assert.equal(signBlockOf(c), "OTHER");
  // storeNotOperating 이 없는 옛 응답(api 배포 전) — 근무지 안내로 가지 않는다
  const old = { ...c, storeNotOperating: undefined as unknown as boolean };
  assert.equal(signBlockOf({ ...old, mismatches: ["name"] }), "IDENTITY");
  assert.equal(signBlockOf(old), "OTHER");
  // 서명할 수 있거나 서명 대기가 아니면 안내 없음
  assert.equal(signBlockOf({ ...c, signable: true }), null);
  assert.equal(signBlockOf({ ...c, awaitingSignature: false, storeNotOperating: true }), null);
});

test("canDecideOf — 서명할 수 있거나 본인 대조만 다르면 버튼 줄, 근무지가 운영 중이 아니거나 까닭을 모르면 두지 않는다(사용자 결정)", () => {
  assert.equal(canDecideOf(true, false, null), true);
  assert.equal(canDecideOf(true, false, "IDENTITY"), true);
  assert.equal(canDecideOf(true, false, "STORE"), false);
  assert.equal(canDecideOf(true, false, "OTHER"), false);
  // 본문이 없거나 서명 대기가 아니면 두지 않는다
  assert.equal(canDecideOf(true, true, null), false);
  assert.equal(canDecideOf(false, false, null), false);
});

test("daysLeftText — 한국 달력으로 남은 날, 당일 · 지난 기한은 「오늘 마감」", () => {
  const now = new Date("2026-11-20T01:00:00Z"); // 한국 11월 20일 10:00
  assert.equal(daysLeftText("2026-11-25T01:23:00Z", now), "5일 남음");
  assert.equal(daysLeftText("2026-11-20T14:00:00Z", now), "오늘 마감"); // 한국 11월 20일 23:00
  assert.equal(daysLeftText("2026-11-18T01:00:00Z", now), "오늘 마감");
  // 한국 날짜 경계 — UTC 로 세면 하루 어긋난다
  assert.equal(daysLeftText("2026-11-20T15:30:00Z", new Date("2026-11-20T14:30:00Z")), "1일 남음");
  assert.equal(daysLeftText("2026-11-21T14:00:00Z", new Date("2026-11-20T15:30:00Z")), "오늘 마감");
});

test("formatTelephone · formatBizNumber — 계약서 PDF 와 같은 하이픈", () => {
  assert.equal(formatTelephone("0310001726"), "031-000-1726");
  assert.equal(formatTelephone("0212345678"), "02-1234-5678");
  assert.equal(formatTelephone("021234567"), "02-123-4567");
  assert.equal(formatTelephone("01012345678"), "010-1234-5678");
  assert.equal(formatTelephone("15881234"), "1588-1234");
  assert.equal(formatTelephone("12"), "12");
  assert.equal(formatTelephone(null), null);
  assert.equal(formatBizNumber("1058763602"), "105-87-63602");
  assert.equal(formatBizNumber("105-87-63602"), "105-87-63602");
  assert.equal(formatBizNumber("123"), "123");
});

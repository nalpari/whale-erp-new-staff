// node --test src/lib/notifications.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PREFERENCE_ITEMS,
  isPreferenceCategory,
  keepNotificationOrigin,
  notificationMore,
  notificationOpenFailure,
  notificationOpenFailurePath,
  notificationOrigin,
  notificationsBackHref,
  parseNotificationId,
  singleParam,
  targetHref,
  timeLabel,
} from "./notifications.ts";

test("갈 곳 경로 — 근무스케줄은 그 달 · 그 날, TO-DO 는 근무 탭 TO-DO, 없으면 null", () => {
  assert.equal(
    targetHref({ type: "WORK_SCHEDULE", staffMemberId: 7, workDate: "2026-11-02" }),
    "/work?tab=schedule&month=2026-11&day=2026-11-02&from=notifications",
  );
  assert.equal(targetHref({ type: "TODO", staffMemberId: 7, todoId: 3 }), "/work?tab=todo&from=notifications");
  // 급여명세서는 명세서 상세로(근무지와 상관없다)
  assert.equal(targetHref({ type: "PAYSLIP", payslipId: 9 }), "/pay/9?from=notifications");
  // 근로계약서는 계약 상세로(WHALEERP-741 — 서명을 마친 계약도 api 가 갈 곳을 준다), 계약 ID 가 없으면 갈 수 없다
  assert.equal(targetHref({ type: "CONTRACT", staffMemberId: 7, contractId: 4 }), "/contracts/4?from=notifications");
  assert.equal(targetHref({ type: "CONTRACT", staffMemberId: 7 }), null);
  assert.equal(targetHref(null), null);
  // 근무스케줄인데 근무일이 없으면 갈 수 없다
  assert.equal(targetHref({ type: "WORK_SCHEDULE", staffMemberId: 7 }), null);
});

test("알림함에서 펼친 분량을 연 화면에 싣고, 뒤로 가기가 같은 분량으로 돌아온다(LST-04, WHALEERP-781)", () => {
  assert.equal(targetHref({ type: "PAYSLIP", payslipId: 9 }, 2), "/pay/9?from=notifications&more=2");
  assert.equal(targetHref({ type: "CONTRACT", staffMemberId: 7, contractId: 4 }, 3), "/contracts/4?from=notifications&more=3");
  assert.equal(targetHref({ type: "TODO", staffMemberId: 7, todoId: 3 }, 2), "/work?tab=todo&from=notifications&more=2");
  // 1이면 싣지 않는다
  assert.equal(targetHref({ type: "PAYSLIP", payslipId: 9 }, 1), "/pay/9?from=notifications");
  // 분량은 1 ~ 10, 숫자가 아니면 1
  assert.equal(notificationMore("4"), 4);
  assert.equal(notificationMore("0"), 1);
  assert.equal(notificationMore("11"), 10);
  assert.equal(notificationMore("2.5"), 1);
  assert.equal(notificationMore(undefined), 1);
  for (const odd of ["", " 3 ", "1e1", "0x3", "-2"]) assert.equal(notificationMore(odd), 1, odd);
  assert.equal(notificationMore(["3"]), 1);
  assert.equal(notificationsBackHref(1), "/notifications");
  assert.equal(notificationsBackHref(4), "/notifications?more=4");
  // 출처 읽기 · 잇기
  assert.equal(notificationOrigin("notifications", "3"), 3);
  assert.equal(notificationOrigin("sites", "3"), null);
  const keep = new URLSearchParams({ store: "10" });
  keepNotificationOrigin(keep, 3);
  assert.equal(String(keep), "store=10&from=notifications&more=3");
  // 클라이언트 주소에서 같은 키가 여럿이면 없는 것 — 서버(배열 → 기본값)와 같게
  assert.equal(notificationOrigin(singleParam(new URLSearchParams("from=notifications&more=3&more=5"), "from"), singleParam(new URLSearchParams("from=notifications&more=3&more=5"), "more")), 1);
  assert.equal(singleParam(new URLSearchParams("more=3"), "more"), "3");
  const none = new URLSearchParams();
  keepNotificationOrigin(none, null);
  assert.equal(String(none), "");
});

test("받은 시각 — 방금 · n분 전 · n시간 전 · 어제 HH:MM · n일 전 (한국 날짜 기준)", () => {
  const now = new Date("2026-10-22T06:00:00.000Z"); // 한국 15:00
  const at = (iso: string) => timeLabel(iso, now);
  assert.equal(at("2026-10-22T05:59:40.000Z"), "방금");
  assert.equal(at("2026-10-22T05:56:00.000Z"), "4분 전");
  assert.equal(at("2026-10-22T05:00:00.000Z"), "1시간 전");
  // 오늘 한국 00:30 — 14시간 반 전이라도 같은 날이면 시간
  assert.equal(at("2026-10-21T15:30:00.000Z"), "14시간 전");
  // 어제 한국 13:00
  assert.equal(at("2026-10-21T04:00:00.000Z"), "어제 13:00");
  assert.equal(at("2026-10-14T04:00:00.000Z"), "8일 전");
});

test("수신 설정 묶음 — 네 가지, 모르는 값은 거른다", () => {
  assert.deepEqual(
    PREFERENCE_ITEMS.map((i) => i.category),
    ["CONTRACT", "SCHEDULE", "TODO", "PAYSLIP"],
  );
  assert.equal(isPreferenceCategory("TODO"), true);
  assert.equal(isPreferenceCategory("ETC"), false);
});

test("앱 푸시 주소의 알림 번호는 1 이상의 정수만 읽는다", () => {
  assert.equal(parseNotificationId("12"), 12);
  for (const raw of ["0", "-1", "012", "1.5", "1e3", "abc", "", " 1", "9999999999999999"]) assert.equal(parseNotificationId(raw), null, raw);
});

test("앱 푸시로 열지 못한 까닭은 아는 값만 안내한다", () => {
  for (const reason of ["unavailable", "notfound", "failed"] as const) {
    const url = new URL(notificationOpenFailurePath(reason), "http://x.invalid");
    assert.equal(url.pathname, "/notifications");
    assert.ok(notificationOpenFailure(url.searchParams.get("open")));
  }
  for (const raw of [undefined, null, "", "toString", ["failed"]]) assert.equal(notificationOpenFailure(raw), null);
});

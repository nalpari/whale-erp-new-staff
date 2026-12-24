// node --test src/lib/push-registration.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppInfo, AppPushToken, BridgeResult } from "./native-bridge.ts";
import { createPushSync, isPushPlatform, isPushTokenShape, requestPushSync, subscribePushSync, type PushRegisterResult } from "./push-registration.ts";

const ok = <T,>(data: T): BridgeResult<T> => ({ ok: true, data });

function setup(token: string | null, platform: AppInfo["platform"] = "ios") {
  const state = { token, result: "registered" as PushRegisterResult, calls: [] as string[][] };
  const sync = createPushSync({
    readToken: async () => ok<AppPushToken>({ status: state.token ? "granted" : "notDetermined", token: state.token }),
    readInfo: async () => ok<AppInfo>({ version: "1.0.0", platform }),
    register: async (...args) => {
      state.calls.push(args);
      return state.result;
    },
  });
  return { state, sync };
}

test("토큰을 등록하고, 같은 토큰은 다시 보내지 않고, 바뀌면 다시 보낸다", async () => {
  const { state, sync } = setup("t1");
  await sync();
  await sync();
  state.token = "t2";
  await sync();
  assert.deepEqual(state.calls, [["t1", "IOS"], ["t2", "IOS"]]);
});

test("새로 만들면(다시 로그인) 같은 토큰도 다시 등록한다", async () => {
  const first = setup("t1", "android");
  const second = setup("t1", "android");
  await first.sync();
  await second.sync();
  assert.deepEqual(second.state.calls, [["t1", "ANDROID"]]);
});

test("권한이 없거나 앱 기능이 없거나 모르는 운영체제면 보내지 않는다", async () => {
  const none = setup(null);
  await none.sync();
  assert.deepEqual(none.state.calls, []);
  const other = setup("t1", "other");
  await other.sync();
  assert.deepEqual(other.state.calls, []);
  const calls: string[] = [];
  await createPushSync({
    readToken: async () => ({ ok: false, error: "unavailable" }),
    register: async (token) => {
      calls.push(token);
      return "registered";
    },
  })();
  assert.deepEqual(calls, []);
});

test("실패하면 다음에 다시 보내고, 거절(409)이면 같은 토큰으로 다시 보내지 않는다", async () => {
  const { state, sync } = setup("t1");
  state.result = "failed";
  await sync();
  state.result = "refused";
  await sync();
  await sync();
  assert.equal(state.calls.length, 2);
});

test("도는 중에 다시 부르면 끝난 뒤 한 번 더 읽는다 — 그사이 허용한 권한을 놓치지 않는다", async () => {
  const tokens = [null, "t1"];
  const calls: string[] = [];
  const sync = createPushSync({
    readToken: async () => ok<AppPushToken>({ status: "granted", token: tokens.shift() ?? null }),
    readInfo: async () => ok<AppInfo>({ version: "1.0.0", platform: "ios" }),
    register: async (token) => {
      calls.push(token);
      return "registered";
    },
  });
  await Promise.all([sync(), sync()]);
  assert.deepEqual(calls, ["t1"]);
});

test("등록이 예외로 끝나도 다음에 다시 돈다", async () => {
  let fail = true;
  let calls = 0;
  const sync = createPushSync({
    readToken: async () => ok<AppPushToken>({ status: "granted", token: "t1" }),
    readInfo: async () => ok<AppInfo>({ version: "1.0.0", platform: "ios" }),
    register: async () => {
      calls++;
      if (fail) throw new Error("x");
      return "registered";
    },
  });
  await assert.rejects(sync());
  fail = false;
  await sync();
  assert.equal(calls, 2);
});

test("토큰 · 운영체제 모양 — api 와 같은 규칙", () => {
  assert.equal(isPushTokenShape("a:B-_1"), true);
  for (const bad of ["", "a b", "한글", "a\u0000", "a".repeat(2049), null, 1]) assert.equal(isPushTokenShape(bad), false);
  assert.equal(isPushPlatform("IOS"), true);
  assert.equal(isPushPlatform("ios"), false);
});

test("허용 직후 알림은 구독 중인 곳에만 간다", () => {
  let count = 0;
  const stop = subscribePushSync(() => count++);
  requestPushSync();
  stop();
  requestPushSync();
  assert.equal(count, 1);
});

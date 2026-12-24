// node --test src/lib/app-version.test.ts
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

// 설치형 앱은 로그인하기 전에 /app-version.json 을 읽는다. proxy 가 이 경로를 맡으면 로그인으로 보내는 리다이렉트가 돌아가고,
// 앱은 그것을 「확인하지 못함」으로 보고 열기 때문에 강제 업데이트가 소리 없이 꺼진다.
test("앱 버전 경로는 proxy(로그인 검사)를 거치지 않는다", () => {
  assert.ok(existsSync(new URL("../app/app-version.json/route.ts", import.meta.url)));
  const source = readFileSync(new URL("../proxy.ts", import.meta.url), "utf8");
  const matcher = source.match(/matcher: \["(.+)"\]/)?.[1];
  assert.ok(matcher);
  const pattern = new RegExp(`^${JSON.parse(`"${matcher}"`)}$`);
  assert.equal(pattern.test("/home"), true);
  assert.equal(pattern.test("/app-version.json"), false);
});

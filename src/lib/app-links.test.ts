import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../public/.well-known/${name}`, import.meta.url), "utf8"));

test("iPhone 확인 파일은 직원 앱에 api 가 보내는 링크 세 개만 연결한다", () => {
  const [detail] = read("apple-app-site-association").applinks.details;
  assert.deepEqual(detail.appIDs, ["ZMT7XYGWKN.kr.co.whaleerp.staff"]);
  assert.deepEqual(
    detail.components.map((component: Record<string, string>) => component["/"]),
    ["/invite", "/password-reset/link", "/affiliations"],
  );
});

test("Android 확인 파일은 직원 앱 서명 키 지문을 포함한다", () => {
  const [{ target }] = read("assetlinks.json");
  assert.equal(target.package_name, "kr.co.whaleerp.staff");
  assert.ok(target.sha256_cert_fingerprints.length > 0);
  for (const fingerprint of target.sha256_cert_fingerprints) assert.match(fingerprint, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});

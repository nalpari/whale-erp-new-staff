import assert from "node:assert/strict";
import { test } from "node:test";
import { isKakaoBrowser, kakaoExternalUrl } from "./kakao-browser.ts";

test("카카오톡 안의 브라우저만 알아본다", () => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
  assert.equal(isKakaoBrowser(`${iphone} KAKAOTALK 25.7.1`), true);
  assert.equal(isKakaoBrowser(`${iphone} KAKAOTALK/25.7.1 (INAPP)`), true);
  assert.equal(isKakaoBrowser(`${iphone} Version/18.7 Safari/604.1`), false);
  assert.equal(isKakaoBrowser(`${iphone} WhaleStaffApp/1.0.0`), false);
  assert.equal(isKakaoBrowser(null), false);
});

test("넘길 주소는 통째로 인코딩한다", () => {
  const url = "https://staff-dev.whaleerp.co.kr/affiliations?id=3&a=b";
  const external = kakaoExternalUrl(url);
  assert.equal(external, "kakaotalk://web/openExternal?url=https%3A%2F%2Fstaff-dev.whaleerp.co.kr%2Faffiliations%3Fid%3D3%26a%3Db");
  assert.equal(new URL(external).searchParams.get("url"), url);
});

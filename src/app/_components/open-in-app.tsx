"use client";

import { useState, useSyncExternalStore } from "react";
import { BottomSheet, Button } from "@/components/common";
import { kakaoExternalUrl } from "@/lib/kakao-browser";

// 「웹에서 계속하기」로 닫았는지. 로그인 화면에서 닫고 로그인하면 이어지는 요청 화면에서 다시 뜨지 않게 이 탭이 닫힐 때까지 기억한다.
const CLOSED_KEY = "open-in-app-closed";
const readClosed = () => {
  try {
    return sessionStorage.getItem(CLOSED_KEY) !== null;
  } catch {
    return false; // 저장소를 막은 브라우저 — 화면마다 한 번씩 뜬다
  }
};
const subscribe = () => () => {};

/**
 * 카카오톡 안의 브라우저로 근무지 추가 링크를 연 직원에게 앱으로 이어 가는 팝업을 띄운다. 앱이 여는 주소는 `/affiliations`
 * 하나(쿼리 없음)다 — 앱의 링크 목록(public/.well-known)에 있는 경로여야 한다. 띄울지는 부른 서버 화면이 User-Agent 로 정한다.
 * 앱이 열리지 않을 수 있어 [앱에서 열기]를 눌러도 팝업은 그대로 있고, 「웹에서 계속하기」로 닫는다.
 */
export function OpenInApp() {
  // 서버와 첫 그림에서는 닫힌 것으로 보고, 브라우저에서 기억을 읽은 뒤 연다.
  const closedBefore = useSyncExternalStore(subscribe, readClosed, () => true);
  const [closed, setClosed] = useState(false);
  const close = () => {
    try {
      sessionStorage.setItem(CLOSED_KEY, "1");
    } catch {}
    setClosed(true);
  };
  return (
    <BottomSheet
      open={!closedBefore && !closed}
      onClose={close}
      title="앱에서 확인하시겠습니까?"
      description="직원 근무 앱을 사용 중이면 앱에서 이어서 확인할 수 있습니다."
      closeLabel="웹에서 계속하기"
    >
      <Button onClick={() => window.location.assign(kakaoExternalUrl(new URL("/affiliations", window.location.origin).href))}>
        앱에서 열기
      </Button>
    </BottomSheet>
  );
}

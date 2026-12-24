"use client";

import { unstable_rethrow } from "next/navigation";
import { startTransition, useEffect } from "react";
import { isInApp } from "@/lib/native-bridge";
import { createPushSync, subscribePushSync } from "@/lib/push-registration";
import { registerPushTokenAction } from "./push-actions";

// 설치형 앱의 푸시 토큰을 api 에 등록한다(WHALEERP-321, 명세 F-WVSHAP). 그리는 것은 없다. 로그인 화면은 다른 틀((auth))이라 로그인하면
// 이 틀이 새로 붙어 다시 등록한다. 화면으로 돌아올 때도 토큰을 다시 읽어, 바뀌었거나(설정에서 알림을 켬 · 토큰 갱신) 지난번에 실패했으면
// 등록한다. 앱 밖(브라우저)에서는 아무것도 하지 않는다.
export function PushRegistrar() {
  useEffect(() => {
    if (!isInApp()) return;
    const sync = createPushSync({ register: registerPushTokenAction });
    const run = () =>
      startTransition(async () => {
        try {
          await sync();
        } catch (thrown) {
          // 접속이 끝났으면(401) 액션의 만료 안내 이동을 따른다. 그 밖(연결 끊김 · 배포 뒤 옛 액션)은 다음 기회에 다시 등록한다
          unstable_rethrow(thrown);
          console.error("[push] 토큰 등록 호출 실패", thrown instanceof Error ? thrown.name : typeof thrown);
        }
      });
    const onVisible = () => {
      if (document.visibilityState === "visible") run();
    };
    run();
    document.addEventListener("visibilitychange", onVisible);
    const unsubscribe = subscribePushSync(run);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe();
    };
  }, []);
  return null;
}

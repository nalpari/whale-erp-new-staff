"use server";

import { failureOf, logFailure } from "@/lib/api";
import { isPushPlatform, isPushTokenShape, type PushPlatform, type PushRegisterResult } from "@/lib/push-registration";
import { authedRequest } from "@/lib/session";

/**
 * 이 접속에 앱 푸시 토큰을 등록한다(WHALEERP-321, api `PUT /me/push-token`). 화면 뒤에서 부르므로 실패해도 화면에는 알리지 않는다.
 * 삭제는 부르지 않는다 — 로그아웃 · 탈퇴 등으로 접속이 끝나면 api 가 함께 삭제한다. 401 이면 다른 요청처럼 만료 안내로 간다.
 */
export async function registerPushTokenAction(token: string, platform: PushPlatform): Promise<PushRegisterResult> {
  // 서버 액션은 누구나 직접 부를 수 있어 값을 다시 거른다.
  if (!isPushTokenShape(token) || !isPushPlatform(platform)) return "refused";
  try {
    await authedRequest("/me/push-token", { method: "PUT", json: { token, platform } });
    return "registered";
  } catch (error) {
    const failure = failureOf(error);
    if (!failure) throw error;
    // 409 — 같은 기기에 나중에 로그인한 접속이 있다. 이 접속으로는 다시 불러도 같다
    if (failure !== "network" && failure.status === 409) return "refused";
    if (failure === "network" || failure.status < 500) logFailure("push-token", failure);
    return "failed";
  }
}

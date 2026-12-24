import { cookies } from "next/headers";
import type { Schemas } from "./api";
import { CURRENT_STAFF_MEMBER_COOKIE, currentStaffMemberCookie } from "./current-store";
import { targetHref } from "./notifications";
import { authedRequest } from "./session";

/**
 * 알림 하나를 연다(#267) — 읽음으로 바꾸고, 그 업무가 속한 소속을 앱 전역 근무지로 맞춘 뒤(WORK-4) 갈 경로를 준다. 열 곳이 없으면
 * 읽음만 바꾸고 null. 남의 알림 · 14일 지난 알림은 api 가 404 로 답해 던진다 — 읽음도 근무지도 바꾸지 않는다.
 * 알림함에서 누를 때(서버 액션)와 앱 푸시를 누를 때(라우트 핸들러)가 함께 쓴다. 쿠키를 굽기 때문에 서버 컴포넌트에서는 부르지 못한다.
 * 급여명세서는 근무지와 상관없어(PAY-8) 소속이 없고, 근로계약서는 상세가 근무지를 쓰지 않아 — 둘 다 근무지를 바꾸지 않고 연다.
 */
export async function openNotification(id: number, more = 1): Promise<string | null> {
  const { target } = await authedRequest<Schemas["MyNotificationItemDto"]>(`/me/notifications/${id}/read`, { method: "POST" });
  const href = targetHref(target, more);
  if (!href || !target) return null;
  // 근로계약서는 근무지를 바꾸지 않는다 — 계약 상세는 지금 근무지를 쓰지 않고, 계약의 직원 레코드는 서명 전 · 퇴직이면 내 소속 목록에 없어
  // 쿠키에 쓰면 지금 근무지가 첫 소속으로 조용히 돌아간다(WHALEERP-741 리뷰)
  if (target.staffMemberId && target.type !== "CONTRACT")
    (await cookies()).set(CURRENT_STAFF_MEMBER_COOKIE, String(target.staffMemberId), currentStaffMemberCookie());
  return href;
}

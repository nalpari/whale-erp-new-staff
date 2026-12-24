import { redirect } from "next/navigation";
import { ApiError, NetworkError, logUnexpected } from "@/lib/api";
import { notificationOpenFailurePath, parseNotificationId } from "@/lib/notifications";
import { openNotification } from "@/lib/open-notification";

// 앱 푸시를 누르면 앱이 여는 주소(WHALEERP-261, S-IMFWJT). api 가 알림 데이터의 path 로 `/notifications/<알림 번호>` 하나만 싣는다.
// 본인 알림인지는 api 가 확인한다(남의 것은 404). 열지 못하면 알림함으로 보내 까닭을 안내한다. 로그인이 풀렸으면 로그인한 뒤 이 주소로
// 돌아온다(proxy).

export async function GET(req: Request, ctx: RouteContext<"/notifications/[notificationId]">) {
  // 로그인 액션이 이 주소로 돌려보내면 Next 가 서버 안에서 먼저 따라와 근무지 쿠키를 잃는다. 화면 이동이 아닌 요청에는 빈 응답을 준다 —
  // 그러면 브라우저가 이 주소를 직접 연다.
  if (!req.headers.get("accept")?.includes("text/html")) return new Response(null, { headers: { "Cache-Control": "no-store" } });
  const id = parseNotificationId((await ctx.params).notificationId);
  if (id === null) redirect("/notifications");
  let href: string | null;
  try {
    href = await openNotification(id);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 404) redirect(notificationOpenFailurePath("notfound"));
      // 5xx 는 request() 가 남겼다
      if (error.status < 500) logUnexpected("notification-push", error);
    } else if (!(error instanceof NetworkError)) throw error;
    redirect(notificationOpenFailurePath("failed"));
  }
  redirect(href ?? notificationOpenFailurePath("unavailable"));
}

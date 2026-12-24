import { ApiError, NetworkError, request, type Schemas } from "@/lib/api";

// 설치형 앱의 강제 업데이트 기준(명세 F-WVSHAP). 앱이 아는 주소는 이 웹 하나라 api 의 값을 그대로 전달한다.
// 앱은 켤 때와 다시 앞으로 올 때 로그인 없이 부른다. 경로에 점이 있어 proxy 의 로그인 검사를 거치지 않는다(app-version.test.ts).
// 앱은 200 이 아니면 막지 않고 연다. 그래서 실패를 200 으로 꾸미지 않고 503 으로 답한다.

/** 앱이 기다리는 시간(5초)보다 짧게 끊는다. */
const TIMEOUT_MS = 3_000;
const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const versions = await request<Schemas["StaffAppVersionsResponseDto"]>("/public-staff-app-versions", { timeoutMs: TIMEOUT_MS });
    return Response.json(versions, { headers });
  } catch (error) {
    if (!(error instanceof ApiError || error instanceof NetworkError)) throw error;
    // 5xx · 연결 실패는 request() 가 이미 남겼다. 404 는 api 가 아직 이 경로를 배포하지 않은 것이다.
    if (error instanceof ApiError && error.status < 500) console.error("[app-version] api 응답", error.status, error.message);
    return new Response(null, { status: 503, headers });
  }
}

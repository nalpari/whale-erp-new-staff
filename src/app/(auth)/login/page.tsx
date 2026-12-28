import type { Metadata } from "next";
import { headers } from "next/headers";
import { OpenInApp } from "@/app/_components/open-in-app";
import { isKakaoBrowser } from "@/lib/kakao-browser";
import { NEXT_PARAM, safeNextPath } from "@/lib/login-return";
import { getSavedLoginEmail } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "로그인 · Whale ERP" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const { expired, reset, unavailable, withdrawn } = params;
  // 돌아갈 곳(WHALEERP-166). 받을 수 없는 값은 여기서 버리고, 액션이 한 번 더 거른다(폼 값은 고쳐 보낼 수 있다).
  const next = params[NEXT_PARAM];
  const nextPath = safeNextPath(typeof next === "string" ? next : undefined);
  // 근무지 추가 알림톡을 카카오톡 안의 브라우저로 열면 로그인 전이라 여기로 온다. 앱에는 이미 로그인돼 있을 수 있어 앱으로 이어 가게 한다.
  const openInApp = nextPath?.split("?")[0] === "/affiliations" && isKakaoBrowser((await headers()).get("user-agent"));
  return (
    <>
      {openInApp && <OpenInApp />}
      <LoginForm
        expired={expired !== undefined}
        reset={reset !== undefined}
        unavailable={unavailable !== undefined}
        withdrawn={withdrawn !== undefined}
        next={nextPath}
        savedEmail={await getSavedLoginEmail()}
      />
    </>
  );
}

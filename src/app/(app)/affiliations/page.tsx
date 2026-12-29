import type { Metadata } from "next";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { Alert, Button, Dock, PageHeader } from "@/components/common";
import { AffiliationRequestList } from "@/app/_components/affiliation-request-list";
import { OpenInApp } from "@/app/_components/open-in-app";
import { isKakaoBrowser } from "@/lib/kakao-browser";
import { getMyAffiliationRequests } from "@/lib/my-profile";
import { acceptAffiliationAction, rejectAffiliationAction } from "./actions";
import { AnswerScreen } from "./answer-screen";
import { BODY, Lead } from "./screen-parts";

export const metadata: Metadata = { title: "근무지 추가 확인 · Whale ERP" };

// 근무지 추가 확인 요청(WHALEERP-144). 로그인 뒤 홈 팝업 · 내 정보 - 내 근무지 · 알림톡 · 메일 링크(STAFF_APP_URL/affiliations,
// 토큰 없음)가 모두 여기로 온다. 로그인하지 않았으면 proxy 가 로그인으로 보냈다가 돌려보낸다.
// 요청이 하나면 바로 확인 화면, 여럿이면 목록에서 고른다(`?id=`). 데모는 하나만 보여 목록은 내 근무지 목록 모양으로 지었다(AffiliationRequestList).
// 알림톡 버튼은 카카오톡 안의 브라우저로 열려 앱으로 넘어가지 않는다. 거기서 열렸을 때만 맨 위에 「앱에서 열기」를 보인다.
export default async function AffiliationsPage({ searchParams }: PageProps<"/affiliations">) {
  const { id } = await searchParams;
  return (
    <>
      {isKakaoBrowser((await headers()).get("user-agent")) && <OpenInApp />}
      <Requests id={id} />
    </>
  );
}

async function Requests({ id }: { id: string | string[] | undefined }) {
  const items = await getMyAffiliationRequests();

  if (items === null)
    return (
      <Shell>
        <Alert tone="warning">
          <p>근무지 추가 요청을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>
        </Alert>
      </Shell>
    );

  const picked = typeof id === "string" ? items.find((item) => String(item.invitationId) === id) : items.length === 1 ? items[0] : undefined;
  if (picked)
    return (
      <AnswerScreen
        key={picked.invitationId}
        request={picked}
        acceptAction={acceptAffiliationAction.bind(null, picked.invitationId)}
        rejectAction={rejectAffiliationAction.bind(null, picked.invitationId)}
        backHref={items.length > 1 ? "/affiliations" : "/home"}
      />
    );

  // 고른 요청이 목록에 없다 — 그사이 답했거나 기한이 지났다.
  if (items.length === 0 || typeof id === "string")
    return (
      <Shell>
        <Lead title={items.length === 0 ? "확인할 요청이 없습니다" : "끝난 요청입니다"}>
          이미 답했거나 확인 기한이 지난 요청은 여기에 보이지 않습니다. 수락한 근무지는 내 정보 - 내 근무지에서 확인할 수 있습니다.
        </Lead>
        {items.length > 0 && <Button href="/affiliations">남은 요청 보기</Button>}
      </Shell>
    );

  return (
    <Shell>
      <Lead title={`확인할 요청 ${items.length}건`}>근무지를 골라 수락하거나 거절해 주세요. 거절해도 기존 근무지와 계정은 유지됩니다.</Lead>
      <AffiliationRequestList items={items} />
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="근무지 추가 확인" backHref="/home" />
      <div className={BODY}>{children}</div>
      <Dock>
        <Button variant="ghost" href="/home">
          홈으로
        </Button>
      </Dock>
    </>
  );
}

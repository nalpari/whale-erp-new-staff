import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { Suspense, cache } from "react";
import { BottomNav, SoftSuspense } from "@/components/common";
import { popupSummary, requestsLoadFailure } from "@/lib/affiliation-requests";
import { ApiError, failureOf, logFailure, logUnexpected } from "@/lib/api";
import { getContracts } from "@/lib/contracts";
import { getCurrentMembership } from "@/lib/current-membership";
import { getEnumOrEmpty, labelOf } from "@/lib/enums";
import { getMyAffiliationRequests, getMyProfile, getStaffTerms } from "@/lib/my-profile";
import { reagreementTermsOf, shownTermsVersionsOf } from "@/lib/staff-terms";
import { hqReconsentOf } from "@/lib/profile";
import { requireSession } from "@/lib/session";
import { signRequestOf } from "@/lib/sign-request";
import { HomePopups } from "./home-popups";
import { MyWorkInfo } from "./my-work-info";
import { ScheduleCards, ScheduleCardsSkeleton } from "./schedule-cards";
import { SignWaitingCards } from "./sign-waiting-cards";
import { TaxDueCards } from "./tax-due-cards";
import { StoreHeader } from "../store-header";
import { TodoCard, TodoCardSkeleton } from "./todo-card";

export const metadata: Metadata = { title: "홈 · Whale ERP" };

// 직원 근무 앱 홈(WHALEERP-311 · 313, 목업 home.html HOME-1 · 2 · 3 · 5). 머리줄(근무지 선택기 · 알림) → 오늘 근무(출퇴근 시작) ·
// 이번 주 근무 → 서명 대기 카드(146) → TO-DO → 나의 근무 정보. 영역마다 따로 받아 하나가 늦거나 실패해도 나머지는 보인다. 로그아웃은 내 정보(/me) 맨 아래(WHALEERP-193).
export default async function HomePage() {
  await requireSession();
  // 머리줄(근무지 · 알림)은 StoreHeader 가 따로 받는다. 여기서는 지금 근무지로 아래 카드를 그린다
  const memberships = await getCurrentMembership();
  const current = memberships?.current;

  return (
    <div className="flex flex-1 flex-col">
      {/* 위 여백 52px(Figma 상태 표시줄 자리)는 실제 폰에서 상태 표시줄과 겹쳐 두 번 비었다 — 20px(2026-11-23 사용자 지정) */}
      {/* 묶음 사이는 근무 · 출퇴근 · 급여 탭과 같은 12(2026-11-24 사용자 지정 — 머리줄 아래 20 · 카드 사이 16 이 넓어 보였다) */}
      <div className="flex flex-col gap-[12px] px-[24px] pt-[20px] pb-[24px] leading-[1.5]">
        {/* 화면 제목은 보이지 않게만 둔다(인사말 줄을 뺐다) */}
        <h1 className="sr-only">홈</h1>
        {/* 머리줄 아래 인사말은 두지 않는다(데모 home) */}
        <div className="flex flex-col">
          {/* 근무 · 출퇴근 탭과 같은 머리줄(store-header) */}
          <StoreHeader />
        </div>
        {/* 오늘 · 이번 주 근무를 먼저(HOME-1). 카드마다 따로 받아 받는 동안 그 자리에 스켈레톤을 보인다.
            받은 카드는 SoftSuspense 로 스켈레톤과 겹쳐 흐려지며 바뀐다(홈으로 돌아올 때 깜빡였다, 2026-11-26) */}
        {current && (
          <SoftSuspense fallback={<ScheduleCardsSkeleton />}>
            <ScheduleCards staffMemberId={current.staffMemberId} />
          </SoftSuspense>
        )}
        {/* 서명을 기다리는 근로계약서(146). 팝업과 같은 계약 목록을 한 번만 받는다. 근무지가 없으면(가입 직후) 「서명할 근로계약서」 묶음.
            서명할 계약이 없는 때가 대부분이라 받는 동안 자리를 잡아 두지 않는다(늦게 오면 아래 카드가 내려간다). */}
        <SoftSuspense>
          <SignWaitingCards contracts={contractsOrNull()} noSite={current === null} />
        </SoftSuspense>
        {/* 종이 계약 소속에 신고 정보가 없으면 입력하라는 카드(WHALEERP-775). 서명 대기 카드처럼 대개 없어 자리를 잡아 두지 않는다. */}
        <SoftSuspense>
          <TaxDueCards contracts={contractsOrNull()} memberships={memberships?.items ?? null} />
        </SoftSuspense>
        {/* 고른 근무지의 TO-DO 만. 소속 목록을 못 받았으면 모든 근무지, 근무지가 없으면 카드를 두지 않는다. */}
        {current !== null && (
          <SoftSuspense fallback={<TodoCardSkeleton />}>
            <TodoCard storeId={current?.store.storeId} staffMemberId={current?.staffMemberId} />
          </SoftSuspense>
        )}
        {/* 나의 근무 정보 바로가기(데모). 급여명세서는 근무지가 없어도 보인다(HOME-5). 받는 동안은 비워 둔다. */}
        <SoftSuspense>
          <MyWorkInfo staffMemberId={current?.staffMemberId} />
        </SoftSuspense>
      </div>
      {/* 로그아웃이 내 정보로 옮겨 가 홈에서도 하단 메뉴로 내 정보에 간다. */}
      <div className="sticky bottom-0 mt-auto">
        <BottomNav current="/home" />
      </div>
      {/* 약관 동의(ACC-23, WHALEERP-774) · 서명 요청(WHALEERP-148) · 소속 추가 요청(WHALEERP-144) · 사업자 제공 다시 동의(ATT-30 v252)는 팝업으로만 알린다. 따로 받아 api 가 느려도 홈을 먼저 보인다. */}
      <Suspense>
        <HomeRequests />
      </Suspense>
    </div>
  );
}

/**
 * 홈 위 팝업 — 약관 동의(ACC-23, WHALEERP-774), 서명 요청(148), 소속 추가 요청(144), 사업자 제공 다시 동의(ATT-30 v252). 여럿이면 한 번에
 * 하나만, 약관 동의 → 서명 요청 → 소속 추가 요청 → 다시 동의(설치형 앱이면 그다음 휴대전화 알림 허용 안내) 순으로 앞의 것을 닫으면 다음이 뜬다(home-popups.tsx, 다시 동의 순서는
 * 2026-10-29 재영). 약관 동의는 닫을 수 없어 동의할 때까지 다른 팝업이 뜨지 않는다(홈에서 받는다 — 홈을 거치지 않는 화면은 막지 않는다, 일감 범위). 근거: 서명 대기 계약은 기한(발송 + 30일)이 지나면 만료되고 서명해야 근무가 시작되는(데모 sign-req 문구)
 * 지금 근무지의 일이고, 소속 추가 요청은 새 근무지를 더할지 묻는 것이며 수락해도 그 뒤 계약 서명이 따로 온다(가입 · 진입 가이드 JOIN-7 의
 * 흐름이 가입 → 서명 요청 팝업). 데모 · 기획 문서에 둘이 함께일 때의 순서는 없다.
 * 조회(계약 목록 · 소속 추가 요청 · 내 정보의 사업자 제공 동의 · 약관 동의 필요와 그때의 약관 셋)를 함께 기다린다 — 계약 목록이 느린 동안 다른 팝업도 기다리지만, 따로
 * 띄우면 뒤 순서의 팝업이 먼저 떴다가 서명 요청이 그 뒤를 잇는 순서가 뒤집힌다. 조회는 api 실패를 null 로 돌려주므로(그 팝업만 없이 홈
 * 그대로) 여기까지 던져 오는 것은 코드 결함 · 만료 안내 redirect 뿐이라 홈 오류로 드러나게 둔다. 다시 동의의 가맹 소속은 홈 머리줄이 받은
 * 소속 목록(getCurrentMembership — 한 요청에 한 번, 못 받으면 null)을 같이 쓴다. 고용 형태 enum 은 계약 목록이 오면 바로(소속 추가 조회와 나란히) 받는다.
 */
async function HomeRequests() {
  const now = new Date();
  const contracts = contractsOrNull();
  const employmentTypes = contracts.then((items) =>
    items && signRequestOf(items, now)?.contract.employmentType ? employmentTypesOrEmpty() : [],
  );
  // 내 정보 — 사업자 제공 다시 동의와 약관 동의 필요(ACC-23, WHALEERP-774)를 함께 본다. 약관이 필요할 때만 약관 셋을 받는다
  const profile = popupLoad("profile-home", getMyProfile);
  // 다시 동의할 약관(reagreementTermsTypeCodes, WHALEERP-818 — 재동의를 켠 버전이 시행됨)이 있을 때도 받는다
  const staffTerms = profile.then((me) =>
    me?.needsTermsAgreement || me?.reagreementTermsTypeCodes?.length ? popupLoad("staff-terms-home", getStaffTerms) : null,
  );
  const [items, affiliationRequests, types, me, terms, membership] = await Promise.all([
    contracts,
    getMyAffiliationRequests(),
    employmentTypes,
    profile,
    staffTerms,
    // 다시 동의의 가맹 소속 — 홈 머리줄이 받은 목록(퇴직 근무지 제외)을 같이 쓴다(cache, 한 요청에 한 번). 못 받았으면 null
    getCurrentMembership(),
  ]);
  const sign = items && signRequestOf(items, now);
  const hqSharing = me?.hqSharingConsent ?? null;
  // 필수 약관을 받지 못했으면(설정 · 잠시 실패) 이번에는 띄우지 않는다 — 다음에 홈을 열 때 다시 묻는다
  const versions = terms && shownTermsVersionsOf(terms);
  // 첫 동의는 셋 다, 다시 동의는 다시 동의할 약관만 보인다(보낼 버전은 어느 쪽이든 시행 중인 셋). 보일 것이 없으면 띄우지 않는다
  const reagreement = me?.needsTermsAgreement === false;
  // 응답에 그 칸이 없으면(api 가 아직 옛 버전 · 롤백) 대상 없음으로 본다 — 홈이 오류 화면이 되지 않게(#112 리뷰)
  const termsItems = terms && (reagreement ? reagreementTermsOf(terms, me.reagreementTermsTypeCodes ?? []) : terms);
  return (
    <HomePopups
      terms={termsItems?.length && versions ? { items: termsItems, versions, reagreement } : null}
      sign={
        sign && {
          key: sign.key,
          href: sign.href,
          rows: [
            { label: "근무지", value: sign.contract.storeName },
            ...(sign.contract.employmentType ? [{ label: "고용 형태", value: labelOf(types, sign.contract.employmentType) }] : []),
            ...(sign.deadline ? [{ label: "서명 기한", value: sign.deadline.until, sub: sign.deadline.left }] : []),
          ],
        }
      }
      affiliation={popupSummary(affiliationRequests ?? [], now)}
      reconsent={hqSharing && hqReconsentOf(hqSharing, membership?.items ?? null)}
    />
  );
}

/**
 * 홈 팝업 · 카드의 곁들임 조회 — api 실패(4xx · 5xx · 연결 실패)는 null 로 받아 그 팝업 · 카드만 없이 홈을 그대로 보인다(401 은 만료 안내로).
 * 다루는 규칙은 소속 추가 요청 목록과 같다(requestsLoadFailure — 예상 밖 4xx 만 남긴다). 내 근로계약 목록 · 내 정보의 사업자 제공 동의가 쓴다.
 */
async function popupLoad<T>(scope: string, load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    const failure = failureOf(error);
    const handling = requestsLoadFailure(failure);
    if (handling === "throw") throw error;
    if (handling === "log" && failure) logFailure(scope, failure);
    return null;
  }
}

/** 한 요청 안에서 팝업과 서명 대기 카드가 계약 목록을 한 번만 받는다. */
const contractsOrNull = cache(() => popupLoad("contracts-home", getContracts));

/** 고용 형태 enum. getEnumOrEmpty 는 5xx · 연결 실패만 빈 목록이고 404 · 응답 모양 결함은 던진다 — 팝업 곁들임이라 남기고 빈 목록(값 그대로). */
async function employmentTypesOrEmpty() {
  try {
    return await getEnumOrEmpty("EmploymentType");
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError) logUnexpected("contracts-home", error);
    else console.error("[contracts-popup] EmploymentType enum 을 받지 못했습니다", error);
    return [];
  }
}

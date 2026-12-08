"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, BottomSheet, Button } from "@/components/common";
import { TermsChecklist } from "@/app/_components/terms-checklist";
import type { StaffTermsItem } from "@/lib/my-profile";
import { NO_TERMS_CHECKED, requiredTermsAgreed, termsVersionKey, type ShownTermsVersions } from "@/lib/staff-terms";
import { logoutAction } from "../me/actions";
import { agreeTermsAction } from "./actions";

// 홈 약관 동의 팝업(운영 정책 ACC-23, WHALEERP-774) — 약관 동의를 받기 전에 가입한 직원(내 정보 needsTermsAgreement)에게 홈 위에 다른
// 팝업보다 먼저 띄운다. 관리자 웹이 플랫폼 등록 BP 의 첫 로그인에 받는 약관 동의 팝업과 같은 방식이다. 닫을 수 없고(뒤 화면 · Esc · 끌어
// 내리기로 닫히지 않음) 필수 둘에 동의해야 내려간다 — 맨 아래 버튼은 로그아웃이다. 열지 말지 · 순서는 home-popups.tsx 가 정한다.
// 다시 동의(reagreement, WHALEERP-818)도 이 팝업이다 — 재동의를 켠 약관 버전이 시행되면 내 정보의 reagreementTermsTypeCodes 에 든 약관만
// `terms` 로 받아 보인다. 거부 버튼은 두지 않는다(거부는 탈퇴로 대신, 1팀 목업 Q5). 마케팅(선택)만 다시 물을 때는 체크하지 않아도
// 「확인」으로 내려가고 동의 안 함으로 남는다. `versions` 는 어느 쪽이든 시행 중인 셋 — api 가 셋을 모두 견준다.
export function TermsAgreementPopup({
  open,
  terms,
  versions,
  reagreement,
}: {
  open: boolean;
  terms: StaffTermsItem[];
  versions: ShownTermsVersions;
  reagreement: boolean;
}) {
  const [checks, setChecks] = useState(NO_TERMS_CHECKED);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  // 그사이 약관이 바뀌어(409 TERMS_CHANGED) 홈이 새 약관을 받으면 체크만 처음으로 — 새 약관을 다시 보고 체크하게 한다. 시트를 새로
  // 그리지 않아 api 사유(「그사이 약관이 바뀌었습니다 …」)는 남는다
  const termsKey = termsVersionKey(terms);
  const [checkedTermsKey, setCheckedTermsKey] = useState(termsKey);
  if (termsKey !== checkedTermsKey) {
    setCheckedTermsKey(termsKey);
    setChecks(NO_TERMS_CHECKED);
  }
  const logout = () => {
    // 동의를 보내는 중에는 로그아웃하지 않는다 — 동의 저장과 로그아웃이 겹쳐 결과를 모르는 채 나가지 않게
    if (pending) return;
    startTransition(async () => {
      try {
        await logoutAction();
      } catch (thrown) {
        // 로그인 화면으로 가는 redirect 는 그대로 던진다
        unstable_rethrow(thrown);
        console.error("[terms-agreement] 로그아웃 액션 호출 실패", thrown);
        setError("서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요");
      }
    });
  };
  const agree = () =>
    startTransition(async () => {
      setError(undefined);
      try {
        // 다시 동의면 보인 약관 유형을 함께 보낸다 — 그사이 대상이 바뀌었으면 api 가 409 로 거절하고 홈을 다시 받는다
        const result = await agreeTermsAction(versions, checks.marketing, reagreement ? terms.map((item) => item.code) : undefined);
        if (!result.ok && result.error) setError(result.error);
      } catch (thrown) {
        unstable_rethrow(thrown);
        console.error("[terms-agreement] 액션 호출 실패", thrown);
        setError("서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요");
      }
    });
  const hasRequired = terms.some((item) => item.required);
  return (
    <BottomSheet
      open={open}
      dismissible={false}
      onClose={logout}
      title={reagreement ? "약관이 바뀌었습니다" : "약관에 동의해 주세요"}
      description={
        !reagreement
          ? "직원 앱을 계속 쓰려면 필수 약관에 동의해야 합니다."
          : hasRequired
            ? "직원 앱을 계속 쓰려면 바뀐 약관에 동의해야 합니다."
            : "마케팅 정보 수신 약관이 바뀌었습니다. 동의하지 않아도 직원 앱을 쓸 수 있습니다."
      }
      closeLabel="로그아웃"
    >
      <TermsChecklist terms={terms} checks={checks} onChange={setChecks} />
      {error && (
        <Alert tone="warning">
          <p>{error}</p>
        </Alert>
      )}
      <Button disabled={pending || !requiredTermsAgreed(checks, terms)} onClick={agree}>
        {!reagreement ? "동의하고 시작하기" : hasRequired ? "동의하고 계속하기" : "확인"}
      </Button>
    </BottomSheet>
  );
}

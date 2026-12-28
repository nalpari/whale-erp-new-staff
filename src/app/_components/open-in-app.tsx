"use client";

import { Button } from "@/components/common";
import { kakaoExternalUrl } from "@/lib/kakao-browser";

/**
 * 카카오톡 안의 브라우저로 근무지 추가 링크를 연 직원에게 앱으로 이어 가는 버튼을 보인다. 앱이 여는 주소는 `/affiliations`
 * 하나(쿼리 없음)다 — 앱의 링크 목록(public/.well-known)에 있는 경로여야 한다. 보일지는 부른 서버 화면이 User-Agent 로 정한다.
 */
export function OpenInApp() {
  return (
    <div className="flex flex-col gap-[10px] border-b border-staff-border bg-white px-[30px] py-[14px]">
      <p className="text-center text-[13px] leading-[1.5] text-staff-text-sub">직원 근무 앱을 사용 중이면 앱에서 확인할 수 있습니다.</p>
      <Button
        variant="outline"
        onClick={() => window.location.assign(kakaoExternalUrl(new URL("/affiliations", window.location.origin).href))}
      >
        앱에서 열기
      </Button>
    </div>
  );
}

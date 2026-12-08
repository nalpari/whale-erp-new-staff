"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { MaskIcon } from "@/components/common";

// 「지난 근로계약서」 묶음 — 처음엔 접어 두고 건수만 보인다. 누르면 펼친다(2026-12-08 사용자 지정). 평소에는 「현재 근로계약서」만 눈에
// 들어오게 하려는 것이다. 펼친 상태는 이 탭(sessionStorage)에 근무지별로 기억해, 지난 계약서를 열어 보고 돌아와도 펼친 채다(LST-04).
// 서버 화면은 늘 접힌 채 그리고, 기억이 있으면 펼친다(useLayoutEffect — 앱 안에서 이동해 오면 그리기 전에 펼치고, 새로 고침 · 직접
// 접속이면 서버 화면이 먼저 보인 뒤 펼친다). 근무지가 바뀌면 그 근무지의 기억을 따른다.
export function PastGroup({ count, memoryKey, children }: { count: number; memoryKey: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const key = `contracts-past-open:${memoryKey}`;

  useLayoutEffect(() => {
    try {
      if (ref.current) ref.current.open = sessionStorage.getItem(key) === "1";
    } catch {
      // 저장소를 쓸 수 없는 브라우저(사생활 보호 모드 등)는 늘 접힌 채로 시작한다
    }
  }, [key]);

  const handleToggle = (open: boolean) => {
    try {
      sessionStorage.setItem(key, open ? "1" : "0");
    } catch {
      // 기억하지 못해도 펼치고 접는 것은 된다
    }
  };

  return (
    <section>
      <details ref={ref} className="group" onToggle={(e) => handleToggle(e.currentTarget.open)}>
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-[8px] rounded-[16px] border border-staff-border bg-staff-bg px-[16px] [&::-webkit-details-marker]:hidden">
          <h2 className="text-[14px] font-semibold text-staff-text-sub">
            지난 근로계약서 <span className="text-staff-primary">{count}건</span>
          </h2>
          {/* 펼침 상태는 summary 가 화면 읽기에 알리므로 글자는 숨긴다 */}
          <span aria-hidden className="flex items-center gap-[4px] text-[13px] text-staff-text-muted">
            <span className="group-open:hidden">펼치기</span>
            <span className="hidden group-open:inline">접기</span>
            {/* chevron-down.svg 는 위를 보게 그려져 있어 닫힘에서 뒤집는다(출퇴근 기록 주 묶음과 같다) */}
            <span className="flex rotate-180 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-0">
              <MaskIcon src="/icons/chevron-down.svg" size={12} />
            </span>
          </span>
        </summary>
        <ul className="mt-[8px] flex flex-col gap-[8px]">{children}</ul>
      </details>
    </section>
  );
}

"use client";

import { useRef, useState, type ReactNode } from "react";
import { Alert, Button, MaskIcon } from "@/components/common";
import { SIGNATURE_TARGET_BYTES, type ContractActionState } from "@/lib/contract-actions";
import { ContractFrame, InfoBox } from "../../_components/parts";
import { SignaturePad, type SignaturePadHandle } from "../../_components/signature-pad";
import { useContractAction } from "../../_components/use-contract-action";

/**
 * 서명란 → 날인 확정(데모 contract 의 sign · sign-drawn · signing). 그리기와 확정을 두 번에 나눈다(CON-2) — 그리기 전에는 「서명 완료」이
 * 꺼져 있고, 그린 뒤에는 「서명란」 제목 오른쪽 「지우기」로 지운다. 보내는 동안 버튼을 모두 잠근다. 계약이 그사이 바뀌었으면(stale) 계약서로 돌아가게 한다.
 * 서명은 PNG 로 만들어 FormData 의 `signature` 로 서버 액션에 넘긴다(action 은 서버 화면이 계약 id · 발송 일시를 bind 한 것).
 * 배치(2026-12-03 사용자 지정 시안): 계약 요약(근무지 · 계약 기간 · 근로자) → 제목 · 안내 → 서명란 상자 → 버튼. 버튼은 서명란 바로 아래에 붙인다 —
 * 화면 맨 아래 버튼 줄(Dock)은 서명란과 멀리 떨어져 보였고 본문 좌우 22 와 시작선도 달랐다.
 */
export function SignForm({
  action,
  header,
  storeName,
  period,
  signerName,
  detailHref,
}: {
  action: (previous: ContractActionState, formData: FormData) => Promise<ContractActionState>;
  header: ReactNode;
  storeName: string;
  period: string;
  signerName: string;
  detailHref: string;
}) {
  const pad = useRef<SignaturePadHandle>(null);
  const [drawn, setDrawn] = useState(false);
  const { pending, state, run } = useContractAction();

  const handleConfirm = () =>
    run(async () => {
      let png: Blob;
      try {
        png = await pad.current!.toPng();
      } catch (error) {
        console.error("[contract-sign] 서명 이미지 만들기 실패", error);
        return { message: "서명 이미지를 만들지 못했습니다. 다시 그려 주세요" };
      }
      // 줄여도 크면 보내지 않는다 — 서버 액션 본문 한도(1MB)에 걸리면 연결 실패처럼 보인다
      if (png.size > SIGNATURE_TARGET_BYTES) return { message: "서명이 너무 큽니다. 다시 그려 주세요" };
      const formData = new FormData();
      formData.set("signature", png, "signature.png");
      return action({}, formData);
    });

  return (
    <ContractFrame header={header} white dockless>
      {/* 어느 계약에 누가 서명하는지 — 서명란보다 먼저 본다. 「근로자」는 계약서 상세의 당사자 이름 「사업주 · 근로자」와 같은 말(전엔 「서명하는 사람」) */}
      <InfoBox
        rows={[
          ["근무지", storeName],
          ["계약 기간", period],
          ["근로자", signerName],
        ]}
      />
      <div className="flex flex-col gap-[6px] pt-[8px]" aria-live="polite">
        <h2 className="text-[22px] font-bold">
          {pending ? (
            "서명을 처리하고 있습니다"
          ) : (
            <>
              <span className="text-staff-primary">근로계약서</span>에 서명해 주세요
            </>
          )}
        </h2>
        <p className="text-[14px] text-staff-text-sub">
          {pending ? (
            <>
              잠시만 기다려 주세요.
              <br />
              처리가 끝날 때까지 화면을 닫지 마세요.
            </>
          ) : (
            // 경고만 하지 않고 서명의 결과를 말한다 — 체결이라 되돌릴 수 없다는 것도 전해진다(전엔 「서명을 완료하면 되돌릴 수 없습니다.」)
            <>
              아래 서명란에 서명한 뒤 「서명 완료」를 눌러 주세요.
              <br />
              서명을 완료하면 근로계약이 체결됩니다.
            </>
          )}
        </p>
      </div>
      {/* 서명란 상자 — 제목 「서명란」 오른쪽에 「지우기」(늘 보이고 쓰기 전 · 보내는 중엔 흐리게). 전엔 아래 버튼 줄의 「다시 그리기」가
          [서명 완료] 바로 밑에 붙어 잘못 누르기 쉬웠고, 하는 일(그린 서명 지우기)과 이름도 달랐다 */}
      <section className="flex flex-col gap-[10px] rounded-[16px] border border-staff-border p-[14px]">
        <div className="flex h-[30px] items-center justify-between">
          <h3 className="text-[15px] font-bold">서명란</h3>
          {!state.stale && (
            // 보이는 모양은 30px 알약, 누르는 칸은 위아래 7px 씩 넓혀 44px(Switch · DownloadPill 과 같은 방식) — 서명란 바로 위라 잘못 누르면 서명이 지워진다
            <button
              type="button"
              aria-label="서명 지우기"
              disabled={!drawn || pending}
              onClick={() => pad.current?.clear()}
              className="relative inline-flex h-[30px] items-center gap-[4px] rounded-full border border-staff-border bg-white pr-[12px] pl-[10px] text-[13px] font-semibold text-staff-text-sub before:absolute before:inset-x-0 before:-inset-y-[7px] before:content-[''] active:bg-staff-bg disabled:opacity-40"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M3 4.5A5 5 0 1 1 2 7.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M1.6 2.2 3 4.6l2.5-.9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              지우기
            </button>
          )}
        </div>
        <SignaturePad ref={pad} drawn={drawn} disabled={pending || state.stale} onDrawnChange={setDrawn} />
      </section>
      {state.message && (
        <Alert tone="danger">
          <p>{state.message}</p>
        </Alert>
      )}
      <div className="flex flex-col gap-[8px] pt-[8px]">
        {state.stale ? (
          <Button href={detailHref} replace>
            계약서 다시 보기
          </Button>
        ) : (
          <>
            <Button disabled={!drawn || pending} onClick={handleConfirm}>
              <MaskIcon src="/icons/check.svg" size={18} />
              서명 완료
            </Button>
            {/* 연결이 끊겨 결과를 모를 때도 이 버튼으로 계약서를 다시 열어 확인한다 — 전엔 같은 곳으로 가는 「계약서 다시 보기」가 하나 더 있었다(리뷰) */}
            {pending ? (
              <Button variant="outline" disabled>
                계약서로 돌아가기
              </Button>
            ) : (
              <Button variant="outline" href={detailHref} transitionTypes={["nav-back"]}>
                계약서로 돌아가기
              </Button>
            )}
          </>
        )}
      </div>
    </ContractFrame>
  );
}

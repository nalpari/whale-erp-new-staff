import type { Metadata } from "next";
import { RedirectType, notFound, redirect } from "next/navigation";
import { Alert, Button, PageHeader } from "@/components/common";
import { isSentAt } from "@/lib/contract-actions";
import { bodyMissing, parseId, periodText } from "@/lib/contract-rules";
import { getContract } from "@/lib/contracts";
import { keepNotificationOrigin, notificationOrigin } from "@/lib/notifications";
import { requireSession } from "@/lib/session";
import { ContractFrame } from "../../_components/parts";
import { signContractAction } from "../actions";
import { SignForm } from "./sign-form";

export const metadata: Metadata = { title: "근로계약서 서명 · Whale ERP" };

// 근로계약서 날인(WHALEERP-147, 데모 contract 의 sign · sign-drawn · signing). 상세의 「서명하기」가 그 화면을 그릴 때 받은 발송 일시를
// `?sentAt=` 으로 싣고 온다 — 날인에 그 값을 그대로 보내, 직원이 본 계약서가 그사이 다시 발송됐으면 api 가 409 CONTRACT_RESENT 로 막는다.
// 지금 날인할 수 없는 계약(서명 대기 · 기한 안 · 재직 · 본인 대조가 아님, 종이 계약)이거나 발송 일시가 없으면 상세로 돌려보낸다.
export default async function SignContractPage({ params, searchParams }: PageProps<"/contracts/[contractId]/sign">) {
  await requireSession();
  const [{ contractId: rawId }, query] = await Promise.all([params, searchParams]);
  const contractId = parseId(rawId);
  const c = contractId === null ? null : await getContract(contractId);
  if (!c) notFound();
  // 소속 근무지에서 왔으면(`?store=`) 상세 · 완료 화면에도 이어 준다 — 뒤로 가기가 그 근무지 상세 · 목록으로 간다
  const storeId = parseId(query.store);
  // 알림에서 연 상세에서 왔으면(?from=notifications) 상세로 돌아가서도 뒤로 가기가 보던 분량의 알림함으로 가게 이어 준다(WHALEERP-781)
  const origin = notificationOrigin(query.from, query.more);
  const keep = new URLSearchParams();
  if (storeId !== null) keep.set("store", String(storeId));
  keepNotificationOrigin(keep, origin);
  const detailHref = `/contracts/${c.contractId}${keep.size > 0 ? `?${keep}` : ""}`;
  const seen = query.sentAt;
  // 본문(조항)을 받지 못한 계약은 상세가 서명 버튼을 열지 않는다 — 앞서 받은 서명 링크로 와도 같다(bodyMissing)
  if (!c.signable || c.contractMethod === "PAPER" || bodyMissing(c) || !isSentAt(seen)) redirect(detailHref, RedirectType.replace);

  const header = <PageHeader title="근로계약서 서명" backHref={detailHref} />;
  if (seen !== c.sentAt)
    return (
      <>
        <ContractFrame header={header} white dockless>
          <Alert tone="warning">
            <p>
              <strong>근로계약서를 다시 받았습니다.</strong>
              <br />
              바뀐 계약서를 확인한 뒤 서명해 주세요.
            </p>
          </Alert>
          {/* 버튼은 내용 바로 아래 — 서명 화면과 같다(리뷰) */}
          <div className="flex flex-col gap-[8px] pt-[8px]">
            <Button href={detailHref} replace>
              계약서 다시 보기
            </Button>
          </div>
        </ContractFrame>
      </>
    );

  return (
    <SignForm
      action={signContractAction.bind(null, c.contractId, storeId, seen, origin)}
      header={header}
      storeName={c.employer.storeName}
      period={periodText(c.startDate, c.endDate)}
      signerName={c.account.name}
      detailHref={detailHref}
    />
  );
}

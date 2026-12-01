// 서명 요청 팝업(WHALEERP-148, 데모 home 의 sign-req) · 홈 서명 대기 카드(146)의 순수 판정 — 띄울 계약 고르기(서버 화면이 부른다).
// 「나중에 하기」 판정은 클라이언트가 쓰는 sign-request-seen.ts, 기억은 sign-request-popup-memory.ts, 화면은 src/app/(app)/home/.
// node --test 가 직접 읽는다.
import { deadlineOf, isDeadlineNear, popupDeadline } from "./contract-rules.ts";
import type { ContractListItem } from "./contracts";

export interface SignRequest {
  contract: ContractListItem;
  /**
   * 그 계약서 상세 — 데모 sign-req 처럼 상세에서 조항을 보고 서명한다(146: 서명 · 거절 버튼이 조항과 한 화면). 본인 대조가 다른 계약도
   * 상세에서 다른 항목과 수정 요청을 본다 — 수정을 요청하면 서명 대기가 아니게 되어(awaitingSignature 거짓) 팝업이 멈춘다.
   * `?store=` 를 붙여 상세의 뒤로 가기가 그 근무지 계약서 목록으로 간다.
   */
  href: string;
  /** 「2026년 10월 11일 10:23까지」와 남은 날 「26일 남음」(당일은 「오늘 마감」, 상세 머리 카드와 같은 규칙 popupDeadline). 기한이 없으면 null. */
  deadline: { until: string; left: string } | null;
  /** 「나중에 하기」로 기억할 값 — 지금 서명을 기다리는 계약 모두의 id@발송 일시(isSignRequestDismissed 가 부분집합으로 본다). */
  key: string;
}

type Sent = ContractListItem & { sentAt: string };
const detailHref = (c: ContractListItem) => `/contracts/${c.contractId}?store=${c.storeId}`;
const isWaiting = (c: ContractListItem): c is Sent => c.awaitingSignature && c.contractMethod !== "PAPER" && c.sentAt !== null;
const deadlineMs = (c: ContractListItem) => (c.signDeadlineAt ? Date.parse(c.signDeadlineAt) : Number.MAX_SAFE_INTEGER);

/** 서명을 기다리는 전자계약을 기한이 급한 순으로(기한 없음은 맨 뒤, 같으면 api 순서) — 팝업은 맨 앞 하나, 홈 카드는 모두. */
const waitingByDeadline = (items: readonly ContractListItem[]): Sent[] =>
  items.filter(isWaiting).sort((a, b) => deadlineMs(a) - deadlineMs(b));

/** 팝업에 올릴 계약 — 서명을 기다리는 전자계약(api awaitingSignature, 종이 계약 제외 CTR-23) 가운데 기한이 가장 급한 것. 없으면 null. */
export function signRequestOf(items: readonly ContractListItem[], now: Date): SignRequest | null {
  const waiting = waitingByDeadline(items);
  const contract = waiting[0];
  if (!contract) return null;
  const d = deadlineOf(contract, now);
  return {
    contract,
    href: detailHref(contract),
    deadline: d && popupDeadline(d),
    key: waiting
      .map((c) => `${c.contractId}@${c.sentAt}`)
      .sort()
      .join(","),
  };
}

export interface SignWaitingCard {
  contractId: number;
  storeName: string;
  /** 그 계약서 상세(팝업과 같은 곳) */
  href: string;
  /** 남은 날(한국 달력). 기한이 없으면 null */
  daysLeft: number | null;
  /**
   * 근무지가 있을 때의 기한 줄 — 「남은 기한 N일」, 오늘 · 내일이면 시각까지 「오늘 14:00 마감」 · 「내일 10:30 마감」(목록과 같은 까닭 —
   * 기한은 발송 시각 + 30일 그 시각이라 날만 보이면 그날 저녁까지 남은 줄 안다). 기한이 없으면 null
   */
  left: string | null;
  /** 남은 날이 7일 이내 — 홈 카드는 기한 글자만 강조한다(146 · CON-4) */
  urgent: boolean;
  /** 「2026년 10월 11일까지」 — 기한이 오늘 · 내일이면 시각까지(목록과 같은 규칙, 기한은 발송 시각 + 30일 그 시각). 기한이 없으면 null */
  until: string | null;
}

/**
 * 홈의 서명 대기 카드(146, 데모 home 의 todo · empty) — 팝업과 같은 계약(서명을 기다리는 전자계약)을 기한이 급한 순으로 모두.
 * 팝업은 「나중에」로 닫을 수 있어, 닫은 뒤에도 이 카드로 서명할 계약서에 간다.
 */
export function signWaitingCards(items: readonly ContractListItem[], now: Date): SignWaitingCard[] {
  return waitingByDeadline(items).map((c) => {
    const d = deadlineOf(c, now);
    const time = d?.dateTime.split(" ").at(-1);
    return {
      contractId: c.contractId,
      storeName: c.storeName,
      href: detailHref(c),
      daysLeft: d?.daysLeft ?? null,
      left: d && (isDeadlineNear(d) ? `${d.daysLeft === 0 ? "오늘" : "내일"} ${time} 마감` : `남은 기한 ${d.daysLeft}일`),
      urgent: d?.urgent ?? false,
      until: d && `${isDeadlineNear(d) ? d.dateTime : d.date}까지`,
    };
  });
}

/** 출퇴근 등록 화면의 계약 미체결 시트에 보일 체결할 계약 — 서명 대기와 직원 수정 요청(146, 데모 check-in 의 nocontract, ATT-08 · CTR-27) */
export interface CheckInSignWaiting {
  /** 확인할 계약서(서명 대기 · 직원 수정 요청) — 하나면 그 상세, 여럿이면 그 근무지 계약서 목록(뒤로 가기도 그 목록) */
  href: string;
  /** 그 근무지에서 체결할 계약 수(서명 대기 + 직원 수정 요청). 계약 목록을 못 받았으면 null(건수 줄 없이 버튼만) */
  count: number | null;
  /** 가장 급한 서명 대기의 기한 줄 — 홈 카드와 같은 글자(「남은 기한 N일」 · 「오늘 14:00 마감」). 수정 요청만 있으면 「수정된 근로계약서를 기다립니다」. 모르면 null */
  left: string | null;
  /** 남은 날이 7일 이내 — 기한 글자만 강조한다(146 · CON-4) */
  urgent: boolean;
}

/** 출근을 막은 계약서 주소 — api 가 지목한 계약이 있으면 그 상세, 없으면 그 근무지 계약서 목록(뒤로 가기도 그 목록) */
export const blockedContractHref = (storeId: number, blockedContractId: number | null) =>
  blockedContractId === null ? `/contracts?store=${storeId}` : `/contracts/${blockedContractId}?store=${storeId}`;

/**
 * 출근이 「체결할 계약 있음」(api 까닭 CONTRACT_PENDING_SIGNATURE)으로 막혔을 때 시트가 보일 것(146). 출퇴근 화면은 앱 전역의 지금 근무지라,
 * 내 계약 목록에서 그 근무지(storeId)의 서명 대기(홈 카드와 같은 규칙 signWaitingCards — 기한이 급한 순)와 전자계약 직원 수정 요청을 본다.
 * 하나면 그 상세, 여럿이면 그 근무지 목록이다 — 경고판의 건수 · 기한이 가리키는 계약과 링크가 같아야 해서, api 가 지목한 막은 계약
 * (blockedContractId — 그 직원 레코드의 서명 대기 · 직원 수정 요청 중 가장 최근)보다
 * 앱에서 서명할 수 있는 카드를 앞세운다(지목한 계약이 종이 계약이면 상세가 「서명할 필요 없음」이라 거기로 보내면 막힌다). 목록을 못
 * 받았거나 카드가 없을 때만 그 계약으로, 그것도 없으면 근무지 목록이다(blockedContractHref). 출근을 누른 뒤에야 api 가 막았을 때는 화면이
 * 그 응답의 계약으로 잇는다. 직원 수정 요청 계약(고친 계약서를 기다림)을 함께 세는 것은 api 가 그 계약으로도 출근을 막기 때문이다
 * (ATT-08 · CTR-27, WHALEERP-777). 서명 대기가 앞, 수정 요청이 뒤다.
 */
export function checkInSignWaitingOf(
  items: readonly ContractListItem[] | null,
  now: Date,
  storeId: number,
  blockedContractId: number | null,
  /** 지금 소속(직원 레코드). 주면 그 레코드의 계약만 센다 — 같은 근무지에 재입사했을 때 옛 레코드에 남은 계약이 섞이지 않게(api 판정도 레코드 단위) */
  staffMemberId?: number,
): CheckInSignWaiting {
  const blocked = blockedContractHref(storeId, blockedContractId);
  if (!items) return { href: blocked, count: null, left: null, urgent: false };
  const here = items.filter((c) => c.storeId === storeId && (staffMemberId === undefined || c.staffMemberId === staffMemberId));
  const cards = signWaitingCards(here, now);
  const corrections = here.filter((c) => c.status === "CORRECTION_REQUESTED" && c.contractMethod !== "PAPER");
  const count = cards.length + corrections.length;
  if (count === 0) return { href: blocked, count: 0, left: null, urgent: false };
  const onlyHref = cards[0]?.href ?? detailHref(corrections[0]!);
  const first = cards[0];
  return {
    href: count === 1 ? onlyHref : `/contracts?store=${storeId}`,
    count,
    left: first ? first.left : "수정된 근로계약서를 기다립니다",
    urgent: first?.urgent ?? false,
  };
}

/**
 * 계약 미체결 시트의 [계약서 보기] 주소 — 경고판과 같은 곳(signWaiting). 출근을 누른 뒤 막히면 액션이 화면을 다시 받아(refresh)
 * signWaiting 이 그때의 값으로 새로 오므로 그것이 가장 새 값이다. signWaiting 이 없을 때만(화면을 다시 받기 전 · 다시 받은 출퇴근 정보에
 * 막힘이 안 보임) 출근 등록 응답이 지목한 계약(pressBlockedId), 그것도 없으면 그 근무지 계약서 목록이다.
 */
export const nocontractHref = (signWaiting: Pick<CheckInSignWaiting, "href"> | null, storeId: number, pressBlockedId: number | null) =>
  signWaiting?.href ?? blockedContractHref(storeId, pressBlockedId);

import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, BottomNav, MaskIcon, PageHeader, SubLine } from "@/components/common";
import {
  contractSubText,
  currentPeriod,
  deadlineOf,
  groupContracts,
  listClosedDay,
  listPeriod,
  parseId,
  phaseLabel,
  phaseOf,
  statusTone,
  upcomingStartText,
  type CurrentContract,
  type PastContract,
} from "@/lib/contract-rules";
import { getContracts, type ContractListItem } from "@/lib/contracts";
import { getEnumOrEmpty, labelOf, type EnumValue } from "@/lib/enums";
import { getMyMemberships } from "@/lib/my-profile";
import { kstDateLabel } from "@/lib/profile";
import { requireSession } from "@/lib/session";
import { WorkplaceBox } from "@/app/_components/workplace-box";
import { ContractFrame } from "./_components/parts";
import { PastGroup } from "./_components/past-group";

export const metadata: Metadata = { title: "근로계약 · Whale ERP" };

// 근로계약서 목록(WHALEERP-146). 기준: 데모 docs/demo/src/pages/contract 의 목록 · 빈 상태(Figma 없음, DESIGN.md 기준 초안).
// 앱 전역에서 고른 근무지와 관계없이 받은 계약서 모두를 보인다. 내 정보 > 내 근무지의 「근로계약서」로 오면 주소의 ?store= 로
// 그 근무지 계약서만 보인다(ME-7 · TAX-8). api 에 점포로 거르는 칸이 없어 여기서 storeId 로 거른다.
// 정돈 시안 ⑮(2026-11-20 사용자 지정): 흰 바탕, 근무지에서 왔으면 맨 위 근무지 상자. 묶음은 오늘 기준 셋(2026-12-08 사용자 지정) —
// 「서명 대기 근로계약서」(있을 때만, 연회색 상자) · 「현재 근로계약서」(적용 중은 남보라 테두리, 시작 전은 「적용 예정」 연회색 상자) ·
// 「지난 근로계약서」(처음엔 접힘, 흰 상자). 재계약으로 이어지는 앞 계약은 「적용 기간」 – 다음 계약 시작 전날과 「…부터 새 근로계약 적용」.
// 상자마다 제목 · 배지(묶음마다 다르다 — ContractRow) · 꺾쇠, 아래 이름 · 값 줄(계약 기간 · 서명 기한 · 서명일),
// 남은 날은 둥근 꺾은선(7일 이내면 강조색, CON-4). 서명은 상세에서 내용을 보고 한다 — 목록에 서명 버튼을 두지 않는다.
// 데모 빈 상태의 「관리자에게 문의하기」 버튼은 문의 api 가 없어 두지 않고 문의 방법만 적는다.
export default async function ContractsPage({ searchParams }: PageProps<"/contracts">) {
  await requireSession();
  const storeId = parseId((await searchParams).store);
  // 퇴직은 서명 완료 계약을 닫지 않아 소속의 퇴직일로 현재 · 지난을 가른다. 받지 못하면(5xx · 연결 실패) 근무 종료일까지만 본다
  const [all, statuses, memberships] = await Promise.all([getContracts(), getEnumOrEmpty("ContractStatus"), getMyMemberships(true)]);
  const retiredDates = new Map((memberships?.items ?? []).map((m) => [m.staffMemberId, m.retiredDate]));
  const items = storeId === null ? all : all.filter((c) => c.storeId === storeId);
  const now = new Date();
  const { waiting, current, past } = groupContracts(items, now, (staffMemberId) => retiredDates.get(staffMemberId) ?? null);
  // 내 근무지에서 왔으면 그리로 돌아간다. 데모 목록의 뒤로 가기는 홈이다.
  // 근무지별 목록에서 돌아가면 내 근무지 「전체」로 — 기본 「근무 중」이면 퇴직한 근무지가 안 보인다(2026-11-25 리뷰)
  const backHref = storeId === null ? "/home" : "/me/memberships?status=all";
  const query = storeId === null ? "" : `?store=${storeId}`;
  const row = (c: ContractListItem, kind: "waiting" | "past") => (
    <ContractRow key={c.contractId} c={c} kind={kind} now={now} query={query} inStore={storeId !== null} statuses={statuses} />
  );
  // 서명 완료인데 적용이 끝났고 하루 배치가 아직 종료하지 않은 계약은 배치 뒤 모양(계약 종료 · 근무 기간 시작일 – 끝난 날)으로 그린다 —
  // 같은 계약이 하루 사이 「서명 완료 · 기간 정함 없음」에서 「계약 종료」로 바뀌어 보이지 않게
  const pastRow = ({ item, endedOn }: PastContract<ContractListItem>) =>
    row(endedOn === null ? item : { ...item, status: "ENDED", workEndDate: endedOn }, "past");
  const currentRow = (entry: CurrentContract<ContractListItem>) => (
    <ContractRow
      key={entry.item.contractId}
      c={entry.item}
      kind={entry.upcoming ? "upcoming" : "current"}
      current={entry}
      now={now}
      query={query}
      inStore={storeId !== null}
      statuses={statuses}
    />
  );

  return (
    <div className="flex flex-1 flex-col bg-white">
    <ContractFrame header={<PageHeader title="근로계약서" backHref={backHref} />}>
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-[8px] pb-[52px] text-center">
          <span className="flex text-staff-placeholder">
            <MaskIcon src="/icons/doc-line.svg" size={30} />
          </span>
          {/* 받기 전은 정상인 상태라 문의 안내를 두지 않는다(2026-12-08 사용자 지정) */}
          <h2 className="pt-[6px] text-[18px] font-bold">근로계약서가 없습니다</h2>
          <p className="text-[14px] text-staff-text-muted">근무지에서 근로계약서를 보내면 이 화면에서 확인할 수 있습니다.</p>
        </div>
      ) : (
        <>
          {/* 근무지 줄 아래 구분선 — 선 위아래 16 으로 근무지와 목록을 가른다(2026-11-20 사용자 지정) */}
          {storeId !== null && (
            <div className="mb-[4px] border-b border-staff-border-light pb-[16px]">
              <WorkplaceBox name={items[0].storeName} />
            </div>
          )}
          {waiting.length > 0 && <Group title="서명 대기 근로계약서" count={waiting.length}>{waiting.map((c) => row(c, "waiting"))}</Group>}
          {current.length > 0 && <Group title="현재 근로계약서" count={current.length}>{current.map(currentRow)}</Group>}
          {past.length > 0 && (
            <PastGroup count={past.length} memoryKey={storeId === null ? "all" : String(storeId)}>
              {past.map(pastRow)}
            </PastGroup>
          )}
        </>
      )}
    </ContractFrame>
    {/* 목록 · 보기 화면은 하단 메뉴를 둔다(입력 화면은 두지 않는다 — 탭을 눌러 쓰던 내용을 잃지 않게, 2026-11-23 사용자 지정) */}
    <div className="sticky bottom-0 mt-auto">
      <BottomNav current={storeId === null ? "/home" : "/me"} />
    </div>
    </div>
  );
}

/** 묶음 — 이름(14 semibold 보조) 뒤 남보라 건수, 아래 상자들(사이 8). */
function Group({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[8px]">
      <h2 className="px-[4px] text-[14px] font-semibold text-staff-text-sub">
        {title} <span className="text-staff-primary">{count}건</span>
      </h2>
      <ul className="flex flex-col gap-[8px]">{children}</ul>
    </section>
  );
}

/** 이름 · 값 한 줄 — 이름 76px 흐림, 값 14px. */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="flex gap-[12px] text-[14px]">
      <span className="w-[76px] shrink-0 whitespace-nowrap text-staff-text-muted">{label}</span>
      <span className="min-w-0 flex-1 break-keep">{children}</span>
    </span>
  );
}

/** 상자 종류 — 서명 대기 · 현재(적용 중) · 적용 예정 · 지난. */
type RowKind = "waiting" | "current" | "upcoming" | "past";

const ROW_STYLE: Record<RowKind, string> = {
  waiting: "border border-staff-border bg-staff-bg py-[16px] pr-[16px] pl-[18px]",
  // 지금 적용 중인 계약 한 장 — 2px 남보라 테두리로 눈에 띄게, 안쪽은 1px 줄여 다른 상자와 글자 시작선을 맞춘다
  current: "border-2 border-staff-primary bg-white py-[15px] pr-[15px] pl-[17px]",
  upcoming: "border border-staff-border bg-staff-bg py-[16px] pr-[16px] pl-[18px]",
  past: "border border-staff-border bg-white py-[16px] pr-[16px] pl-[18px]",
};

function ContractRow({
  c,
  kind,
  current,
  now,
  query,
  inStore,
  statuses,
}: {
  c: ContractListItem;
  kind: RowKind;
  /** 현재 근로계약서 묶음의 상자면 적용 기간 · 다음 계약 시작일 */
  current?: CurrentContract<ContractListItem>;
  now: Date;
  query: string;
  /** 내 근무지에서 들어와 근무지가 맨 위에 보이면 제목에 근무지명을 되풀이하지 않는다 */
  inStore: boolean;
  statuses: EnumValue[];
}) {
  // 날인할 수 없는 서명 대기는 만료 · 서명 불가로 보인다(상세와 같다). 강조는 api 가 날인할 수 있다고 할 때만(deadlineOf).
  const phase = phaseOf(c, now);
  const status = phaseLabel(phase, labelOf(statuses, phase));
  const deadline = deadlineOf(c, now);
  // 상자 제목은 내 근무지에서 들어오면 상세와 같은 「근로계약서」, 전체 목록이면 근무지명(전엔 「파트타이머 근로계약서」).
  // 줄은 계약 기간 줄과 상태 날짜 줄(서명 기한 / 서명일 · 등록일 / 수정 요청일 · 거절일), 날짜로 말할 수 없는 단계는 안내 한 줄 —
  // 고용 형태 · 받은 날은 상세 요약에서 본다(2026-11-25 사용자 지정)
  const title = inStore ? "근로계약서" : c.storeName;
  // 서명 기한 · 서명일로 말할 수 없는 단계(거절 · 만료 · 서명 불가 · 수정 요청)는 목록 한 줄 안내를 그대로 둔다
  // 수정 요청 · 거절은 그날을 이름 · 값 줄로(다른 줄과 시작선이 맞게, 2026-11-20 사용자 지정)
  // 그날(processedAt)이 없으면 날짜 줄 대신 예전 한 줄 안내를 둔다 — 상자에 아무 안내도 남지 않는 일이 없게
  const dayRow = c.processedAt ? (phase === "CORRECTION_REQUESTED" ? "수정 요청일" : phase === "REJECTED" ? "거절일" : null) : null;
  const note = !deadline && !dayRow && phase !== "SIGNED" && phase !== "ENDED" ? contractSubText(c, now, status) : null;
  // 근무가 끝난 계약은 「근무 기간」 근무 종료일까지, 종료된 계약에는 「기간 정함 없음」을 보이지 않는다(WHALEERP-798). 기간 줄이
  // 없는 종료는 닫힌 날을 「종료일」로
  // 현재 근로계약서는 다음 계약이 이어지면 「적용 기간」과 「…부터 새 근로계약 적용」
  const applied = current ? currentPeriod(current) : null;
  const period = current ? applied : listPeriod(c);
  const closedDay = listClosedDay(c);
  return (
    <li>
      <Link
        href={`/contracts/${c.contractId}${query}`}
        transitionTypes={["nav-forward"]}
        className={`flex w-full flex-col gap-[10px] rounded-[16px] text-left transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:bg-staff-primary-inactive ${ROW_STYLE[kind]}`}
      >
        <span className="flex items-center gap-[8px]">
          <span aria-hidden className="flex text-staff-text-sub">
            <MaskIcon src="/icons/doc-line.svg" size={18} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[15px] font-bold">{title}</span>
          {/* 묶음 이름이 곧 상태라 서명 대기 묶음은 수정 요청만, 현재 묶음은 적용 중 · 적용 예정으로 배지를 단다 */}
          {kind === "current" ? (
            <Badge tone="success">적용 중</Badge>
          ) : kind === "upcoming" ? (
            <Badge tone="progress">적용 예정</Badge>
          ) : (
            (kind === "past" || phase === "CORRECTION_REQUESTED") && <Badge tone={statusTone(phase)}>{status}</Badge>
          )}
          <span className="flex text-staff-placeholder">
            <MaskIcon src="/icons/chevron-right-small.svg" size={12} />
          </span>
        </span>
        <span className="flex flex-col gap-[6px]">
          {/* 다음 계약 줄은 서명 기한 · 남은 날처럼 기간 줄에 2px 로 붙인다 */}
          {period && (
            <span className="flex flex-col gap-[2px]">
              <Row label={period.label}>{period.text}</Row>
              {applied?.next && (
                <span className="pl-[88px]">
                  <SubLine>
                    {/* 앞으로 올 일이라 남보라(지금)가 아니라 꺾은선 기본 글자색 */}
                    {applied.next}
                  </SubLine>
                </span>
              )}
            </span>
          )}
          {kind === "upcoming" && c.startDate && <Row label="적용 시작">{upcomingStartText(c.startDate, now)}</Row>}
          {closedDay && <Row label="종료일">{kstDateLabel(closedDay)}</Row>}
          {deadline && (
            <span className="flex flex-col gap-[2px]">
              <Row label="서명 기한">{deadline.dateTime}</Row>
              <span className="pl-[88px]">
                <SubLine>
                  {/* 기한 7일 이내: 상태 칩 지각 · 긴급 글자색(#956013, CON-4) */}
                  <span className={deadline.urgent ? "font-semibold text-[#956013]" : undefined}>
                    {deadline.daysLeft === 0 ? "오늘 마감" : `${deadline.daysLeft}일 남음`}
                  </span>
                </SubLine>
              </span>
            </span>
          )}
          {phase === "SIGNED" && c.processedAt && <Row label={c.contractMethod === "PAPER" ? "등록일" : "서명일"}>{kstDateLabel(c.processedAt)}</Row>}
          {dayRow && c.processedAt && <Row label={dayRow}>{kstDateLabel(c.processedAt)}</Row>}
          {note && <span className="text-[13px] text-staff-text-muted">{note}</span>}
        </span>
      </Link>
    </li>
  );
}

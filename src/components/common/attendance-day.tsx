import Image from "next/image";
import type { ComponentProps } from "react";
import { MaskIcon } from "./icon";
import { StatusChip, type StatusChipTone } from "./status-chip";
import { WorkTimeBar } from "./work-time-bar";

// Figma 05.출퇴근 현황 하루 카드(node 12:1355). radius 18 · 사방 20(아래 32 는 위아래가 달라 보였다, 2026-11-24 사용자 지정) · 사이 3.
//   done — 흰 바탕 · 기본 글자
//   today — 연한 남보라(#EEF2FF · #DCE4FF 테두리) · 글자 남보라
//   upcoming — #F9FBFD 바탕 · 보조 글자 · 상태 칩 없음
// 윗줄: 요일·날짜 13px bold, 점포 12px, 수정된 기록이면 연필(edited), 상태 칩. 아래에 근무 막대와 한 줄 요약.
// 눌러 시트가 열리는 카드는 요약 줄 오른쪽 끝에 「수정 내역 ›」처럼 열 것을 적는다(more) — 연필만으로는 눌러 볼 수 있는 줄 몰랐다(2026-12-16 통합테스트).
const CARD = {
  done: "border-staff-border-light bg-white text-staff-text",
  today: "border-[#dce4ff] bg-[#eef2ff] text-staff-primary",
  upcoming: "border-staff-border-light bg-[#f9fbfd] text-staff-text-sub",
};

export type AttendanceDayStatus = { label: string; tone: StatusChipTone };

export function AttendanceDayCard({
  state,
  day,
  store,
  status,
  edited = false,
  summary,
  more,
  ...bar
}: {
  state: keyof typeof CARD;
  day: string;
  /** 근무지 — 출퇴근 현황은 머리줄에 근무지가 있어 비운다 */
  store?: string;
  status?: AttendanceDayStatus;
  edited?: boolean;
  summary: string;
  /** 누르면 열리는 것 — 요약 줄 오른쪽 끝 12px 글자 + 꺾쇠 */
  more?: string;
} & ComponentProps<typeof WorkTimeBar>) {
  const sub = state === "done" ? "text-staff-text-sub" : "";
  return (
    <article className={`flex flex-col gap-[3px] rounded-[18px] border px-[20px] py-[20px] leading-[1.5] ${CARD[state]}`}>
      <div className="flex items-center gap-[8px] pb-[5px]">
        <h3 className="min-w-0 flex-1 text-[13px] font-bold">{day}</h3>
        {store && <span className={`truncate text-[12px] ${sub}`}>{store}</span>}
        {edited && <Image src="/icons/pencil.svg" alt="수정된 기록" width={11.719} height={13.719} />}
        {status && <StatusChip tone={status.tone}>{status.label}</StatusChip>}
      </div>
      <WorkTimeBar {...bar} />
      <div className="flex items-end gap-[8px] pt-[2px]">
        <p className={`min-w-0 flex-1 text-[12px] whitespace-pre-line ${sub}`}>{summary}</p>
        {more && <MoreHint label={more} />}
      </div>
    </article>
  );
}

/** 카드를 누르면 무엇이 열리는지 — 「수정 내역 ›」. 확인 필요 카드도 같이 쓴다 */
export function MoreHint({ label }: { label: string }) {
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center gap-[2px] text-[12px] font-medium text-staff-text-sub">
      {label}
      <MaskIcon src="/icons/chevron-right-small.svg" size={11} />
    </span>
  );
}

// 근무스케줄 · 기록이 없는 날 한 줄(「예정 없음」, node 12:1353): #F9FBFD 바탕 · radius 12 · 13px 보조 글자 가운데.
export function DayOffRow({ label }: { label: string }) {
  return (
    <p className="rounded-[12px] border border-staff-border-light bg-[#f9fbfd] px-[9px] pt-[11px] pb-[10px] text-center text-[13px] leading-[1.5] text-staff-text-sub">
      {label}
    </p>
  );
}

import { formatWon } from "@/lib/payslip-rules";
import type { CalculationRow, WorkBreakdownRow } from "@/lib/work-breakdown";

// 급여명세서 본문 — 관리자 웹 [급여명세서 미리보기](whale-erp-front payslip-review.tsx PayslipPreview)와 같은 표 · 색 · 글자다. 사장님이 미리보기로 본
// 명세서와 직원이 받는 명세서가 같아야 해서 관리자 쪽 값을 그대로 적었다(2026-12-11 통합테스트 사용자 지정). 관리자 쪽을 고치면 여기도 같이 고친다.
// 휴대폰 폭보다 넓은 표는 표 상자 안에서만 옆으로 민다 — 칸을 줄이면 미리보기와 달라진다.
// 색: 연회청 #8f9eaf(바깥 테두리) · 진한 선 #c9d1de · 표 머리 바탕 #f8f9fb · 표 선 #e9edf5 · 머리 #f0f1f3 · 먹색 #3c4046 · 라벨 회색 #888888 · 짙은 줄 #282f37

export type SheetLine = { key: number; name: string; amount: number };

const won = (n: number) => `${formatWon(n)} 원`;

// 합계 줄 글자 굵기 — 한 달 합계의 항목 줄(기본급 · 연장근로수당 · 주휴수당)은 500, 급여 소계 · 주간 소계는 600
const weightOf = (r: WorkBreakdownRow) => (r.key.startsWith("month/") ? "font-medium" : "font-semibold");
// 합치는 줄(주간 소계 · 주간 소계(주휴 포함) · 급여 소계)은 시급을 비운다
const wageShown = (r: WorkBreakdownRow) => !(r.key === "total" || r.key.endsWith("/subtotal") || r.key.endsWith("/total"));
const TOTAL_SIDES = "[&>td:first-child]:border-l [&>td:first-child]:border-l-[#c9d1de] [&>td:last-child]:border-r [&>td:last-child]:border-r-[#c9d1de]";
function rowClass(r: WorkBreakdownRow): string {
  if (r.kind !== "summary") return "bg-white";
  if (r.key === "month/work") return `bg-[#f8f9fb] [&>td]:border-t [&>td]:border-t-[#c9d1de] ${TOTAL_SIDES}`;
  if (r.key === "total") return `bg-[#e9edf5] [&>td]:border-y [&>td]:border-y-[#c9d1de] ${TOTAL_SIDES}`;
  if (r.key.startsWith("month/")) return `bg-[#f8f9fb] ${TOTAL_SIDES}`;
  if (r.key.endsWith("/total")) return "bg-[#f0f1f3]";
  return "bg-[#f8f9fb]";
}

const DIVIDER = "border-l border-[#e9edf5]";
const RIGHT = `pr-[18px] pl-[10px] text-right tabular-nums whitespace-nowrap ${DIVIDER}`;

function WorkTable({ rows }: { rows: WorkBreakdownRow[] }) {
  return (
    <div tabIndex={0} role="region" aria-label="일자별 근무 내역 — 옆으로 밀어 보기" className="overflow-x-auto rounded-[4px] border border-[#8f9eaf]">
      <table className="w-full min-w-[620px] border-collapse text-[14px] text-[#3c4046]">
        <colgroup>
          <col className="w-[110px]" />
          <col className="w-[60px]" />
          <col className="w-[140px]" />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr className="h-[36px] bg-[#f0f1f3] font-semibold">
            {["날짜", "요일", "비고", "근무시간", "시급", "금액"].map((h, i) => (
              <th key={h} scope="col" className={`px-[10px] text-center ${i > 0 ? DIVIDER : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            // 한 달 합계 묶음은 날짜 · 요일 · 비고 세 칸, 주 소계 줄은 두 칸(비고에 까닭이 있다)을 합쳐 이름을 가운데
            const span = r.kind !== "summary" ? 1 : r.key === "total" || r.key.startsWith("month/") ? 3 : 2;
            return (
              <tr key={r.key} className={`h-[36px] border-b border-[#e9edf5] ${rowClass(r)}`}>
                <td colSpan={span > 1 ? span : undefined} className="px-[10px] text-center whitespace-nowrap">
                  {r.kind === "summary" ? <span className={weightOf(r)}>{r.label}</span> : r.date}
                </td>
                {span === 1 && <td className={`px-[10px] text-center ${DIVIDER}`}>{r.weekday}</td>}
                {span <= 2 && (
                  <td className={`px-[10px] text-left whitespace-nowrap ${DIVIDER}`}>
                    {r.note && <span className="text-[13px] text-[#888888]">{r.note}</span>}
                  </td>
                )}
                <td className={RIGHT}>{r.kind === "summary" && r.hours ? <span className={weightOf(r)}>{r.hours}</span> : r.hours}</td>
                <td className={RIGHT}>{wageShown(r) ? r.kind === "summary" && r.wage ? <span className={weightOf(r)}>{r.wage}</span> : r.wage : ""}</td>
                <td className={RIGHT}>{r.kind === "summary" && r.amount ? <span className={weightOf(r)}>{r.amount}</span> : r.amount}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PayTable({ earnings, deductions, totals }: { earnings: SheetLine[]; deductions: SheetLine[]; totals: { gross: number; deduction: number; net: number } }) {
  // 휴대폰 폭이라 미리보기처럼 지급 · 공제를 양옆에 두지 않고 위아래로 쌓는다 — 지급 항목 → 지급액계 → 공제 항목 → 공제액계 → 실지급액(2026-12-11 통합테스트 사용자 지정).
  // 색 · 글자 · 줄 높이는 미리보기 그대로: 머리 34px #f0f1f3 · 합계 34px #f8f9fb(머리와 합계가 같은 색이라 갈리지 않았다), 항목 줄 26px(줄 사이 가로선 없음), 실지급액 46px 짙은 줄
  const group = (head: string, lines: SheetLine[], sumName: string, sum: number) => (
    <>
      <tr className="h-[34px] border-b border-[#c9d1de] bg-[#f0f1f3] font-semibold">
        <th scope="colgroup" colSpan={2} className="px-[10px] text-center">
          {head}
        </th>
      </tr>
      {lines.length === 0 ? (
        <tr className="h-[26px]">
          <td colSpan={2} className="px-[10px] text-center text-[#888888]">
            -
          </td>
        </tr>
      ) : (
        lines.map((l) => (
          <tr key={l.key} className="h-[26px]">
            <td className="px-[10px] text-left text-[#888888]">{l.name}</td>
            <td className="px-[10px] text-right whitespace-nowrap tabular-nums">{won(l.amount)}</td>
          </tr>
        ))
      )}
      <tr className="h-[34px] border-y border-[#c9d1de] bg-[#f8f9fb] font-semibold">
        <th scope="row" className="px-[10px] text-left">
          {sumName}
        </th>
        <td className="px-[10px] text-right whitespace-nowrap tabular-nums">{won(sum)}</td>
      </tr>
    </>
  );
  return (
    <div className="overflow-hidden rounded-[4px] border border-[#8f9eaf]">
      <table className="w-full border-collapse text-[14px] text-[#3c4046] [&_tr:first-child]:border-t-0">
        <tbody>
          {group("지급 항목", earnings, "지급액계", totals.gross)}
          {group("공제 항목", deductions, "공제액계", totals.deduction)}
          <tr className="h-[46px] bg-[#282f37] text-white">
            <th scope="row" className="px-[10px] text-left text-[15px] font-semibold">
              실지급액
            </th>
            <td className="px-[10px] text-right text-[18px] font-semibold whitespace-nowrap tabular-nums">{won(totals.net)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** ※ 계산 방법 — 흐린 회색 상자(#f8f9fb · 1px #e9edf5), 머리 아래 선 하나, 줄 사이 가로선 없이 24px · 13px(미리보기와 같다) */
function CalculationTable({ rows }: { rows: CalculationRow[] }) {
  return (
    <div className="flex flex-col gap-[6px] rounded-[4px] border border-[#e9edf5] bg-[#f8f9fb] px-[16px] py-[12px]">
      <p className="text-[14px] font-semibold text-[#3c4046]">※ 계산 방법</p>
      {/* 폰 폭에서는 세 칸이 좁아 산출식이 금액 칸에 겹쳤다(360px 에서 산출식 칸 32px) — 지급 · 공제 표처럼 쌓는다: 줄마다 윗줄 「항목 ⋯ 금액」,
          아랫줄 산출식을 전체 폭으로(2026-12-11 통합테스트 리뷰). 긴 숫자 · 낱말도 칸 안에서 꺾인다 */}
      <table className="w-full border-collapse text-[13px] text-[#3c4046]">
        <thead>
          <tr className="h-[28px] border-b border-[#e5e5e5] text-[#888888]">
            <th scope="col" className="pr-[6px] text-left font-medium">
              항목 · 산출식
            </th>
            <th scope="col" className="pl-[6px] text-right font-medium">
              금액
            </th>
          </tr>
        </thead>
        <tbody className="[&>tr:first-child>td]:pt-[6px]">
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="py-[3px] pr-[6px] text-left align-top break-keep [overflow-wrap:anywhere]">
                <span className="block text-[#888888]">{r.name}</span>
                <span className="block tabular-nums">{r.formula}</span>
              </td>
              <td className="py-[3px] pl-[6px] text-right align-top whitespace-nowrap tabular-nums">{won(r.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 일자별 근무 내역(파트타이머만) → 지급 · 공제 · 실지급액 표 → ※ 계산 방법 — 미리보기와 같은 차례 */
export function PayslipSheet({
  workRows,
  earnings,
  deductions,
  totals,
  calculation,
}: {
  calculation: CalculationRow[];
  workRows: WorkBreakdownRow[] | null;
  earnings: SheetLine[];
  deductions: SheetLine[];
  totals: { gross: number; deduction: number; net: number };
}) {
  return (
    <section className="flex w-full flex-col gap-[18px] rounded-[16px] border border-staff-border bg-white px-[18px] py-[16px]">
      {workRows && workRows.length > 0 && (
        <div className="flex flex-col gap-[8px]">
          <p className="text-[14px] font-semibold text-[#3c4046]">일자별 근무 내역</p>
          <WorkTable rows={workRows} />
        </div>
      )}
      <PayTable earnings={earnings} deductions={deductions} totals={totals} />
      {calculation.length > 0 && <CalculationTable rows={calculation} />}
    </section>
  );
}

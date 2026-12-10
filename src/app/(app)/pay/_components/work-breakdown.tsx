import type { WorkBreakdownRow, WorkBreakdownView } from "@/lib/work-breakdown";

// 파트타이머 급여명세서의 「일자별 근무 내역」(WHALEERP-794, S-LISIJZ). 지급 카드(PayTable)와 같은 흰 상자 · 줄 사이 옅은 선에
// 날짜(요일) · 근무시간 · 금액 세 칸, 시간 · 금액은 오른쪽 정렬. 주마다 머리 줄(「11/30 – 12/6」 · 시급)을 두고, 머리 줄과 시급이
// 다른 줄과 주휴를 주지 않은 까닭은 이름 아래 12px 흐린 글자로 단다. 줄 차례 · 글자는 순수 함수(lib/work-breakdown.ts)가 정한다.

function Row({ row }: { row: WorkBreakdownRow }) {
  const sub = [row.wage, row.note].filter(Boolean).join(" · ");
  return (
    <tr className={`border-t border-staff-border-light align-top ${row.group ? "font-semibold" : ""}`}>
      <th scope="row" className={`py-[10px] pr-[8px] text-left ${row.group ? "font-semibold" : "font-normal"}`}>
        <span className="block break-keep">{row.label}</span>
        {sub && <span className="block pt-[2px] text-[12px] leading-[1.5] font-normal break-keep text-staff-text-muted">{sub}</span>}
      </th>
      <td className="py-[10px] pr-[8px] text-right tabular-nums break-keep">{row.hours}</td>
      <td className="py-[10px] text-right whitespace-nowrap tabular-nums">{row.amount}</td>
    </tr>
  );
}

export function WorkBreakdown({ view }: { view: WorkBreakdownView }) {
  return (
    <section className="w-full rounded-[16px] border border-staff-border bg-white px-[18px] pt-[16px] pb-[12px]">
      <h2 className="pb-[10px] text-[15px] font-bold">일자별 근무 내역</h2>
      <table className="w-full border-collapse text-[14px]">
        <thead>
          <tr className="text-[12px] text-staff-text-muted">
            <th scope="col" className="pb-[6px] text-left font-normal">
              날짜(요일)
            </th>
            <th scope="col" className="pb-[6px] pr-[8px] text-right font-normal">
              근무시간
            </th>
            <th scope="col" className="pb-[6px] text-right font-normal">
              금액
            </th>
          </tr>
        </thead>
        {view.weeks.map((week) => (
          <tbody key={week.key}>
            <tr className="border-t border-staff-border">
              <th scope="rowgroup" colSpan={3} className="pt-[12px] pb-[4px] text-left text-[13px] font-semibold text-staff-text-sub">
                <span className="flex items-baseline justify-between gap-[12px]">
                  <span className="tabular-nums">{week.label}</span>
                  {week.wage && <span className="tabular-nums">{week.wage}</span>}
                </span>
              </th>
            </tr>
            {week.rows.map((row) => (
              <Row key={row.key} row={row} />
            ))}
          </tbody>
        ))}
        <tfoot>
          <tr className="border-t border-staff-border text-[15px] font-bold">
            <th scope="row" colSpan={2} className="pt-[12px] text-left">
              급여 소계
            </th>
            <td className="pt-[12px] text-right whitespace-nowrap tabular-nums">{view.total}</td>
          </tr>
        </tfoot>
      </table>
      {view.notice && <p className="pt-[10px] text-[12px] leading-[1.5] break-keep text-staff-text-muted">{view.notice}</p>}
    </section>
  );
}

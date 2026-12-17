// 출퇴근 현황(WHALEERP-221 · 222, 목업 attendance-history.html · 데모 attendance)의 순수 계산. node --test 가 직접 읽으므로 값 import 를 두지 않는다.
import type { components } from "./api-types";

export type MyAttendanceDay = components["schemas"]["MyAttendanceDayDto"];
type MyAttendanceRecords = components["schemas"]["MyAttendanceRecordsResponseDto"];
type Tone = "success" | "warning" | "working" | "progress" | "neutral";

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_MS = 9 * 60 * 60 * 1000;
const WEEKDAYS = "일월화수목금토";
/** 기간별 한 번에 볼 수 있는 폭 — 1년(HIST-2). api 한도(366일)와 같다 */
export const MAX_PERIOD_DAYS = 366;

export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
/** 한국 오늘 YYYY-MM-DD */
export const kstToday = (now: Date = new Date()) => new Date(now.getTime() + KST_MS).toISOString().slice(0, 10);
/** 그날이 든 주의 월요일 — 주는 월~일 */
export function mondayOf(day: string): string {
  const wd = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDays(day, -((wd + 6) % 7));
}
/** 「월 9/7」 */
export function dayLabel(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}
const span = (from: string, to: string) => (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS + 1;

/** 기간별 기본 — 이번 달(HIST-2). 주소 값이 없거나 이상하면(거꾸로 · 1년 넘음) 이 값 */
export function parsePeriod(rawFrom: unknown, rawTo: unknown, today: string): { from: string; to: string } {
  const ok = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
  const month = today.slice(0, 7);
  const lastDay = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  const def = { from: `${month}-01`, to: `${month}-${String(lastDay).padStart(2, "0")}` };
  if (!ok(rawFrom) || !ok(rawTo)) return def;
  const n = span(rawFrom as string, rawTo as string);
  return n < 1 || n > MAX_PERIOD_DAYS ? def : { from: rawFrom as string, to: rawTo as string };
}

const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const punches = (d: MyAttendanceDay) => d.pairs.flatMap((p) => [p.checkIn, p.checkOut]);
/** 확인 필요 사유가 남은 날(HIST-3) */
export const isFlagged = (d: MyAttendanceDay) => punches(d).some((p) => p?.reviewReason);
type Punch = NonNullable<MyAttendanceDay["pairs"][number]["checkIn"]>;
type ReviewReason = NonNullable<Punch["reviewReason"]>;

/** 확인 필요 사유가 남은 기록 — 시트 제목 · 설명과 카드 요약(HIST-3). 출근 · 퇴근 어느 쪽인지는 기록이 정한다 */
export interface Flag {
  kind: "출근" | "퇴근";
  time: string;
  reason: ReviewReason;
}
export function flagsOf(d: MyAttendanceDay): Flag[] {
  return d.pairs.flatMap((p) => [
    ...(p.checkIn?.reviewReason ? [{ kind: "출근" as const, time: p.checkIn.time, reason: p.checkIn.reviewReason }] : []),
    ...(p.checkOut?.reviewReason ? [{ kind: "퇴근" as const, time: p.checkOut.time, reason: p.checkOut.reviewReason }] : []),
  ]);
}
/** 「출근 위치를 확인하지 못했습니다」 · 「매장 범위 밖에서 퇴근했습니다」 — 반경 밖은 데모 attendance 의 시트 제목과 같은 말 */
export function flagTitle(f: Flag): string {
  if (f.reason === "ACCURACY_EXCEEDED") return `${f.kind} 위치를 확인하지 못했습니다`;
  if (f.reason === "MOCK_LOCATION") return `${f.kind} 위치 조작 감지`;
  // 출근부터 12시간이 넘은 퇴근에 api 가 붙인다(2026-10-27 재영) — 관리자 웹과 같은 말
  if (f.reason === "LONG_SHIFT") return "근무 12시간 초과";
  return `매장 범위 밖에서 ${f.kind}했습니다`;
}
/** 확인 필요 카드의 한 줄 — 「출근 09:58 · 위치 확인 실패」 · 「퇴근 18:40 · 반경 밖 퇴근」(데모 attendance) */
export function flagLine(f: Flag): string {
  const what =
    f.reason === "ACCURACY_EXCEEDED"
      ? "위치 확인 실패"
      : f.reason === "MOCK_LOCATION"
        ? "위치 조작 감지"
        : f.reason === "LONG_SHIFT"
          ? "근무 12시간 초과"
          : `반경 밖 ${f.kind}`;
  return `${f.kind} ${f.time} · ${what}`;
}
/**
 * 시트 설명 — 데모 attendance 의 「출근 시각 09:58은 등록되었습니다.\n기록에 확인 필요가 붙었고, 관리자가 검토하고 있습니다.」.
 * 반경 밖은 제목이 사유를 말하므로 이 두 줄만, 그 밖의 사유는 사유 한 줄을 앞에 둔다. 줄은 \n 으로 나눈다.
 */
export function flagDescription(f: Flag): string {
  const why =
    f.reason === "ACCURACY_EXCEEDED"
      ? "위치 오차가 커서 매장 안에 있는지 확인하지 못했습니다.\n"
      : f.reason === "MOCK_LOCATION"
        ? "휴대전화 위치가 조작된 것으로 감지되었습니다.\n"
        : f.reason === "LONG_SHIFT"
          ? "출근부터 퇴근까지 12시간이 넘었습니다.\n"
          : "";
  return `${why}${f.kind} 시각 ${f.time}은 등록되었습니다.\n기록에 확인 필요가 붙었고, 관리자가 검토하고 있습니다.`;
}

/** 관리자가 보정 · 대신 등록한 날(연필, HIST-1). 「이상 없음」만 받은 날은 아니다(ATT-19) */
export const isEdited = (d: MyAttendanceDay) => d.edits.length > 0;

/** 지각 분 — 첫 출근이 첫 근무스케줄 시작보다 늦은 분 */
export function lateMinutes(d: MyAttendanceDay): number {
  const first = d.pairs.find((p) => p.checkIn)?.checkIn;
  const start = d.schedules[0]?.startTime;
  return first && start ? Math.max(0, minutesOf(first.time) - minutesOf(start)) : 0;
}

/** 하루 카드의 상태 칩(목업 · 데모). 대신 등록만 있는 날은 「대신 등록」, 퇴근 기록 없음은 확인 필요가 아닌 별도 표시(HIST-4) */
export function statusChipOf(d: MyAttendanceDay, today: string): { label: string; tone: Tone } | undefined {
  if (d.date > today) return undefined;
  const open = d.pairs.some((p) => p.checkIn && !p.checkOut);
  if (d.date === today && open) return { label: "근무 중", tone: "working" };
  if (d.status === "MISSING_CHECK_OUT") return { label: "퇴근 기록 없음", tone: "neutral" };
  if (d.status === "MISSING_CHECK_IN") return { label: "출근 기록 없음", tone: "neutral" };
  // 기록 없는 날 — 오늘은 아직 올 수 있어 「미출근」, 지난 날은 사실만 말하는 「미기록」(관리자 웹 근태 요약과 같은 말).
  // 결근은 휴가 · 교대 같은 사정을 따진 판단이라 앱이 단정하지 않는다(2026-11-24 사용자 지정)
  if (d.status === "ABSENT") return d.date === today ? { label: "미출근", tone: "warning" } : { label: "미기록", tone: "warning" };
  // 한 시간을 넘으면 「지각 688분」이 읽히지 않아 시간 · 분으로(2026-11-24)
  if (d.status === "LATE") {
    const m = lateMinutes(d);
    return { label: `지각 ${m < 60 ? `${m}분` : durationLabel(m)}`, tone: "warning" };
  }
  if (punches(d).some((p) => p?.entryMethod === "PROXY")) return { label: "대신 등록", tone: "neutral" };
  if (d.status === "NORMAL") return { label: "정상", tone: "success" };
  return undefined;
}

/** 카드 한 줄 요약 — 「출근 09:02 · 퇴근 18:00」, 근무 중이면 「퇴근 전」, 아직 오지 않은 날은 「예정 …」 */
export function summaryOf(d: MyAttendanceDay, today: string): string {
  const s = d.schedules[0];
  if (d.date > today || (!d.pairs.length && d.date === today)) return s ? `예정 ${s.startTime} – ${s.endTime}` : "아직 근무 전입니다";
  if (!d.pairs.length) return d.status === "ABSENT" ? "출근 기록이 없습니다" : "-";
  return d.pairs
    .map((p) => {
      const out = p.checkOut ? `퇴근 ${p.checkOut.time}` : d.date === today ? "퇴근 전" : "퇴근 기록 없음";
      return `출근 ${p.checkIn?.time ?? "기록 없음"} · ${out}`;
    })
    // 출근 · 퇴근 한 쌍을 한 줄씩 — 「/」로 이어 쓰면 쌍이 여럿일 때 읽기 어려웠다(2026-11-24 사용자 지정). 보이는 곳은 whitespace-pre-line
    .join("\n");
}

/** 한 주 카드가 함께 쓸 막대 범위 — 날마다 넓힌 범위 가운데 가장 넓은 것(기본 08~20시) */
export function weekBarRange(bars: readonly { from: number; to: number }[]): { from: number; to: number } {
  return { from: Math.min(8, ...bars.map((b) => b.from)), to: Math.max(20, ...bars.map((b) => b.to)) };
}

/** 확인 필요 사유를 짧게 — 쌍 줄 괄호에 붙인다. 출근 · 퇴근은 줄 앞에 있어 되풀이하지 않는다 */
const shortReason = (reason: string) =>
  reason === "ACCURACY_EXCEEDED" ? "위치 확인 실패" : reason === "MOCK_LOCATION" ? "위치 조작 감지" : reason === "LONG_SHIFT" ? "12시간 초과" : "반경 밖";

/**
 * 확인 필요 카드의 줄 — 출근 · 퇴근 한 쌍을 한 줄씩, 사유는 그 시각 뒤 괄호(「출근 15:58(반경 밖) · 퇴근 18:14(반경 밖)」).
 * 사유 없는 쌍도 같은 꼴로 둬 하루 기록을 다 보인다(2026-11-24 사용자 지정)
 */
export function flaggedPairLines(d: MyAttendanceDay, today: string): string[] {
  const side = (kind: "출근" | "퇴근", p: { time: string; reviewReason?: string | null } | null | undefined, missing: string) =>
    p ? `${kind} ${p.time}${p.reviewReason ? `(${shortReason(p.reviewReason)})` : ""}` : `${kind} ${missing}`;
  return d.pairs.map((p) => `${side("출근", p.checkIn, "기록 없음")} · ${side("퇴근", p.checkOut, d.date === today ? "전" : "기록 없음")}`);
}

/** 근무 막대 — 첫 근무스케줄과, 첫 출근 ~ 마지막 퇴근(오늘 근무 중이면 지금까지) */
export function barOf(d: MyAttendanceDay, now: Date = new Date()) {
  const s = d.schedules[0];
  const firstIn = d.pairs.find((p) => p.checkIn)?.checkIn?.time;
  const lastOut = [...d.pairs].reverse().find((p) => p.checkOut)?.checkOut?.time;
  const ongoing = d.pairs.some((p) => p.checkIn && !p.checkOut) && d.date === kstToday(now);
  const end = ongoing ? new Date(now.getTime() + KST_MS).toISOString().slice(11, 16) : lastOut;
  // 끝이 시작보다 이르면 자정을 넘긴 것이라 24시간을 더한 시각(「26:00」)으로 그린다(근무 탭 barOf 와 같다).
  // 같으면 근무스케줄은 24시간 근무, 실제 근무는 방금 출근했거나 같은 분에 퇴근한 것이라 0분이다 — 24시간 막대가 그 주 눈금을 늘렸다(리뷰)
  // 근무 중(ongoing)이면 끝은 이 서버의 지금이다 — api 서버와 시계가 조금 어긋나 출근보다 1분 이르게 잡혀도 자정을 넘긴 것으로 보지 않고 출근 시각에 맞춘다(리뷰)
  const span = (start: string, stop: string, sameIsFullDay: boolean, clampEarly = false) => {
    const a = minutesOf(start);
    let b = minutesOf(stop);
    if (clampEarly && b < a) b = a;
    else if (b < a || (sameIsFullDay && b === a)) b += 24 * 60;
    return { start, end: hhmmOf(b), from: a, to: b };
  };
  const schedule = s ? span(s.startTime, s.endTime, true) : undefined;
  // 퇴근이 없는 지난 날은 실제 막대를 그리지 않는다(목업 「퇴근 기록 없음」 카드는 예정만)
  const worked = firstIn && end ? span(firstIn, end, false, ongoing) : undefined;
  // 막대 범위는 기본 08~20시이고, 예정 · 실제 근무가 넘으면 4시간 눈금에 맞춰 넓힌다 — 새벽 근무(04:30)나 저녁 퇴근(21:27)이
  // 끝에 붙어 잘려 보였다(근무 탭 막대와 같은 규칙, 2026-11-24 사용자 지정)
  const starts = [schedule?.from, worked?.from].filter((m): m is number => m !== undefined);
  const ends = [schedule?.to, worked?.to].filter((m): m is number => m !== undefined);
  const from = Math.min(8, ...starts.map((m) => Math.floor(m / 60 / 4) * 4));
  const reach = Math.max(20, ...ends.map((m) => Math.ceil(m / 60)));
  return {
    schedule: schedule && { start: schedule.start, end: schedule.end },
    worked: worked && { start: worked.start, end: worked.end },
    ongoing,
    from,
    to: from + Math.ceil((reach - from) / 4) * 4,
  };
}

const hhmmOf = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export interface PeriodTotals {
  workedMinutes: number;
  late: number;
  /** 미기록(ABSENT, 지난 날) 날 수 — 날짜 칩 「미기록」과 같은 말(2026-11-24 사용자 지정) */
  absent: number;
  overtimeMinutes: number;
  /** 출근 기록이 있는 날 수(오늘까지) */
  workedDays: number;
  /** 정상(NORMAL) 날 수(오늘까지) */
  normal: number;
}
/**
 * 기간 누계 — 근무 · 연장은 api 가 급여 계산과 같은 규칙(휴게 뺌, 주 40시간 초과 포함)으로 센 값을 그대로 쓴다(2026-10-26 재영).
 * 지각 · 근무일 · 정상은 오늘까지의 날에서, 미기록은 지난 날에서 센다.
 */
export function periodTotals(records: Pick<MyAttendanceRecords, "items" | "totals">, today: string): PeriodTotals {
  return {
    workedMinutes: records.totals.workedMinutes,
    overtimeMinutes: records.totals.overtimeMinutes,
    late: records.items.filter((d) => d.date <= today && d.status === "LATE").length,
    // 미기록 — 지난 날만 센다(오늘 미출근은 아직 끝나지 않은 날이라 세지 않는다)
    absent: records.items.filter((d) => d.date < today && d.status === "ABSENT").length,
    workedDays: records.items.filter((d) => d.date <= today && d.pairs.some((p) => p.checkIn)).length,
    normal: records.items.filter((d) => d.date <= today && d.status === "NORMAL").length,
  };
}

/** 홈 나의 근무 정보의 출퇴근 현황 줄(데모 「이번 달 출근 9회 · 지각 0회」) — 오늘까지 출근 기록이 있는 날 수와 지각한 날 수 */
export function monthAttendanceLabel(records: Pick<MyAttendanceRecords, "items" | "totals">, today: string): string {
  const checkedIn = records.items.filter((d) => d.date <= today && d.pairs.some((p) => p.checkIn !== null)).length;
  return `이번 달 출근 ${checkedIn}회 · 지각 ${periodTotals(records, today).late}회`;
}

/** 「63시간 16분」 · 「1시간 20분」 · 「40시간」 */
export const durationLabel = (minutes: number) => `${Math.floor(minutes / 60)}시간${minutes % 60 ? ` ${String(minutes % 60).padStart(2, "0")}분` : ""}`;

export interface WeekRow {
  title: string;
  /** 「10월 5주」 */
  name: string;
  /** 「10/26 – 11/1」 */
  range: string;
  /** 그 주 월요일 — 주 줄을 펼쳐 날짜 줄을 그릴 때 쓴다 */
  monday: string;
  /** 주 줄 둘째 줄 숫자 — 지각 · 미기록은 0 이 아닐 때만 보인다(2026-11-24 사용자 지정) */
  workedMinutes: number;
  workedDays: number;
  late: number;
  absent: number;
  /** 조회 기간 안에 날 항목(기록 · 근무스케줄)이 하나도 없는 주 — 「기록 없음」 흐린 한 줄, 펼치지 않는다 */
  empty: boolean;
  sub: string;
  current: boolean;
  upcoming: boolean;
}

/** 기간별 주별 줄(데모 weekRow) — 「9월 1주 · 8/31 – 9/6」. 근무 · 연장은 api 의 주 값. sub 는 읽기 글 · 테스트용(「근무 5일 · 40시간 12분 · 지각 0회 · 미기록 0회 · 연장 1시간 20분」) */
export function weekRows(records: Pick<MyAttendanceRecords, "items" | "weeks">, today: string): WeekRow[] {
  const rows: WeekRow[] = [];
  for (const week of records.weeks) {
    const monday = week.monday;
    const sunday = addDays(monday, 6);
    const inWeek = records.items.filter((d) => d.date >= monday && d.date <= sunday);
    // 주의 이름은 그 주 목요일이 든 달 기준(달력 주 차)
    const thu = addDays(monday, 3);
    const nth = Math.floor((Number(thu.slice(8, 10)) - 1) / 7) + 1;
    const name = `${Number(thu.slice(5, 7))}월 ${nth}주`;
    const range = `${dayLabel(monday).slice(2)} – ${dayLabel(sunday).slice(2)}`;
    const title = `${name} · ${range}`;
    const current = monday <= today && today <= sunday;
    const upcoming = monday > today;
    const worked = inWeek.filter((d) => d.date <= today && d.pairs.some((p) => p.checkIn));
    const t = {
      workedMinutes: week.workedMinutes,
      overtimeMinutes: week.overtimeMinutes,
      late: inWeek.filter((d) => d.status === "LATE").length,
      absent: inWeek.filter((d) => d.date < today && d.status === "ABSENT").length,
    };
    const sub = upcoming
      ? "근무 예정"
      : `${current ? "이번 주 · " : `근무 ${worked.length}일 · `}${durationLabel(t.workedMinutes)} · 지각 ${t.late}회 · 미기록 ${t.absent}회${t.overtimeMinutes ? ` · 연장 ${durationLabel(t.overtimeMinutes)}` : ""}`;
    rows.push({
      title,
      name,
      range,
      monday,
      sub,
      current,
      upcoming,
      workedMinutes: t.workedMinutes,
      workedDays: worked.length,
      late: t.late,
      absent: t.absent,
      empty: inWeek.length === 0,
    });
  }
  return rows;
}

/** 한 주 7일(월~일) — 날 항목이 없으면 null(「예정 없음」 줄) */
export function weekDays(monday: string, days: readonly MyAttendanceDay[]): { date: string; day: MyAttendanceDay | null }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return { date, day: days.find((d) => d.date === date) ?? null };
  });
}

/** 누계 제목의 기간 — 같은 달이면 「9월 1일 – 30일」, 아니면 「2025년 10월 23일 – 2026년 10월 23일」처럼 다른 부분까지 */
export function rangeLabel(from: string, to: string): string {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  if (fy !== ty) return `${fy}년 ${fm}월 ${fd}일 – ${ty}년 ${tm}월 ${td}일`;
  if (fm !== tm) return `${fm}월 ${fd}일 – ${tm}월 ${td}일`;
  return `${fm}월 ${fd}일 – ${td}일`;
}

/** 「9월 9일 22:10」(한국) */
export function stampLabel(iso: string): string {
  const k = new Date(Date.parse(iso) + KST_MS).toISOString();
  return `${Number(k.slice(5, 7))}월 ${Number(k.slice(8, 10))}일 ${k.slice(11, 16)}`;
}

type Edit = MyAttendanceDay["edits"][number];
/** 「출근 09:02 · 퇴근 없음」 → { 출근: "09:02", 퇴근: "없음" } — api 이력의 전후 값 글자 */
function partsOf(text: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (text ?? "").split(" · ")) {
    const [kind, value] = part.split(" ");
    if ((kind === "출근" || kind === "퇴근") && value) out[kind] = value;
  }
  return out;
}

/** 연필 시트 값 — 글자 하나, 또는 바뀐 시각(처음 기록 → 수정한 시각) */
export type EditValue = string | { before: string; after: string };

/**
 * 연필 시트의 줄(목업 attendance-history 시트). 보정은 바뀐 쪽만 「출근 14:32 → 15:00」처럼 한 줄에 처음 기록과 수정한 시각을
 * 나란히 둔다(2026-12-16 통합테스트 — 「수정 전 · 수정 후」 네 줄은 위아래를 번갈아 봐야 했다). 대신 등록은 「출근 · 퇴근 09:00 · 18:00」.
 * 전후 값 글자를 읽지 못하면 「기록」 한 줄에 통째로 보인다.
 */
export function editRows(e: Edit): [string, EditValue][] {
  if (e.kind === "PROXY") {
    const a = partsOf(e.after);
    const value = a.출근 ? (a.퇴근 ? `${a.출근} · ${a.퇴근}` : a.출근) : e.after;
    return [
      [a.퇴근 || !a.출근 ? "출근 · 퇴근" : "출근", value],
      ["등록한 사람", e.by],
      ["등록 시각", stampLabel(e.at)],
      ["사유", e.reason],
    ];
  }
  const before = partsOf(e.before);
  const after = partsOf(e.after);
  const changed = (["출근", "퇴근"] as const).filter((k) => after[k] && before[k] !== after[k]);
  const diff: [string, EditValue][] = changed.length
    ? changed.map((k): [string, EditValue] => [k, { before: before[k] ?? "없음", after: after[k] }])
    : [["기록", { before: e.before ?? "없음", after: e.after }]];
  return [...diff, ["수정한 사람", e.by], ["수정 시각", stampLabel(e.at)], ["사유", e.reason]];
}

/** 달력을 넘긴다고 볼 최소 가로 이동(px). 날짜를 누르다 조금 밀린 것은 넘기지 않는다. */
export const SWIPE_MIN_PX = 50;

/**
 * 달력 위에서 손가락을 민 거리로 넘길 달 수를 정한다. 왼쪽으로 밀면 다음 달(+1), 오른쪽이면 이전 달(-1), 아니면 0.
 * 가로 이동이 [SWIPE_MIN_PX] 보다 짧거나 세로 이동이 가로와 같거나 더 크면(시트를 위아래로 스크롤) 넘기지 않는다.
 */
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

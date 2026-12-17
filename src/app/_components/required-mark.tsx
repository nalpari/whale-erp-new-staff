// 필수 칸 표시(데모 join 의 라벨 끝 「*」). 별표는 빨강(text-staff-error) — 신고 정보 칸(tax-profile-fields)의 별표와 같다. 화면 낭독기에는 숨긴다 — 그대로 두면 「별표」로 읽힌다(재영 리뷰 #77).
// announce 면 「필수」로 읽힌다. 칸에 required 가 있거나(화면 낭독기가 이미 「필수」를 알린다) 컨트롤의 이름에 「필수」를 넣었으면
// (가입의 성별 · 외국인 여부 — SegmentedControl 의 aria-label) announce 를 끈다.
export function RequiredMark({ announce = true }: { announce?: boolean }) {
  return (
    <>
      <span aria-hidden className="text-staff-error">*</span>
      {announce && <span className="sr-only"> 필수</span>}
    </>
  );
}

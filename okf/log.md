# Bundle history

## 2026-12-29
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 카카오톡에서 연 근무지 추가 화면의 「앱에서 열기」를 화면 맨 위 띠에서 팝업(바텀시트)으로 바꿨다(사용자 지정).

## 2026-12-28
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근무지 추가 링크를 카카오톡 안의 브라우저로 열면 요청 화면과 로그인 화면 맨 위에 「앱에서 열기」를 표시한다.

## 2026-12-24
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 설치형 앱의 휴대전화 알림 허용 안내(홈 팝업 맨 뒤 순서)와 푸시 토큰 등록(api `PUT /me/push-token`, WHALEERP-321). `BottomSheet` 의 `closeLabel` 에 null(닫기 버튼 없음) 추가. api 타입 다시 생성. **배포 순서**: api → 이 웹(먼저 배포되면 등록만 실패하고 다음에 다시 시도한다).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR 전 코드리뷰 반영: `/app-version.json` 이름을 바꾸면 404, proxy matcher 를 고치면 리다이렉트를 받는다고 바로잡았다(앱은 리다이렉트를 따라가지 않는다).

* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 설치형 앱 강제 업데이트용 `/app-version.json`(로그인 없음, api `GET /public-staff-app-versions` 전달). api 타입 다시 생성(그사이 api 에 생긴 픽업 · 매장 프로그램 경로 등도 함께 들어왔다 — 이 앱 코드는 쓰지 않는다). **배포 순서**: api → 이 웹.

## 2026-12-21

* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-825: api 만 이전 버전으로 되돌려 응답에 `workBreakdown.holidays` 칸이 없어도 명세서 상세가 깨지지 않게 빈 목록으로 본다(공휴일 비고만 표시하지 않는다).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-825: 급여명세서 일자별 근무 내역 날짜 줄 비고 맨 앞에 플랫폼 공식 휴일 「공휴일 · 성탄절」(api `workBreakdown.holidays`, 근무하지 않은 날도), 다른 비고는 「 · 」로 뒤에 잇는다. api 타입 다시 생성(그사이 api 에 생긴 상품 · 카테고리 · 가격 경로 등도 함께 들어왔다 — 이 앱 코드는 쓰지 않는다).

## 2026-12-17

* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 통합테스트 반영: 가입 · 초대 코드 화면의 필수 칸 별표(`RequiredMark`)를 신고 정보 칸과 같은 빨강(`text-staff-error`)으로, 데모 join 도 맞췄다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-821 최신 main 병합: 급여명세서 상세가 관리자 미리보기와 같은 표로 바뀐 것에 나눈 장 제목(`payslipDetailTitle` · EmploymentType enum 받기)을 얹음. 동작 변경 없음.

## 2026-12-16

* **Update**: [whale-erp-staff](/whale-erp-staff.md) — 통합테스트 반영: 출퇴근 현황 수정 이력 시트를 「출근 14:32 → 15:00」 한 줄 비교와 점포 아이콘 안내 상자로, 눌러 시트가 열리는 카드에 「수정 내역 ›」 · 「자세히 ›」 표시.
* **Update**: [whale-erp-staff](/whale-erp-staff.md) — 급여명세서 상세 리뷰 반영(12-11 통합테스트 작업): 공제 줄 순서를 관리자 미리보기와 같게(`sortDeductions`), 계산 방법 식은 시간 × 시급이 금액과 꼭 같을 때만(`exactFormula`, 아니면 「일자별 근무 내역 합계」), 산출식 줄바꿈(폰 폭에서 금액 칸에 겹쳤다), 3.3% 명세서 「(비과세)」 없음, 주간 소계 시급 비움. 지운 지급 표 · 일자별 표 옛 설명을 걷어냄.

## 2026-12-15
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 알림함 「더 보기」(WHALEERP-819): `scroll={false}` · `replace` 로 누른 자리에서 이어 붙이고 방문 기록을 쌓지 않는다. 20건씩 · 최대 200건 · `?more=N` · 상세에서 돌아올 때 분량 유지는 그대로.

## 2026-12-11

* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 통합테스트 반영: 급여명세서 상세를 관리자 미리보기와 같은 표(일자별 근무 내역 1일 ~ 말일 · 지급 · 공제 · 실지급액 · ※ 계산 방법)로 바꾸고 옛 `PayTable` · `WorkBreakdown` 을 지움, 재검토 중 안내 문구를 두 줄로 고침.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 고용 형태가 바뀐 달 급여명세서 계약별 분할(WHALEERP-821): 나눈 명세서(`isSplit`)의 목록 · 상세 제목에 장 이름 「12월 · 파트타이머(12/1 ~ 12/6)」(`splitLabel` · `payslipListTitle` · `payslipDetailTitle`). `api-types.d.ts` 를 api staryu 의 openapi.json 으로 다시 만들었다. 나눈 장 제목은 말줄임 대신 낱말 단위로 줄을 바꿔 360px 폭에서도 기간이 보인다.

## 2026-12-10
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 일자별 근무 내역 리뷰 반영(WHALEERP-794): 주휴를 주지 않은 주의 주휴 수당 금액도 api `weeklyHolidayAmount` 를 그대로 보이고, 금액 글자는 `formatWon` 을 같이 쓴다.

## 2026-12-08
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 급여명세서 가산 미적용 안내(WHALEERP-813, PAY-05): 상세 `src/app/(app)/pay/[payslipId]/page.tsx` 가 가산을 끈 명세서(`isPremiumApplied === false`)에 지급 표 아래 관리자 검토 화면 · PDF 와 같은 안내 문장을 보인다(`null` · `true` 는 없음). `api-types.d.ts` 를 api lickitung 기준으로 다시 만들었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 통합테스트 반영: 근로계약서 목록을 오늘 기준 서명 대기 · 현재(적용 중 · 적용 예정) · 지난(접힘, 근무지별 펼침 기억) 세 묶음으로 나누고, 재계약 앞 계약에 「적용 기간」 – 다음 계약 시작 전날과 「…부터 새 근로계약 적용」, 배치 전 적용이 끝난 서명 완료는 계약 종료 모양. 빈 상태 문구 변경. 내 정보 휴대전화에 하이픈. DESIGN.md 의 흰 바탕 화면 줄을 함께 고쳤다.
* **Update**: [Naming](/conventions/naming.md) — 급여 항목 코드 지급 11 이름을 법 용어로(WHALEERP-811, PL-KMIP89 PAY-02): 연장수당 · 야간수당 · 휴일근무수당 · 추가근무수당 → 연장근로수당 · 야간근로수당 · 휴일근로수당 · 추가근로수당. 급여 안내 시트 「자동 계산 항목」 문구도 같이 고쳤다. api 타입은 이번 이름 변경의 주석만 반영했다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 약관 다시 동의 리뷰 반영(#112): 내 정보 응답에 `reagreementTermsTypeCodes` 가 없어도 홈이 오류가 되지 않게 하고, 다시 동의 요청에 팝업이 보인 약관 유형을 싣는다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 약관 다시 동의(WHALEERP-818): 홈 약관 동의 팝업이 내 정보의 `reagreementTermsTypeCodes`(재동의를 켠 버전이 시행됨)가 있으면 그 약관만 보이며 다시 동의를 받는다. 마케팅은 이전 버전에 동의했던 직원에게만, 위치는 홈 팝업 그대로(2026-12-08 재영). `api-types.d.ts` 를 api main 기준으로 다시 만들었다.

## 2026-12-07
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 파트타이머 급여명세서 상세에 「일자별 근무 내역」 표(WHALEERP-794, S-LISIJZ): api `workBreakdown` 을 날짜(요일) · 근무시간 · 금액 세 칸과 주 머리 줄 시급으로 보이고, 「검토 중」이면 가린다. api 타입을 다시 만들었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약서 목록(WHALEERP-798): api 순서(서명 대기 · 수정 요청 → 서명 완료 → 끝난 계약, 근무 종료일 늦은 순)를 적고, 근무가 끝난 계약은 「근무 기간」 근무 종료일(`workEndDate`)까지 보이고, 종료된 계약에는 「기간 정함 없음」 대신 「종료일」 줄(옛 종료는 시작일만)을 보인다. api 타입을 다시 만들었다.

## 2026-12-03
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 통합테스트 반영: 근로계약서 서명 화면(요약 상자 · 「서명란」 제목 옆 「지우기」 · 「근로자」 · 안내 「서명을 완료하면 근로계약이 체결됩니다.」 · 버튼을 서명란 바로 아래로)과 서명 완료 · 거절 화면(결과 머리 · 같은 요약 상자 · 다음 단계 / 이미 제출 알림 상자)을 다시 짰다. 버튼은 Dock 없이 내용 바로 아래(`ContractFrame dockless`, 맨 아래 safe area). DESIGN.md 의 Dock · 흰 바탕 화면 · 남보라 제목 강조 · 알약형 줄을 함께 고쳤다.

## 2026-12-01
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 통합테스트 반영(WHALEERP-777 · 778 · 779 · 780 · 781 · 782): 출근 막힘 시트를 정책 문구 · [계약서 보기] · [닫기]로, 직원 수정 요청 계약도 체결할 계약으로 센다(api 판정도 같이). 명세서 처리 내역의 발송 줄은 늘 「발송」, 3.3% 원천징수 줄의 끝자리 안내(PAY-7)를 지움. 알림 설정 안내에서 「푸시」를 빼고 끈 알림은 알림톡 · 메일로도 안 가며 급여명세서 메일은 늘 간다고 적음. 위치정보 동의 시트에 「와 사유」. 급여 목록의 연도 · 근무지와 알림함 「더 보기」 분량을 상세에서 뒤로 와도 유지(LST-04).

## 2026-11-27
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-775 후속: 전자계약 서명 완료 화면이 소속을 계약 상세의 `staffMemberId` 로 찾고, 신고 정보를 냈는지를 소속 목록의 `taxProfileSubmitted` 로 본다(신고 정보를 따로 조회하지 않는다).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-775 후속: 신고 정보를 냈는지를 소속 목록의 `taxProfileSubmitted`(api)로 보고, 홈 · 가입 완료 · 근무지 추가 완료가 소속마다 신고 정보를 조회하지 않는다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 약관 동의(WHALEERP-774, ACC-23, api #326): 계정 등록에 약관 동의 묶음(모두 동의 · 필수 둘 · 선택 마케팅 · [보기]), 가입 요청에 동의 세 값과 보인 약관 버전 셋, 약관 동의를 받기 전에 가입한 직원에게 홈에서 다른 팝업보다 먼저 닫을 수 없는 약관 동의 팝업(로그아웃 버튼), `BottomSheet` 의 `dismissible`.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-775: 종이 계약과 소속을 근무지 대신 직원 레코드 id(`staffMemberId`, api #325)로 맞춰, 퇴직 뒤 재입사한 직원의 옛 종이 계약이 지금 소속에 신고 정보 안내를 띄우지 않는다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-775: 종이 계약 소속에 신고 정보가 없으면 가입 완료 · 근무지 추가(복귀 확인) 완료가 [신고 정보 입력하기]로 잇고 홈에 신고 정보 카드를 둔다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 신고 정보 처음 넣기 입력 단계(`?step=form`) 맨 위에 근무지 이름(고치기 화면과 같은 줄, TAX-07 · WHALEERP-776).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 하단 메뉴 「홈」을 `/` 대신 `/home` 으로(홈으로 돌아올 때만 깜빡이고 화면 이동 움직임이 빠지던 원인).

## 2026-11-26
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR 전 코드리뷰 반영: 하단 메뉴 빈칸을 칸 수만큼 그려 글자가 두 줄로 접혀도 같이 높아진다. 아이디 저장 기억이 같은 탭에서는 남는 범위 · 화면 이동 값(DESIGN.md)을 지금 동작에 맞춰 적었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백(Safari 화면 기록 — 이동할 때 이전 화면이 남아 보임): 화면 이동에서 나가는 화면을 곧바로 감추고 들어오는 화면만 미끄러지거나 나타나게, 미끄러짐은 var() 대신 방향별 transform 키프레임.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #101 재영 리뷰 남은 3건: 아이디 저장하기 체크 기억을 이 탭(sessionStorage)으로 옮기고 보낼 때 지움, 자동로그인은 새로 고치면 꺼짐, 하단 메뉴 빈칸은 메뉴와 같은 틀로 그려 글자 크기를 따라 높아짐.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #101 재리뷰 반영: 자동로그인 기억은 빈 칸 검사 전에 지우고, 돌아가던 바텀시트를 짧게 탭해도 닫히지 않으며(이번 손짓의 움직임으로 판정), 브라우저가 직접 닫았는데 쓰는 쪽이 닫기를 거부하면 시트를 다시 연다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #101 재리뷰 반영: 로그인 체크는 각자 자기 값만 기억하고, 바텀시트가 제자리로 돌아가는 중 다시 끌면 그 자리에서 이어 끌며, 시트가 닫힌 뒤 띄우는 알림은 같은 렌더에서 새 시트가 열리면 그 시트가 닫힐 때까지 기다린다(`createSheetLocks` 의 `defer`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #101 재리뷰 반영: 로그인 실패 뒤에도 자동로그인 기억을 저장소에 다시 쓰지 않고, 바텀시트를 끄는 중 두 번째 손가락이 닿으면 끌기를 그만두며, 근무스케줄 달 넘김 방향은 그 달로 이동이 확정됐을 때만 쓴다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #101 pr-agent 리뷰 반영: 자동로그인 체크는 이 탭에서 로그인을 보내기 전까지만 기억해 공용 기기의 다음 사람에게 넘어가지 않고, 바텀시트는 터치가 취소되면 닫지 않고 제자리로 돌리며, 탭 칸은 색만 먼저 바꾸고 선택 상태(aria)와 다시 누르기는 실제 탭을 따른다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백: 로그인 화면의 「아이디 저장하기」 · 「자동로그인」 체크를 이 기기에 기억해 새로 고쳐도 남게 했다(탈퇴하고 온 화면에서는 잊는다).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR 전 코드리뷰 반영: 브라우저가 시트를 직접 닫아도(사용자 조작 전 뒤로 가기 등) 스크롤 잠금을 풀고 열림 상태를 맞춘다. 탭 · 거르기 애니메이션은 끝난 뒤 translate 를 남기지 않아(fill backwards) TO-DO 알림이 화면 아래에 뜬다. 잠금 카운터 · 기다리는 알림 · 끌어 닫기 판정을 `lib/sheet-locks.ts` 로 빼 테스트하고, 알림 하나가 던져도 나머지를 띄운다. 끌어 닫기가 막히면 제자리로, Collapse 를 닫히는 순간 다시 열어도 보인다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 사용자 지정: 탭 내용 미끄러짐이 무거워 60px · 320ms → 20px · 200ms(흐림 150ms).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 사용자 지정: `SegmentedControl` 은 미끄러지는 바탕을 빼고 색 바뀜(누르자마자)만, 근무 · 출퇴근 현황 탭 내용은 화면 이동처럼 고른 쪽에서 60px 미끄러져 들어온다(`.tab-panel-in`, html[data-tab-dir]). 레이아웃 main 에 overflow-x-clip.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백(탭 전환이 딱딱함): `SegmentedControl` 은 누르자마자 고른 칸 바탕이 미끄러져 옮겨 가고(서버 응답을 기다리지 않음), 근무 · 출퇴근 현황 탭 내용과 TO-DO · 내 근무지 거르기 목록은 바뀔 때 살짝 떠오르며 나타난다(`staff-panel-in`). 거르기 칩 색은 흐려지며 바뀐다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백: 바텀시트를 머리(손잡이 · 머리말 · 제목, 고정)와 몸통(설명 · 내용 · 닫기, 스크롤)으로 나눠 스크롤해도 끌어 닫는 머리가 위에 남는다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백(홈으로 돌아올 때 깜빡임): 화면 이동에서 새 화면을 늦게 시작해 생기던 빈 장면을 없애고(옛 · 새 화면이 같이 시작), 홈 카드는 `SoftSuspense` 로 스켈레톤 → 내용이 겹쳐 흐려지며 바뀐다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백(펼침이 뚝 열리고 닫힘): 공통 `Collapse`(높이 · 흐림을 Web Animations 로)를 두고 내 정보 주소 줄 · 출퇴근 현황 주 줄 펼침에 건다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백(화면 전환이 딱딱함): 목업에만 걸려 있던 화면 이동 움직임을 실제 화면에 건다 — (app) · (auth) 레이아웃의 `PageSlide`(경로 key 의 ViewTransition). 링크의 nav-forward · nav-back 은 방향 슬라이드, 방향 없는 이동(뒤로 가기 · router.push)은 짧은 겹침 흐림(page-fade).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백(화면이 흔들리고 하단 메뉴가 같이 움직임): 하단 메뉴(`BottomNav`)를 sticky 대신 화면 맨 아래에 붙박고(fixed, 흐름에는 같은 높이 빈칸) 가로 고무줄 튕김을 막았다(`overscroll-behavior-x: none`). 세로 튕김은 앱(iOS) 당겨서 새로고침이 써서 둔다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #100 리뷰 남은 것: 동의 카드 · 출근 화면 · TO-DO 상세의 완료 알림을 시트가 실제로 close() 된 뒤에 띄운다(`afterSheetsClose`, TO-DO 의 고정 250ms 타이머 대신).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백: 조회 기간 · 근무스케줄 달력에서 달을 넘기면 새 달이 넘긴 쪽에서 미끄러져 들어오고, 근무스케줄 달력도 좌우로 밀어 달을 넘긴다(공통 `month-swipe.ts`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백: 바텀시트가 열린 동안 뒤 화면이 스크롤되지 않게 문서 스크롤을 잠그고(시트 안 스크롤은 `overscroll-contain`), 손잡이 · 제목 쪽을 잡고 아래로 끌면 따라 내려와 80px 넘게(또는 빠르게) 내리면 닫힌다. 덜 끌면 제자리로 돌아간다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — Jenkins 빌드 실패 수정: 시행 중인 약관 `getCurrentTerms` 도 맨 앞에서 `connection()` 을 불러, `API_BASE_URL` 없는 빌드 프리렌더에서 api 를 부르지 않는다(`/me/consents/location`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #100 재리뷰 반영: 내려가던 바텀시트를 다시 열면 그때 위치 · 배경 투명도에서 다시 올라오고, TO-DO 상세에서 상태를 바꾼 성공 알림은 시트가 다 닫힌 뒤에 띄운다(화면 낭독기가 놓치지 않게).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #100 재리뷰 반영: 내려가던 바텀시트를 다시 열면 포커스를 시트 안으로 되돌리고, 조회 기간 달력 위에서도 두 손가락 확대를 막지 않는다(`touch-action: pan-y pinch-zoom`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #100 재리뷰 반영: 바텀시트를 올라오는 중에 닫으면 배경도 그때의 투명도에서 걷힌다(다 어두워졌다가 사라지지 않게).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #100 pr-agent 리뷰 반영: 바텀시트를 올라오는 중에 닫으면 그때 그려진 위치에서 내려가고, `::backdrop` 투명도를 지원하지 않는 웹뷰에서는 시트 본체가 흐려지지 않게 했다. 내려가는 중에는 inert 를 지원하지 않는 웹뷰에서도 안쪽 누름 · 제출을 막는다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR 전 코드리뷰 반영: 바텀시트는 내려가는 동안 눌리지 않게(inert) 하고, 닫힘 애니메이션이 취소되거나 끝나지 않아도 닫는다. TO-DO 상태를 보내는 동안은 다른 상세를 열지 않는다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 실기기 피드백: 조회 기간 달력을 좌우로 밀어 달을 넘기고(`swipeStep`), TO-DO 상세에서 상태를 바꾸면 성공했을 때 알림을 띄우고 시트를 닫으며(지금 상태를 다시 누르면 시트만 닫는다), 바텀시트 열림 · 닫힘을 Web Animations 로 움직여 Safari · 웹뷰에서도 보이게 했다(닫힘은 다 내려간 뒤 close).

## 2026-11-25
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — pr-review-toolkit 반영: 내 근무지는 근무 중인 근무지가 없으면 「전체」로 열고, 출근 화면 [내 정보에서 관리]는 동의 상세로, 근무정보 제공 동의 상세는 근무지를 못 받으면 안내. 본문 옛 서술(급여 「발송 완료」 · PDF 받기 · 내 정보 아이콘 · 근로계약 뒤로 가기 · 「내 정보 카드」)을 바뀐 화면에 맞춤.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR 전 리뷰 반영: DESIGN.md 를 바뀐 로그인 · 내 정보 · CheckBox · HeroCard 에 맞춤, 내 정보는 쓰지 않는 약관 조회를 뺌, 근무지별 근로계약 · 급여 · 신고 정보에서 돌아가면 내 근무지 「전체」(`?status=all`), 회색 상자는 공통 `GrayBox`, PDF 알약 · 로그인 로고 화면 낭독기 이름, 근무정보 제공 동의 상세는 줄과 같은 조건에서만, `locationConsentView` 테스트.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 통합테스트 다듬기: 로그인 직원 고래 로고 · 키 메시지 「근무지와 나를 잇는 근무 앱」 · 버튼 줄 바탕 · 간격 22, 체크 칸 흰 바탕, 내 정보 동의 목록 줄 + 상세 화면(`/me/consents/*`), 로그아웃 · 회원 탈퇴 모양, 내 근무지 기본 「근무 중」, 급여명세서 PDF 다운로드 머리줄로, 처리 완료 화면 흰 바탕 · 회색 상자, 위치 안내 핀 아이콘.

## 2026-11-24
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — `api-types.d.ts` 다시 생성(api 확정 422 설명에 `WORK_HOURS_MISSING`, WHALEERP-755 — 화면 변화 없음).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — `api-types.d.ts` 다시 생성(api PR #317 리뷰 — 급여명세서 수정 DTO `workMinutes` 설명 · multipleOf 뺌, 화면 변화 없음).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 급여명세서 지급 표에 줄마다 계산식(WHALEERP-755): 비과세 · 원천징수 안내가 없는 줄은 api `calculationText` 를 항목 이름 아래 12px 흐린 글자로(목업 PAY-3 자리, 관리자 상세 · PDF 와 같은 글자). 식이 없는 줄(전 명세서)은 그대로. `api-types.d.ts` 다시 생성.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 로그인에서 앱 기기 식별자 쿠키는 로그인이 성공한 뒤에만 저장한다. 상세를 연 사이 지워진 명세서는 받기 실패 안내와 「목록으로」를 보인다(PR #97 pr-agent 리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR 전 코드리뷰 반영: 받기 실패 주소를 `payslipFailurePath` 로 빼 테스트로 고정(앱이 `/pay/<id>?download=` 모양으로 알아본다), 로그인은 앱 기기 식별자를 쿠키 재읽기 없이 바로 넘기고, 약속과 다른 `deviceId` 답은 값 대신 모양만 콘솔에 남긴다. `device_id` 가 UUID 로 남는 경우(옛 앱, 그리고 앱 안에서 아직 로그인한 적이 없을 때의 받기 전 제출 · 가입 먼저)를 적었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 설치형 앱 안에서는 로그인의 `deviceIdentifier` 로 쿠키 UUID 대신 앱이 주는 기기 식별자(해시, 브리지 `deviceId`)를 쓰고 `device_id` 쿠키에도 남긴다(계획 결정 9).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 급여명세서 PDF 받기가 실패하면 글자 응답 대신 명세서 상세로 돌려보내 안내를 띄운다(계약서 파일 받기와 같다). 받기 링크에서 `download` 속성을 뺐다. `native-bridge.ts` 실패 종류 주석을 strict 대기에 맞췄다(재영 #91 머지 댓글).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 퇴직 근무지 신고 정보: 보관 기간(퇴직 후 3년)이 지나 api 가 `expired: true` 를 주면 빈 상태를 「신고 정보 보관 기간이 지났습니다」 · 「퇴직 후 3년이 지나 이 근무지의 신고 정보를 보관하지 않습니다.」로 보인다(B안, 2026-11-24 재영 · WHALEERP-772, `taxProfileEmptyOf`). 넣은 적 없는 근무지는 「입력한 신고 정보가 없습니다」 그대로. `api-types.d.ts` 다시 생성(api trapinch).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 급여명세서 상세의 4대보험 공제 줄을 근로계약서 가입 체크대로만 보인다(WHALEERP-756, 2026-11-20 김지영): `isItemShown` 이 api 상세 `isHealthPensionInsured` · `isEmploymentInjuryInsured` 를 받아 국민연금 · 건강보험 · 장기요양보험 / 고용보험을 가린다(관리자 화면 · api PDF 와 같은 규칙) — 미가입이어도 0 아닌 금액이 든 줄은 보인다(2026-11-24 사용자 결정). `api-types.d.ts` 를 다시 만들었고, 그사이 api 에서 필수가 된 `storeIsHq` 를 시험 고정값 둘(출퇴근 · TO-DO)에 넣었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 회원 탈퇴 화면 `/me/withdrawal` 을 더하고(재직 중이면 퇴직 처리 요청 안내, 현재 비밀번호 확인 뒤 탈퇴, 성공하면 `/login?withdrawn=1`) 내 정보에 「회원 탈퇴」 링크를 두었다(WHALEERP-770). 탈퇴 성공 때 아이디 저장 쿠키도 지운다(1차 리뷰). [탈퇴] 는 확인 시트를 거쳐 제출한다(노영주 결정).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 머리줄 통일(`StoreHeader` · `TitleHeader`, 근무 화면 근무지 카드 삭제, 출퇴근 화면 근무지는 보이기만), 근무지 고르기 시트 줄 모양, 출퇴근 현황 기간별(범위 달력 · 기간 요약 · 주 줄 펼침 · 미출근/미기록 · 예정 없음), 홈 「근로 · 휴게」 · 예정 없는 날 카드, 알림에서 연 화면의 뒤로 가기(`from=notifications`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 내 근무지의 퇴직한 근무지 카드에도 신고정보 · 계좌 · 근로계약서 · 급여명세서 세 칸(재직 카드와 같은 링크, 「미입력」 꼬리표 없음)을 두고, 퇴직한 근무지의 신고 정보는 조회만(api `editable: false` · PUT 409 `STAFF_RETIRED`) — `editable === false` 일 때만(옛 api 와 섞여도 재직 근무지는 막지 않는다), 고치기 · 입력 버튼 없이 「퇴직한 근무지라 신고 정보는 조회만 할 수 있습니다.」(WHALEERP-765). `edit` · `new` 는 보기 화면으로 돌려보내고 서버 액션도 PUT 하지 않는다. `api-types.d.ts` 를 다시 만들어 먼저 들어간 api 의 `storeIsHq` 등도 함께 들어왔다(시험 고정값 두 곳에 `storeIsHq: false`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 루트 레이아웃 `<head>` 에 브리지 준비 이벤트를 듣는 인라인 스크립트를 넣어, 출퇴근 화면 코드가 불러와지기 전에 지나간 이벤트도 준비로 본다(PR #91 pr-agent 재리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 준비 이벤트를 받은 브리지를 기억해, 다시 시도로 연결된 직후 출퇴근 버튼이 다시 not-ready 가 되지 않게 했다(PR #91 pr-agent 재리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — PR #91 pr-agent 리뷰 반영: 출퇴근 위치 읽기도 준비된 브리지만 쓰고(strict 두 번, 아니면 다시 시도), 위치를 보지 않는 출퇴근은 다시 시도로 가리지 않으며, 약속 어긋남 기록 실패 때 예외 메시지 대신 고정 표식만 남긴다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 「다시 시도」가 strict 로 기다리는지와 약속 어긋남 기록이 실패해도 원본(좌표)을 남기지 않는지를 테스트로 고정했다. strict 로 떨어진 브리지는 「브리지 없음」이 아니라 「준비 표시 없음」으로 남긴다(PR 전 코드리뷰 2라운드).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 「다시 시도」는 출근 읽기처럼 두 번까지 기다리고, 반쯤 준비된 브리지(Android 준비 표시 없음)는 연결됨으로 보지 않는다. 위치를 쓸 수 없는 상태(동의 없음 · 일시 중지)면 다시 시도 버튼도 끈다. 약속 어긋남 기록을 만들다 예외가 나도 위치 읽기 결과는 그대로 둔다(PR 전 코드리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 루트 `viewport` 에 `viewportFit: "cover"` · `themeColor` 를 넣어 `env(safe-area-inset-*)` 여백이 동작하게 했다(mobile-app webview-plan 1절).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 앱 연결이 잠깐 안 됐을 때(not-ready) 출근 · 퇴근 버튼 대신 「다시 시도」를 두고, 앱 연결만 다시 확인해 되면 원래 버튼으로 돌아간다(2026-11-24 창수).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 앱 안 출퇴근에서 브리지가 늦으면 한 번 더 기다리고, 앱 고장 안내를 까닭(not-ready · forbidden · mismatch)마다 나눠 일시 장애는 「다시 눌러 주세요 · 관리자에게 출퇴근 등록 요청」으로 안내한다. `measureLocation` 약속 어긋남은 좌표 없이 어긋난 칸 이름만 콘솔에 남긴다(2026-11-23 창수 결정, 재영 #90 리뷰).

## 2026-11-23
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 출퇴근 버튼에서 위치 읽음을 남기는 요청이 예외로 끝나면 「위치를 확인할 수 없음」이 아니라 요청 실패로 안내한다(PR #90 pr-agent 리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 앱 안인데 브리지가 없으면 출퇴근 위치를 브라우저로 넘기지 않고 앱 고장(broken)으로 본다. 브리지는 있는데 `measureLocation` 을 모르는 옛 앱만 브라우저 위치로 넘긴다(PR #90 pr-agent 리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 앱 위치가 10분보다 오래됐으면 출퇴근 판정에 쓰지 않고 「읽지 못함」으로 본다(`MAX_LOCATION_AGE_SECONDS`). 앱 답의 좌표 범위 · 위치 나이도 검사한다(PR #90 pr-agent 리뷰).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 출퇴근 위치를 설치형 앱 안에서는 브리지 `measureLocation` 으로 받아 모의 위치를 실제로 판정한다(계획 결정 8, `src/lib/device-location.ts`). 앱이 실패 · 거부로 답하면 브라우저로 넘어가지 않고, 약속 어긋남 · 거절은 업데이트 · 관리자 문의 안내를 따로 보인다.

## 2026-11-20
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 정돈 시안 후속: 화면 위 여백 20(근로계약서 12), `WorkplaceBox` 상자 없는 머리 줄, 근로계약서 상세 요약 카드 · 상태 안내 줄 · `InfoGroup`(사업주 → 근로자) · 전화 · 사업자등록번호 하이픈, 목록 이름 칸 76, 근무 화면 근무지 카드, 「근무정보 제공 동의」 이름 · 시트(표준 항목 이름, v1.0 유지), 명사형 자리표시, 외곽선 [조회], 「출퇴근하기 ›」 알약, 현재 비밀번호 불일치 판정(`isCurrentPasswordMismatch`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 내 정보 정돈 시안(⑬) 반영: 프로필 카드(이름 · 생년월일 | 휴대전화), 줄 상자(아이디(이메일) · 주소 펼침 편집 · 비밀번호 변경), 내 근무지 묶음과 「새 근무지 초대 N건」 줄, 출퇴근 위치정보 이용 동의 · 근무정보 제공 동의 묶음(배지 · 일시 줄 · 가로 글자 버튼 · 상태별 안내), 로그아웃 아이콘 버튼. 화면의 「사업자 제공 동의」 이름을 「근무정보 제공 동의」로 통일(동의 본문 · 요약은 그대로).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 정돈 시안 반영: 근무지 추가 확인 · 완료(C안), 요청 시트 · 홈 서명 요청 시트 · 내 근무지 · 급여 빈 화면 · 주소 검색(A안), 급여명세서 카드형, 신고 정보 다시 입력(B안), 등록된 신고 정보(근무지 상자 · 점 목록 · 개인정보 보호 묶음), 근로계약서 목록(근무지 상자 · 진행 중 / 지난 묶음) · 출퇴근 현황 알약 버튼 · 둥근 시계 · 근무 중 카드(출근 시각 강조 · 범례) · 퇴근 완료(체크 · 큰 제목 · 기록 상자). 공통 `SubLine` 을 더하고 「소속 근무지」를 「내 근무지」로, 수집 · 위탁 보관 문구를 한 곳으로 모았다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 정돈 시안에 맞춰 문서를 정돈했다(pr-review-toolkit 주석 리뷰): 근무지 추가 요청 · 서명 요청 팝업의 머리말 · 제목 · 줄(`popupSummary` · `popupDeadline`)과 「근로계약서 서명하기」 · 「나중에 하기」, 근로계약서 목록 두 묶음 · 근무지 상자, 출퇴근 근무 중 · 퇴근 완료 화면, 화면 이름 「내 근무지」.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약서 알림(서명 요청 등)을 누르면 계약 상세 `/contracts/{contractId}` 로 연다(WHALEERP-741). 계약 화면(#146)이 없던 때의 「열 수 없습니다」가 남아 서명을 마친 계약뿐 아니라 모든 계약 알림이 막혀 있었다. 계약 알림은 지금 근무지를 바꾸지 않는다(서명 전 · 퇴직 소속이면 첫 소속으로 돌아가는 것을 막음).

## 2026-11-19
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 가입 단계 막대 번호에서 막대가 없는 「초대 확인」을 뺐다(코드 1 / 3 → 2 / 3, 링크 1 / 2, 재영 리뷰 #81). 데모 join 의 번호도 같이 고치고 `docs/demo` 를 다시 만들었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 데모에 없고 실제 상황도 알리지 않는 앱 문구를 뺐다: 로그인 「다시 오셨네요」 · 설명(제목은 화면 낭독기에만 「로그인」, 만료 안내는 둠), 초대 확인 단계 막대, 주소 검색 시트 설명, 소속 추가 확인 본문의 「거절해도…」(거절 시트에 있음), 홈 이번 주 「N일 · H시간 근무 예정」, 출퇴근 근무지 카드의 지도 안내와 같은 줄, 근로계약 목록 묶음 제목, 신고 정보 고치기의 주민등록번호 도움말(데모 기본 문구로).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약서 상세: 사업주 정보 묶음 제목 「사용자(근무지)」 → 「사업주(근무지)」(계약서 본문 · PDF · 서명 불가 안내와 같은 말 — 「관리자」는 문의할 근무지 관리자라 쓰지 않는다, 2026-11-19 사용자 결정).

## 2026-11-18
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약서 상세: api #301 에 맞춰 `employerMissing` → `storeNotOperating`(근무지 미운영 · 폐점 · 사업주 정보 없음 — 날인 409 `STORE_NOT_OPERATING`). 안내는 「근무지가 운영 중이 아니거나 사업주 정보가 없어 지금은 서명할 수 없습니다」, 버튼 줄은 그대로 두지 않는다. api 타입을 api main(05f18623) 기준으로 다시 만들었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — #77 재영 리뷰 후속: 소속 추가 · 사업자 제공 다시 동의 팝업 닫기도 「나중에」, 위치정보 동의 거부 화면에 「내 정보에서 관리」, 가입 필수 표시 `*` 를 화면 낭독기에 숨기고 「필수」로 읽힘(`RequiredMark`). 「수행 예정」은 데모대로 두고, 홈 TO-DO 는 미완료만 보여 「완료됨」이 나올 자리가 없어 그대로 둔다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 최종 게이트 반영: 실제 동작과 다른 데모 문구 셋을 뺐다 — 주소 검색 시트의 「그대로 저장되며」 안내, 출퇴근 카드의 「누를 때 매장 안인지 확인합니다」(원래 「누르면 위치를 확인합니다」), 비밀번호 「3가지 이상」 줄은 3가지일 때만 맞음이고 2가지 + 10자는 「2가지만 …」 줄이 맞음.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 데모 맞춤 PR 리뷰 반영: 가입 완료의 생년월일 안내는 그 줄이 있을 때만, 서명 화면 처리 중 버튼은 원래대로(「거절하기」를 띄우지 않음), 소속 추가 거절 시트에 「함께 온 근로계약서는 거절로 닫힙니다」를 다시 둔다(실제 결과).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 직원 앱 문구 · 화면을 데모(docs/demo)에 맞췄다(사용자 결정: 데모가 맞다). 로그인 잠금(경고 판 · 주 버튼 「비밀번호 재설정」) · 새 비밀번호 조건 줄 · 가입(필수 `*` · 「상세주소」 · 완료 화면 이름 · 생년월일 · 근무지) · 「근무 정보」 · TO-DO(「공유」 · 「완료됨」 칩, 상세 「수행 예정」 · 「상태」 · 공유 안내 · 닫기 「확인」, 「○○이 …에 완료했습니다」) · 근무 없는 달 빈 상태 · 홈 서명 요청 팝업 「나중에」 · 근로계약 점 표기 날짜(오늘 · 내일만 시각) · 받은 날 · 출퇴근(완료 화면 머리줄 없음 · 일시 중지 시각 · 반경 밖 「매장 범위 밖에서 퇴근했습니다」) · 위치정보 동의 카드(철회 · 다시 동의 필요면 큰 「다시 동의하기」) · 「현재 비밀번호」 · 알림 읽음 점 버튼 · 톱니 설정 · 공용 `BottomSheet` description(ReactNode · 줄바꿈 · `<strong>`) · `ReadOnlyField` placeholder. 옛 결정이 바뀐 곳은 「2026-11-18 데모 기준으로 바꿈」으로 적었다. 실제 동작과 어긋날 수 있는 데모 문구(고정 대기 시간 · 끝난 초대 · 시간 초과 · 계약서 도착 · TO-DO 진행 중 · 발송 완료 배지 · 신고 정보 안내)는 그대로 둠.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약서 상세: api `employerMissing`(근무지 점포의 대표자 · 사업자등록번호가 없어 날인 409 `EMPLOYER_INFO_MISSING`, api #300)이면 본인 대조 안내 대신 「근로계약서의 사용자(사업주) 정보가 비어 있어 지금은 서명할 수 없습니다」 · 관리자 문의 안내만 보이고 버튼 줄은 두지 않는다(사용자 결정). 까닭을 모르는 서명 불가는 「지금은 서명할 수 없는 계약서입니다」. api 타입을 api main(d56c4191) 기준으로 다시 만들었다.

## 2026-11-17
* **Update**: 유저플로우 원본을 명세 보관소 WHALE 의 유저플로우 항목(UF-)으로 옮겼다(2026-11-17 재영). `docs/flow/index.html` 맨 위에 안내 띠(명세 보관소 링크)를 넣고, `docs/flow` 의 각 장은 옮기기 전 기록으로 남겨 더 고치지 않는다. okf 에 `docs/flow` 를 원본으로 적은 곳은 없었다.

## 2026-11-16
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 폭 상한 해제 후속(PR #74 리뷰): 근로계약 서명란만 430px 로 묶고, 출퇴근 지도가 폭이 바뀌면 다시 맞추게 했다.

## 2026-11-13
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 화면 틀 폭: `(auth)` · `(app)` 레이아웃의 `max-w-[430px]` 를 걷어 폴더블(Fold · Duo)에서도 화면 폭을 채우게 했다.

## 2026-11-12
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 직원 앱 문구 정리 · 근로계약서 · 신고 정보 · 급여명세서 · 알림 · 내 정보(WHALEERP-670, 「직원 근무 앱 문구 변경 내역」 확정 요청): 앱을 데모의 수정 문구에 맞추고 합쇼체 · 용어(입력하다 · 근무지 · 서명 · 사업자 제공 동의 · 일시 중지)를 통일했다. 정책으로 되돌린 줄 · 공용 부품(비밀번호 칸 · BottomSheet · 사업자 제공 동의 요약) · api 문구는 그대로, 날짜는 내 정보 · 신고 정보 「2026년 9월 12일」 표기를 유지하고 급여 처리 내역 시각만 「9월 10일 09:12」로. 신고 정보 안내의 「근로계약이 완료되었습니다」는 서명 완료 화면에서 넘어왔을 때만(`?from=sign`).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 직원 앱 문구 정리 · 홈 · 근무 정보 · 출퇴근 · 출퇴근 현황(WHALEERP-669, 「직원 근무 앱 문구 변경 내역」 확정 요청): 앱을 데모의 수정 문구에 맞추고 합쇼체 · 용어(입력하다 · 근무지 · 서명 · 사업자 제공 동의 · 일시 중지)를 통일했다. 정책으로 되돌린 줄 · 공용 부품(비밀번호 칸 · BottomSheet · 사업자 제공 동의 요약) · api 문구는 그대로. 날짜는 공통 기준 「9월 10일 (목)」으로(`dayTitle`), 「근무가 종료되었습니다」는 퇴직한 소속이 있을 때만 보이고 그 밖(가입 직후 · 계약 전)은 「연결된 근무지가 없습니다」(홈 머리줄은 「근무 종료」 · 「연결된 근무지 없음」).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 직원 앱 문구 정리 · 로그인 · 가입(WHALEERP-668, 「직원 근무 앱 문구 변경 내역」 확정 요청): 앱을 데모의 수정 문구에 맞추고 합쇼체 · 용어(입력하다 · 근무지 · 서명 · 사업자 제공 동의 · 일시 중지)를 통일했다. 가입 · 이메일 찾기 검증 문구는 「입력해 주세요」와 숫자만 쓰는 예시(19990412 · 01012345678)로, 횟수 잠금 안내는 「잠시 뒤 다시 시도」로, 근무지 이름 뒤 조사는 받침에 따라(모르면 「이(가)」) 붙인다. 정책으로 되돌린 줄 · 공용 부품(비밀번호 칸 · BottomSheet · 사업자 제공 동의 요약) · api 문구 · 날짜 표기는 그대로.

## 2026-11-11
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 목업 tax 근거 칸의 옛 명세 인용(「암호화 저장·마스킹 노출」)을 Manyfast 지금 원문으로 바꿨다. 「근로계약서 입력 항목과 계약 조건」 비즈니스 규칙 두 줄과 「근무지별 신고 정보 조회와 수정」의 급여 계좌 한 줄이고, 라벨은 명세 이름으로 적었다. 데모 · 앱은 그대로다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 신고 정보 안내 문구를 운영 정책 TAX-07에 맞췄다. 관리자에게 가려 보이는 것은 주민등록번호뿐이고, 급여 계좌는 급여 이체에 쓰도록 그대로 보인다. 처음 넣기 안내(`…/tax-profile/new`)와 등록된 값 화면(`…/tax-profile`)을 함께 고쳤고, 데모 tax와 목업 tax의 안내 · 설계 메모도 같은 뜻으로 맞췄다. 동작과 api는 그대로다.

## 2026-11-10
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약서 상세 본문을 api 조항 템플릿(`articles`)으로 그린다(WHALEERP-661). 앱이 제1~10조 문장을 조립하던 코드와 그것만 쓰던 규칙 함수(`weekdayRows` · `hoursText` · `weeklyHours` · `wonText` · `payDayText` · `probationText` · `insuredText` · `monthlyHourRows`)와 테스트를 걷고, 첫 TEXT 를 제목 뒤에 잇는 규칙 `articleLayout` 과 테스트를 더했다. 상세가 더 쓰지 않는 enum 조회(Weekday · PayMonth · PayMethod)를 뺐다. 리뷰 반영: 표 캡션은 조항 제목, 목록 key 는 순서, 조항이 비어 오면 안내만 보이고 서명 버튼을 열지 않으며 서명 화면도 상세로 돌려보낸다(`bodyMissing`). 표 정렬은 줄마다 칸 수로. 템플릿 문구를 바꾸면 서명한 계약의 앱 본문이 PDF 와 달라지는 점을 적었다(서명 때 조항 저장은 api 후속). 이제 앱 본문과 보낸 원본 · 처리 완료본 PDF 가 같은 문장이다(서명 뒤 점포명이 바뀐 계약 · 직무가 빈 옛 계약 · 주휴일이 빈 옛 계약 포함).

## 2026-11-09
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약 상태 이름을 바꿨다(WHALEERP-659, api enum 한글: 작성 중 · 서명 요청 전 · 직원 서명 대기 · 직원 수정 요청 · 서명 완료 · 서명 거절 · 계약 기간 만료 · 계약 종료). 직원 앱은 `phaseLabel` 에서 직원 서명 대기 → 「서명 대기」, 직원 수정 요청 → 「수정 요청」으로 덮어쓰고 서명 거절은 「거절」 그대로다. 화면 문구도 맞췄다: 출퇴근 안내 「서명 완료된 근로계약」, 소속 추가 거절의 계약서는 「거절로 닫힘」, 소속 추가 완료의 「날인」 → 「서명」(안내 둘 · 버튼). 서명 기한이 지난 설명 문장은 그대로 둔다. 데모 contract · home · check-in 라벨도 같은 표기로 고쳤다(docs/mockup 은 쟁점 기록용이라 그대로).

## 2026-10-30
* **Update**: main 병합(staff aerodactyl, main #59 까지): okf 충돌은 양쪽 기록을 살렸다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 가입 · 근무지 추가 · 소속 추가 수락의 사업자 제공 동의 칸에 요약 한 문장은 두고 「내용 보기」를 더해, 내 정보 카드와 같은 전문(받는 자 · 항목 · 목적 · 보유 기간 · 거부할 권리)을 시트로 보인다(WHALEERP-137 후속, ATT-30 · ATT-8 v257). 전문은 `_components/hq-sharing-terms.tsx` 하나로 같이 쓴다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 근로계약 수정 요청에 사유(필수 한 줄 · 100자)를 받고, 근로계약서 거절 · 소속 추가 거절은 사유 없이 확인만 한다(WHALEERP-635). `ReasonSheet` 삭제.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 출퇴근 등록 화면의 계약 미체결 시트가 홈으로 보내던 것을 걷고, 데모 nocontract 처럼 서명 대기 경고판(건수 · 남은 기한, 7일 이내면 기한 글자만 강조)과 [계약서 서명하기]로 그 계약서에 잇는다(WHALEERP-146, `checkInSignWaitingOf`). 리뷰: 출근을 누른 뒤 api 가 막았으면 그 응답의 계약 ID 로, 목록에서 서명 대기를 못 찾아도 api 가 지목한 계약으로 잇는다. 기한이 없으면 「서명을 기다립니다」. 막은 계약 주소는 `blockedContractHref` 하나로. code-review: 서명할 수 있는 카드를 api 가 지목한 계약보다 앞세우고(종이 계약 상세로 보내지 않게), 재리뷰: 막힌 뒤 액션이 화면을 다시 받아 경고판 값이 가장 새 값이라 버튼도 그것을 앞세운다(`nocontractHref`, 출근 등록 응답의 계약은 그 값이 없을 때만).

## 2026-10-29
* **Update**: main 병합(staff weezing, main #56 · #57 까지): 소속 추가 수락 결과는 main 의 계약 ID(`contractIds`)에 이 브랜치의 동의 못 남김(`hqNotRecorded`)을 더해 합쳤고, okf 충돌은 양쪽 기록을 살렸다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — staff #58 code-review: 문구 버전 409 는 api code `HQ_SHARING_TERMS_CHANGED` 로 가르고(사유 글자로 가르지 않음), 그 409 뒤 홈 다시 동의 팝업은 이 탭에서 다시 띄우지 않는다(번들 문구로는 다시 눌러도 같다). 버전 없는 예전 화면의 동의는 「새로 고친 뒤 다시 동의」 안내. 세 폼의 동의 본문은 `hqSharingConsentBody`, 「남기지 못함」 판정은 `consentNotRecorded` 하나로.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 137 후속 3번 pr-review: 동의 요약의 조사를 흐름마다 맞추고(「가입와」 → 「가입과」, 근무지 추가는 「근무지 추가와」), 완료 화면 쿼리는 `hqNotRecordedParams`(false 일 때만)로 만들어 테스트했다. api 타입의 버전 칸 설명을 「빠지면 남기지 않음」으로 맞췄다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 137 후속 3번 리뷰: 사업자 제공 동의 버전은 서버 상수가 아니라 화면이 그린 버전을 싣는다(카드 · 팝업은 액션 인자, 가입 · 수락 폼은 숨은 칸). 가입 · 수락 체크 칸 아래 요약을 `hq-sharing-terms.ts` 로 옮겨 같은 버전으로 묶었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-137 후속(ATT-30 v252 · v253, 2026-10-29 재영): 사업자 제공 동의 네 곳(내 정보 카드 · 홈 다시 동의 팝업 · 가입 · 근무지 추가 · 소속 추가 수락)이 본 문구 버전을 싣는다. 다시 동의의 409 는 api 사유(새로 고침 안내)를 보이고, 가입 · 수락은 동의가 남지 않아도(`hqSharingConsentRecorded` false) 마치고 완료 화면이 다시 동의하라고 안내한다(주소 `hq=not-recorded`). api 타입은 api koffing 기준으로 이 변경 줄만 다시 만들었다.
* **Update**: main 병합(staff dodrio, main #57 까지): okf 충돌은 양쪽 기록을 살렸다.
* **Update**: main 병합(staff dodrio, main #55 까지): okf/log 충돌은 양쪽 기록을 살렸고, [Whale ERP Staff](/whale-erp-staff.md) 충돌은 소속 추가 완료 설명(「계약서 날인하러 가기」 · `contractIds`)은 이 브랜치 것을, 홈 서명 대기 카드 설명은 main 것을 합쳤다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — staff #56 code-review: 소속 추가 완료의 「계약서 날인하러 가기」가 내 계약 목록에서 찾은 근무지로 `?store=` 를 붙이고, 버튼은 `replace` · `nav-forward`, 겹친 계약 ID 는 하나로, 안내 · 버튼 조건을 `contractHref` 하나로 묶었다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 소속 추가 완료 화면(WHALEERP-144)의 「계약 화면(#146)이 없어 홈으로」 안내를 걷고, 수락 응답의 `contractIds` 를 결과 주소에 실어(`contractIds=`, 계약 수 `contracts=` 대신) 「계약서 날인하러 가기」로 그 계약서(여럿이면 목록)에 보낸다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — WHALEERP-137 후속(ATT-30 v252, 2026-10-29 재영): 홈에 사업자 제공 다시 동의 팝업(서명 요청 → 소속 추가 요청 다음, 앱을 새로 열거나 돌아올 때 다시)과 내 정보 위치정보 카드의 「다시 동의 필요」 · 다시 동의를 더했다. 동의 내용 줄은 `hq-sharing-terms.ts` 로 옮겨 카드 · 팝업이 같이 쓴다.
* **Update**: 홈 서명 대기 카드(WHALEERP-146 후속) — 서명을 기다리는 전자계약을 기한이 급한 순으로, 근무지가 없으면 「서명할 근로계약서」 묶음. 7일 이내면 기한 글자만 강조. 계약 목록은 팝업과 한 번만 받는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — staff #53 리뷰: 소속 목록을 못 받았을 때 사업자 제공 동의 카드는 동의 기록(동의 중 · 철회함)이 있으면 보인다(`hasHqSharingRecord`) — 다시 동의 필요일 때만 보이면 다시 동의 · 철회에 성공하는 순간 카드와 토스트가 사라졌다.
* **Update**: [Whale ERP Staff](/whale-erp-staff.md) — 내 정보 사업자(본사) 제공 동의 카드가 `needsReconsent` 를 본다(ATT-30, api #183 후속): 옛 문구 버전에 동의했으면 배지 「다시 동의 필요」 · 「다시 동의하기」 · 내용 시트의 「동의합니다」로 새 버전에 동의(`hqSharingView`). 출근 화면의 동의 시트와 같은 기준.
* **Update**: 근무지 추가 완료의 「근로계약서 보기」가 api #195 의 수락 응답 `storeId` 로 그 근무지 계약서만 연다(액션이 `?store=` 로 넘김). api 타입을 api main 기준으로 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #40 후속 리뷰 — 근무지 추가 완료 화면의 「근로계약서 화면 준비 중」 안내를 빼고 「근로계약서 보기」(`/contracts`)로 잇는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: main 병합(#42 · #44 · #47 · #48 · #49 머지분) — 소속 근무지의 근로계약서 버튼은 #44 대로 그 근무지 계약서로 가고(퇴직 근무지는 버튼 없음 그대로), 문서 병합에서 겹쳐 들어간 `src/app/(app)/` · `affiliations/` · `contracts/` 설명 줄과 2026-10-28 머리를 하나씩으로 합쳤다(양쪽 내용 모두 살림) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #42 리뷰 반영 — 신고 정보 처음 넣기에서 이미 낸 신고 정보가 있으면(응답이 끊긴 앞 제출 · 다른 기기) 완료 대신 안내와 보기 링크를 보인다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #44 리뷰 반영 — 목록의 날인 기한은 오늘 · 내일이면 시각까지 보이고, 받기 404 도 `logUnexpected` 로 남긴다 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-28
* **Update**: main 병합(#38 머지 뒤) — 소속 근무지 「확인을 기다리는 요청」을 가입 초대(604)와 소속 추가 · 복귀 확인(144)을 한 칸에 받은 때 최신순으로 합쳤다(`pendingRequestRows`, 데모 ME-8 줄 모양). 내 정보 「요청 N건」도 둘을 더해 센다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 소속 근무지의 받은 초대 · 퇴직 표시를 재영이 맞춘 데모 ME-8(staff #43)에 맞췄다 — 요청 줄은 점포 · 「고용 형태 · 9월 2일 (수) 받음 / 만료일 만료」 · 「가입 초대」 배지, 아래 「소속 근무지」 제목, 퇴직은 대기색 「퇴직」 · 「–」 기간(`kstMonthDayLabel`) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 가입한 직원이 받은 초대를 소속 근무지에서 수락(WHALEERP-604) — 맨 위 「확인을 기다리는 요청」(받은 때 최신순) → `/me/invitations/[invitationId]` 확인 · 완료, 퇴직한 근무지도 보임, 로그인한 채 연 초대 링크 · 「이미 계정이 있습니다」 로그인 뒤는 소속 근무지로. 초대 코드 입력은 두지 않는다(2026-10-28 김민식) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: #49 재리뷰 반영 — 팝업 조회는 `Promise.all`(결함은 홈 오류로), 「앱을 다시 엶」은 홈 팝업이 홈에 있을 때 홈을 먼저 다시 받은 뒤 기억을 지움, 보던 시트는 서명 · 소속 추가 모두 유지하고 닫힘 애니메이션 뒤 다음 시트, 팝업 링크에 `?store=`, 「다음에 하기」 판정은 `popup-memory.ts` 의 공용 함수 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #49 리뷰 반영 — 서명 요청 팝업은 데모처럼 계약서 상세로 보낸다. 「다음에 하기」는 부분집합 판정(줄면 그대로), 10분 백그라운드 뒤에는 홈을 다시 받아 띄운다. 두 팝업은 `home-popups.tsx` 한 곳에서 한 번에 하나(보던 소속 추가 시트는 닫지 않음), 조회는 `allSettled`. 판정은 의존 없는 `sign-request-seen.ts` 로 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 148 PR 전 리뷰 반영 — 서명 요청 팝업은 백그라운드에서 10분 넘게 숨었다 다시 보이면 「다음에 하기」 기억을 지워 다시 뜬다(HOME-4 해석, 소속 추가 요청 팝업은 그대로). 고용 형태 enum 은 서명 요청이 있을 때만, 목록 4xx 는 남긴다. 기한 줄은 `deadlineValue` 로 상세와 같은 규칙. 데모와 다른 점을 적었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 서명 요청 팝업(WHALEERP-148)을 홈에 더했다 — 서명을 기다리는 전자계약 가운데 기한이 가장 급한 것을 띄워 서명 화면으로, 「다음에 하기」는 이 탭에만 기억(HOME-4). 소속 추가 요청 팝업과는 한 번에 하나(서명 요청 먼저). 팝업 기억은 `popup-memory.ts` 로 함께 쓴다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #48 리뷰 반영 — 제9조를 146 문구로 되돌렸다(본문을 템플릿으로 그려 이미 서명한 계약까지 바뀌어 보이므로, 받기 문장은 조항 템플릿 131 때). 내보내기는 상세에 `<a>` 로 바로 두고, 302 뒤 저장소 오류는 앱이 잡지 못하는 점 · iOS 홈 화면 앱은 실기기 확인이 필요한 점을 적었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 149 PR 전 리뷰 반영 — 화면에 쓰이지 않는 문서 종류 한글 예외를 뺐고, 내보내기 링크는 공통 `buttonClass` 로 모양만 빌린 `<a>` 다(Link 는 라우트 핸들러를 한 번 더 부른다) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 처리 완료본 내보내기(WHALEERP-149) — 체결 완료 · 종료된 전자계약에 `SIGNED_COPY` 가 있으면 상세에 「계약서 내보내기」(받기 라우트, 공유 시트는 브라우저의 저장 · 공유로 갈음). 계약서 제9조의 내려받기 문장에 조건(처리 완료본이 만들어지면)을 붙여 넣었다(131 조항 템플릿과 맞출 것) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 서명 · 거절 · 수정 요청 액션이 redirect 전에 `revalidatePath("/", "layout")` — 뒤로 가기 라우터 캐시에 서명 전 홈 · 목록 · 상세가 남지 않게(소속 추가 답하기와 같다) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 409 `SIGN_DEADLINE_PASSED` 는 api 문구(「날인 기한」) 대신 화면 문구 「서명 기한이 지났습니다. 근무지 관리자에게 다시 보내 달라고 요청해 주세요」 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 용어집 변경(2026-10-28 재영) — 147 화면 문구의 「날인」을 「서명」으로(버튼은 데모대로 「서명하기」 · 「서명 완료」, 서명 화면 제목 · 완료 화면 · 알림 · 안내 · 오류 문구). 경로 · 식별자 · 주석의 표준 용어는 그대로 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #47 리뷰 반영 — 날인 · 완료 화면까지 `?store=` 를 잇고, 서명란은 크기가 바뀌어도 획을 다시 그려 지우지 않으며 가로챈 획은 잉크까지 지운다. 완료 화면은 이미 낸 신고 정보면 보기 · 홈으로. 상세의 `IdentityField` enum 은 함께 받되 실패해도 상세를 깨지 않는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 본인 대조 항목 한글을 화면 상수표 대신 api enum `IdentityField`(`GET /enums`, api vileplume)로 받는다. 못 받으면 항목 없이 「다른 항목이 있습니다」 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 147 PR 전 리뷰 반영 — 줄여도 큰 서명은 보내지 않고 다시 그리게, 시트를 닫으면 지난 실패 문구를 지움, 가로챈 획(pointercancel)은 그린 것으로 세지 않음, `request` 의 `json` · `form` 을 함께 줄 수 없게 타입으로 막음 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 근로계약서 날인 · 거절 · 수정 요청(WHALEERP-147)을 더했다 — 서명란에 그린 PNG 를 서버 액션이 multipart 로 api 에 넘기고(`request` 의 `form`), 본인 대조가 다르면 날인 대신 수정 요청, 결과를 모르는 실패는 다시 누르면 409 지금 상태로 가른다. 날인 완료 화면에서 신고 정보 처음 넣기(150)로 잇는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 용어집 변경(2026-10-28 재영) — 근로계약 화면의 상태 「거부」를 화면에서 「거절」로 보인다(api enum 한글은 그대로, `phaseLabel`). 근로계약 화면 문구에는 「날인」 · 「본사 제공 동의」 · 「잠시 멈춤」이 없어 바꿀 것이 없었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #44 리뷰 반영 — 날인 가능 · 기한 강조 · 날인 자리를 api `awaitingSignature` 로만 정하고, 날인할 수 없는 서명 대기는 목록 · 상세 모두 만료 · 서명 불가로 처리가 끝난 묶음에 둔다. 받기 실패는 글자 응답 대신 상세로 돌려보내 `?download=` 안내(Alert). 제9조에서 아직 사실이 아닌 「앱에서 처리 완료본을 내려받는다」를 뺐다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 146 PR 전 리뷰 반영 — 날인 기한을 상세는 늘 · 목록은 당일이면 시각까지 보이고(기한은 발송 시각 + 30일 그 시각), 번호 가리기 · 근로시간 소수 한 자리 · 수습 감액 없음 문구를 맞췄다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 근로계약서 조회 `/contracts` · `/contracts/[contractId]`(WHALEERP-146)를 더했다 — 전자계약은 조항 열 가지와 요일별 소정근로시간 표를 화면에 그리고, 종이 계약은 올라온 날인본 · 임금계약서와 「받기」(라우트가 api 의 300초 서명 주소로 302, 401 은 로그인), 처리가 끝난 계약은 읽기 전용, 기한 7일 이내 강조. 소속 근무지의 「근로계약서」 버튼을 열어 그 근무지 계약서만 보이게 했다. api 타입을 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 신고 정보 처음 넣기(WHALEERP-150) — `…/tax-profile/new` 안내 · 입력 · 완료, 보기 화면 미제출 상태의 「신고 정보 넣기」 — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: api #185 머지 블로커에 맞춤 — 위치정보 동의 요청에 `termsVersion` 을 null 까지 늘 싣는다(api 가 칸을 필수로 바꿨다) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: main 병합(dewgong, main #38 소속 추가 확인까지) — okf 충돌은 양쪽 기록을 살렸다(출퇴근 줄은 이쪽, 소속 추가 확인 줄 · 출처는 main) — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: PR #45 머지 블로커(⑥ 3차) — 위치정보 동의는 시트에 보인 약관 버전(`termsVersion`)을 함께 보낸다(출퇴근 · 내 정보). 시트를 연 사이 api 가 약관을 바꿨으면 api #185 가 409 로 거절하고 다시 받은 화면이 새 문구를 보인다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: PR #45 머지 블로커(⑥ 재리뷰) — 위치정보 동의 시트 문구 · 표를 시행 중인 약관 버전으로 나눈다(v1.1 미만이면 v1.0 문구). api 가 동의를 시행 중인 버전으로 기록하므로, 배포 사이 · 롤백에 보인 고지와 기록이 어긋나지 않게 — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: PR #45 머지 블로커 — 탭 진입 때 읽기 · 카카오 지도의 내 위치를 시행 중인 위치정보 약관이 v1.1 이상일 때만 켠다(`termsCoverMap`, 테스트). api 가 v1.1 을 시행하기 전(배포 순서 · 롤백)에는 v1.0 동의로 하지 않고 버튼 때만 읽고 지도는 근무지만 그린다. 배포는 이 앱 먼저 → api #185 마이그레이션 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 출퇴근 등록 — 지도를 카카오 지도로 바꿨다(근무지 핀 · 반경 원 · 내 위치, 키가 없거나 불러오지 못하면 그림이나 빈 자리). 재영 답(2026-10-28, 운영 정책 v229) 반영 — 출퇴근 탭에 들어오면 위치 읽음을 남기고 위치를 읽어 지도에 보여 주고, 판정은 버튼을 누를 때 다시 읽어 정한다(ATT-22). 카카오에 대략적인 위치가 전달된다(ATT-05) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 재영 답(2026-10-28) 반영 — 위치정보 동의 시트 문구를 탭 진입 때 읽기 · 지도 표시 · 카카오에 대략적인 위치 전달로 고치고, 표에 「전달하는 곳: 카카오」를 더했다. 약관 버전은 api 가 올려 기존 동의자에게 다시 받는다(ATT-23) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: #38 에 main 병합 — okf 양쪽 기록을 살리고, api 타입을 api main(#164 머지 뒤) 기준으로 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-27
* **Update**: f6fafd3 code-review 반영 — 결과 화면의 버튼 줄을 늘 [홈으로] · [요청 목록]으로 두고 목록 조회를 뺐다. 수락 완료의 점포 이름을 가입 완료와 같은 짧은 쿠키(`accepted_store`)로 되살렸다(주소에는 싣지 않음). 무효화는 `revalidatePath("/", "layout")` 하나로, 결과 제목 · 설명은 `contentOf` 하나로 묶고 React `cache` 로 한 번만 읽는다. 팝업 기억은 쓰기 뒤 다시 읽혀야(wrote) 화면 안 값을 비운다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 67192e2 code-review 반영 — 결과 경로에 점포 이름을 싣지 않고(가짜 결과 링크 · 기록 노출) 「소속이 추가되었습니다」로 그린다. 결과로 보낼 때 기록을 바꿔 넣고 확인 · 홈 · 내 정보 · 소속 근무지를 무효화하며, 읽지 못하는 결과 주소는 홈으로 보낸다. 결과마다 문서 title, 「다른 요청 보기」만 Suspense, 본문 틀 · 첫 제목을 `screen-parts.tsx` 로 묶었다. 팝업 기억은 저장소에서 같은 값을 다시 읽을 수 있을 때만 화면 안 값을 비운다. #146 후속 자리를 결과 화면으로 고치고 sources 에 더했다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: #38 Young Joo 리뷰 블로커 반영 — 소속 추가 확인에 답한 뒤 결과를 결과 경로 `/affiliations/done` 으로 보내 그린다. 액션 상태로만 그리면 proxy 의 토큰 갱신(쿠키 씀)이나 하이드레이션 전 제출로 화면이 다시 그려져 결과가 사라졌다. 팝업 기억은 저장소 쓰기가 다시 성공하면 화면 안 값을 비운다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #38 code-review 반영 — 홈 팝업 · 내 정보 배지 · 소속 근무지 요청 줄을 따로 `Suspense` 로 받고, 재직 중 안내는 수락에만, code 없는 404 · 거절의 409 는 다시 누를 수 있는 오류로 남긴다. 팝업 기억은 로그인할 때 지우고, 팝업 줄에 직무를 더했다. 요청 줄을 공통 `AffiliationRequestList` 로 묶고 새 색을 Alert 경고 색으로 맞췄으며 「30일」 고정 문구를 뺐다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 144 리뷰 반영 — 소속 추가 요청 목록은 401 밖의 실패를 모두 null 로 받아 홈 · 내 정보가 깨지지 않고, 팝업은 본 요청의 부분집합이면 닫아 두며 로그아웃하면 기억을 지운다. 이 점포에 재직 중(409)이면 수락만 막고 거절로 닫게 하고, 동의를 묻는 요청은 하이드레이션 전 수락을 막는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 소속 추가 확인 · 복귀 확인(WHALEERP-144, api #164)을 열었다 — `/affiliations` 확인 화면 · 거절 시트, 홈 팝업, 소속 근무지의 요청 줄, 공통 `RequestSheet` · `ReasonSheet`. api 타입을 api growlithe(lima) 기준으로 다시 만들었다. 계약 화면(#146)이 없어 수락 뒤 날인 이동은 후속으로 적었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 출퇴근 현황 — 확인 필요 사유 「근무 12시간 초과」(api `LONG_SHIFT`, 출근부터 12시간 넘은 퇴근, 2026-10-27 재영)의 시트 제목 · 설명을 더했다. api 타입을 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: 출퇴근 등록 — api 의 퇴근 409 `CHECK_OUT_EXPIRED`(출근한 다음 날이 지난 열린 출근)를 「잠시 뒤 다시 시도」가 아니라 api 문구(근무지 관리자에게 퇴근 보정 요청)로 보인다. 화면의 `openCheckIn.isCheckOutExpired` 면 근무 경과 · 퇴근 버튼 대신 「퇴근 등록 기한이 지났습니다」와 관리자 보정 안내를 보이고 위치를 읽지 않으며, 「이미 출근해 있습니다」 시트도 날짜와 보정 안내로 바꾼다. api 타입을 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-26
* **Fix**: 출퇴근 등록 — api 의 위치 읽음 422 `STORE_LOCATION_MISSING` · 400 `LOCATION_READ_REQUIRED`(그사이 근무지 좌표가 지워지거나 생긴 낡은 화면)를 「화면을 다시 받음」으로 처리해, 다시 받은 화면에서 퇴근할 수 있게 했다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: PR #33 머지 블로커 — 근무지 좌표가 없어도 근무 중이면 퇴근 버튼을 열고 위치 없이 퇴근한다(api 가 받는다). 화면을 연 뒤 좌표가 지워져 출근이 422 `STORE_LOCATION_MISSING` 이면 api 문구를 보이고 화면을 다시 받는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 재영 답(2026-10-26 두 번째) 반영 — 출퇴근 현황의 근무 시간 · 연장을 api 값(`totals` · `weeks`, 급여 계산과 같은 규칙)으로. 위치 조작 감지 때 「모의 위치를 끈 뒤 출근을 다시 눌러 주세요」 안내(버튼 없음). 데모 · 목업의 「껐습니다 · 다시 확인」 버튼을 없앴다. api 타입을 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Fix**: 데모 · 목업 대조 결과 반영 — 출퇴근 등록은 위치 읽음(확인자료)을 api 에 먼저 남긴 뒤에 위치를 읽는다(ATT-22, 확인자료 없이 읽는 일이 없게). 출퇴근 현황의 확인 필요 시트에서 같은 날의 수정 이력 · 퇴근 기록 없음을 이어 연다. api 타입을 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 재영 답(2026-10-26) 반영 — 출퇴근 등록은 출근 · 퇴근 버튼을 누를 때만 위치를 읽고 읽을 때마다 위치 읽음(api `POST /me/attendance/location-reads`)을 남긴다(ATT-22). 위치정보 동의 시트 문구를 「반경 밖이면 확인 필요 표시만 남고 관리자 검토 뒤 지웁니다」로(ATT-06). 급여 목업 · 주석의 가산 미적용 연장수당을 1배로(PAY-05). api 타입을 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-23
* **Update**: 출퇴근 현황 확인 필요 시트 제목을 관리자 웹과 같은 「반경 밖 출근 · 퇴근」으로 바꿨다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 출퇴근 현황을 목업 · 데모와 대조해 연필 시트(보정은 바뀐 쪽만, 대신 등록은 시각만), 퇴근 기록 없는 날 막대, 기간별 「조회」 버튼(공통 Button)을 맞췄다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 급여 기본급 · 주휴 · 연장을 api 가 계산하게 되어(WHALEERP-227) 안내 시트 주석과 알려진 한계 문장을 고쳤다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 출퇴근 현황 `/attendance`(WHALEERP-221 · 222, 데모 attendance)를 더했다 — 이번 주 · 기간별 탭, 연필 · 확인 필요 · 퇴근 기록 없음 시트, 출퇴근 등록 머리줄에 현황 버튼. 출퇴근 등록 `/check-in`(214 · 215)도 문서에 적었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 1 · 2차 · PR #26 리뷰 반영 — 신고 정보 고치기 서버 액션이 먼저 조회해 신고 정보가 없으면 저장하지 않고(첫 입력은 150), 값을 고치거나 다시 보내는 동안 지난 서버 오류를 가린다. 주민등록번호 뒷자리 칸을 비밀번호 칸이 아닌 CSS 가림 칸으로 바꿔 브라우저 「비밀번호 저장」을 막고, 503 은 고정 문구, 로그에 api code 를 남긴다. 고치기 폼에 서버 액션 action 을 두어 하이드레이션 전 제출이 GET(원문이 주소에)이 아니라 POST 가 된다(소속 id bind 는 서버 화면으로 옮김 — 클라이언트 bind 는 그 POST 에 서버가 멈췄다). 고치기에 「지금 비밀번호」 확인을 더하고(api 334 후속 `currentPassword` · `CURRENT_PASSWORD_MISMATCH`, 노영주 10-23) api 타입을 api tentacool(machu) 기준으로 다시 만들었다. 주민등록번호 뒷자리 칸의 복사 · 잘라내기 · 끌어 옮기기를 막고, 저장 뒤 보기 조회가 실패해도 `?changed=1` 을 지우고 저장됐다고 알린다(#26 참고) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 신고 정보 「새로 넣기」를 열었다(WHALEERP-333, api 334 `PUT /me/memberships/:staffMemberId/tax-profile`) — `/me/memberships/[staffMemberId]/tax-profile/edit` 에서 주민등록번호만 · 급여 계좌만 · 둘 다 고치고, 신고 정보가 없으면 버튼이 없다(첫 입력은 150). 입력 칸 · 보기 조각을 `src/app/_components/tax-profile-*` 로 나누고 `ApiFailure` 에 본문 `code` 를 더했다 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-22
* **Update**: `getEnum` · `getCodes` 맨 앞에 `connection()` 을 두어 enum · 공통코드를 쓰는 화면(`/me/memberships` 등)을 요청 때 그린다 — 이 조회는 요청 API(쿠키 등)를 쓰지 않아, 같은 화면이 쿠키를 읽어도 그보다 먼저 프리렌더에서 api 를 불러 `API_BASE_URL` 없이 빌드하는 Jenkins 의 `pnpm build` 가 멈췄다(재영 2026-10-22). 캐시(enum 한 시간 · 공통코드 10분)는 그대로 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: #22 재리뷰 후속 — 가입 액션의 로그인 판정을 proxy 와 같은 로그인 흔적(account 쿠키)으로 맞췄다. 갱신을 확인하지 못한 로그인으로 가입해 쿠키를 덮지 않는다. 끝난 접속은 proxy 가 요청 쿠키에서도 지워 가입이 막히지 않는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: #22 리뷰 반영 — 로그인 상태 가입 화면 돌려보내기를 화면 요청(GET)만으로 좁히고 가입 액션이 스스로 세션을 보게 했다. 초대 링크는 토큰이 홈 주소에 남지 않게 액션이 보내고, 갱신을 확인하지 못한 로그인도 막는다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 로그인돼 있으면 가입 화면(`/join` · `/invite`, 가입 완료 빼고)을 홈으로 보낸다 — 로그인한 채로 가입하면 앞 계정 접속을 끊지 않고 쿠키만 덮어서다(#18 리뷰 참고 6, 2026-10-22 김민식) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: #18 리뷰 반영 — 계정 등록에서 만 19세 미만으로 보이는 생년월일은 보내기 전에 한 번 더 확인받고(ACC-22, 재영 2026-10-22), 가입 완료 화면에 넘기는 근무지 이름을 글자 단위로 잘라 이모지 경계 쿠키 오류를 막았다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 진입 · 가입 화면(WHALEERP-141 · 142)을 더했다 — 로그인 화면의 「초대 코드로 가입」 → `/join`(초대 코드 · 30분 잠금) · 초대 링크 `/invite#token=…` → `/join/invitation`(초대 확인) → `/join/signup`(계정 등록) → `/join/done`(가입 완료). 확인한 초대는 쿠키 `invitation`(Path `/join`)로 들고 다니고, 공개 경로에 `/join` · `/invite` 를 더했다. 약관 동의 칸은 api 가 받지 않아 뺐다. 주소 검색 시트와 읽기 전용 칸을 `src/app/_components/` 로 옮겨 내 정보와 같이 쓰고, api 타입을 api main(3e5a224) 기준으로 다시 만들었다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 급여 탭 명세서 목록 순서가 급여 기간 최신순(같은 달이면 받은 날 최신순)으로 바뀌었다(api, PAY-8, 2026-10-22 재영) — 앱 코드는 api 순서를 그대로 써 주석 · 문서만 고쳤다 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-21
* **Update**: 확정 취소된 명세서의 배지 · 안내 이름을 「정정 중」에서 「검토 중」으로 바꿨다(2026-10-21 사용자 결정) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 보낸 뒤 확정을 취소한 명세서를 목록 · 상세에 「정정 중」(연필 아이콘)으로 남기고 금액 · 항목 · 내보내기를 숨긴다(api `correcting`, 2026-10-21 사용자 결정) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR 리뷰 반영 — 안내 시트의 「시스템이 계산」 문단은 출퇴근 연결(WHALEERP-227) 전이라 완성 기준 문구임을 적고, 명세서 번호 검사 테스트를 더했다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 급여 화면을 바뀐 데모(PAY-8 · 9 · 10 · 20)에 맞췄다 — 맨 위 이번 달에 받은 실지급액 합계 카드, 점포 · 연도 필터 칩, 줄마다 점포 · 발송일(api `sentAt`), 처리 이력은 가장 최근 발송 한 줄과 확정 취소만, 다시 발송 안내 삭제, 「발송 완료」 칩은 늘 보인다(사용자 결정). 안내 시트에 맨 위 금액의 기준을 더했다. 기본급 · 주휴수당 · 연장수당의 출퇴근 데이터 연결은 아직 없다(추후 작업). 알려진 한계: 「명세서 내보내기」가 `download` 링크라 세션 만료 · 오류 응답이 화면에 보이지 않는다(후속). [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 165 리뷰 반영 — 429 판정 · 남은 시간 판정을 `attempt-lock.ts`(`lockOf` · `lockCountdown` · `AttemptLock`)로 모으고 해제 시각을 읽지 못하면 남김, `formatLeft` 를 `time-left.ts` 로 옮겨 테스트, 잠금 화면 제목 초점, 재설정 화면의 이메일 찾기 링크를 본문에 적음 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 로그인 잠금 화면에 api 429 의 `lockExpiresAt` 까지 남은 시간을 보이고 잠금 판정을 메시지 대신 그 값으로, 이메일 찾기 진입을 비밀번호 재설정 화면의 이메일 칸 아래에 붙였다(WHALEERP-165) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 이메일 아이디 변경 첫 단계에 지금 비밀번호를 받는다(WHALEERP-607, api 계약 kyoto-61) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR #11 리뷰 반영 — api main(115ad5f) 기준으로 타입 재생성, 우편번호 스크립트는 「검색」을 누른 뒤에만, 이메일 변경 뒤 저장된 아이디는 먼저 지우고 다시 읽기 실패는 삼킴 — [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-20
* **Update**: 이메일 변경 뒤 저장된 아이디는 내 정보에서 다시 읽은 값으로 바꾼다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: api 2차 리뷰(kyoto-61)에 맞춰 이메일 인증번호 받기 500 의 한글 사유(메일 설정 문제)를 그대로 보인다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: PR 리뷰(review-pr) 반영 — 위치정보 약관 없음(404)과 일시 장애를 나누고 약관 캐시를 끔, 동의 버튼의 서버 오류는 오류 번호와 함께, 이메일 확인 500 문구, 오류 문구를 자리와 묶은 상태 타입(`Problem`)과 실패 처리 순수 함수 · 테스트(`action-errors` · `email-change` · `password-change` · `login-input` · `session-cookies`), 약관 파서 경계(날짜 줄 · 빈 제목 · 표 칸 수 · 목록 시작 번호), 홈 이메일을 내 정보에서, 견본 · 목업의 30일 안내 정리, 낡은 주석 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: api 리뷰 반영(kyoto-61)에 맞춰 이메일 핀 요청 500(다시 해도 안 풀림) · 위치정보 동의 500(약관 없음, 한글 사유) 문구를 나눴다 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 위치정보 · 본사 제공 동의를 약관(내용) 시트 안의 「동의합니다」로만 받게 바꿨다(고지 후 동의, 노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 로그인한 화면의 오류 화면에 로그아웃을 두고, 내 정보 · 신고 정보의 날짜를 「2025년 11월 3일」로 통일했다(노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 코드 리뷰 반영 — 약관 Markdown 파서 무한 루프(깨진 표) 수정과 `src/lib/terms-markdown.ts` 분리 · 테스트, 내 정보 수정 호출에 클라이언트 IP, 이메일 변경 뒤 저장된 아이디 갱신, 주소는 바뀌었을 때만 저장 — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 공통 `TextField` 의 비밀번호 칸에 보이기 · 감추기 눈 버튼을 더했다(로그인 · 재설정 · 비밀번호 변경 모두, 노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 신고 정보 화면을 데모 `docs/demo/tax` 의 view 대로 다시 만들었다(받은 근거 · 사업주 위탁 안내 · 새로 넣기 준비 중, 노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 로그인에 아이디 저장(`saved_email`) · 자동 로그인(`rememberMe`, 켜면 30일 · 끄면 7일, 쿠키도 api 만료 시각 그대로, api dragonite) 체크 박스와 공통 `CheckBox` 를 더했다(노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 로그인 화면(기본 · `?expired=1` 만료 안내)에서 「30일 동안 다시 묻지 않습니다」 안내 판을 모두 뺐다(노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 비밀번호 변경 `/me/password`(WHALEERP-194, 6개월 권유)와 이메일 변경 `/me/email`(WHALEERP-195)을 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다. 새 비밀번호 칸 · 남은 시간 시계를 `src/app/_components/` 로 옮겼다.
* **Update**: 내 정보 `/me`(WHALEERP-193, 데모 me 의 view 순서)와 소속 근무지 `/me/memberships` · 소속별 신고 정보 `/me/memberships/[staffMemberId]/tax-profile`, 주소 검색 · 저장, 위치정보 · 본사 제공 동의 바꾸기, 로그아웃 이동(WHALEERP-167), 공통 `Toast`, `getCodes` 를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다. api 타입은 api dragonite 브랜치(확정된 내 정보 수정 · 동의 경로) 기준으로 다시 만들었다.

## 2026-10-19
* **Update**: PAY-2 「명세서 내보내기」가 실제 PDF 를 받는다 — 버튼을 `download` 링크로 바꾸고(가짜 알림 삭제), 라우트 핸들러 `src/app/(app)/pay/[payslipId]/pdf/route.ts` 가 api `GET /me/payslips/:id/pdf` 를 직원 토큰으로 불러 그대로 내려준다(401 → 만료 로그인, 404 → 404). [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 급여 화면을 실제 api(`GET /me/payslips` · `/me/payslips/:id`, WHALEERP-330)로 바꿨다 — `payslips.mock.ts` · `isViewable` · `splitLatest` · 화면용 `display` 값(계산 근거 · 해당 없음 · 정정됨)을 지우고, 원천징수 줄은 관리자 화면과 같은 `isItemShown` 으로 고른다. `api-types.d.ts` 를 다시 만들었다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 직원 앱 급여 화면 `/pay` · `/pay/[payslipId]`(데모 pay 이식, 가짜 값 `src/lib/payslips.mock.ts`), 순수 함수 `src/lib/payslip-rules.ts` 를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 근무정보 `/work` 뼈대와 TO-DO 탭 · 상세 시트 · 홈 TO-DO 카드(#119·#120·#121·#316)를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다. api 타입은 api TO-DO 브랜치 기준으로 다시 만들었다.
* **Update**: staff #8 리뷰 반영 — 하단 메뉴의 화면 없는 칸을 「준비 중」으로 막았다(`ready: false`), [Whale ERP Staff](/whale-erp-staff.md).

## 2026-10-14
* **Update**: staff #7 리뷰 반영 — `safeNextPath` 가 정규화한 뒤 `//` 로 시작하는 값(`/.//evil.com`)을 버려 오픈 리다이렉트를 막았다. proxy 의 만료 안내 설명을 `next`(없으면 `/home`)로, `x-staff-path` 를 덮어쓰는 범위를 로그인 필요 화면으로 고쳤다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 로그인 뒤 보던 화면으로 돌려보내기(WHALEERP-166)를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다 — proxy 와 만료 안내가 `next` 를 싣고, `src/lib/login-return.ts` 의 `safeNextPath` 로 거른다. `PUBLIC_PATHS` 를 그 파일로 옮겼다.
* **Update**: PR #6 리뷰 반영 — 주소의 토큰을 남기는 경우를 「연결 실패」에서 「확인하지 못함(429 · 5xx · 연결 실패)」으로 바로잡았다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 링크 화면 2차 리뷰 반영 — 예상 밖 400 로그, 서버 액션 요청이 끊기면 다시 시도 화면, 확인하지 못함의 범위를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 쓸 수 없는 링크 안내에 「메일에서 받은 링크를 다시 눌러 보세요」를 더했다(앱 · 데모 `link-used`, 2026-10-14 노영주) — [Whale ERP Staff](/whale-erp-staff.md).
* **Update**: 링크 화면 리뷰 반영 — 빈 `#token=` 은 쿠키로 넘어가지 않음, 결과 화면마다 제목 초점, 핀 흐름 성공 때 링크 쿠키도 지움을 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 관리자 재설정 링크 화면 `/password-reset/link`(WHALEERP-173)와 링크 토큰 쿠키 `password_reset_link`, 핀 · 링크가 같이 쓰는 새 비밀번호 칸 `new-password-fields.tsx` 를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다. api 타입은 api main(#28) 기준으로 다시 만들었다.
* **Update**: `2026-09-30-네이밍-규칙.md` 2026-10-14 고침을 [네이밍 규칙](/conventions/naming.md) 에 옮겼다 — 메일 템플릿 표의 「운영 알림 짝」을 걷고 운영 알림 · 메일 분리(운영 정책 NTF-03), 알림 템플릿의 기본 문구 칸(`default_*`, NOTIFY-17 · 18)을 적었다(재영).

## 2026-10-13
* **Update**: [네이밍](/conventions/naming.md) — 기본 템플릿 코드 37건 → 40건. 표에 빠져 있던 `PUSH_PAYSLIP_RESENT` · `EMAIL_PAYSLIP_SENT` · `EMAIL_PAYSLIP_RESENT` 를 더했다(마이그레이션 `20261007000100_team3_initial_data` 와 맞춤).
* **Update**: 핀 요청 화면에 가입 전 직원 안내(WHALEERP-174)를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: staff #3 리뷰 참고 반영 — 이메일 찾기 결과 화면의 「다시 넣기」를 폼 제출로 바꿔 JS 없이도 동작하게 했다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 이메일 찾기 화면 `/email-find`(WHALEERP-179)를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다 — 입력 · 찾음 · 못 찾음 · 막힘, `ApiError.body`, `src/lib/email-find.ts`, 시계를 `(auth)/_components` 로 옮김. api 타입은 api PR #20 기준으로 다시 만들었다.
* **Update**: 머지 블로커 반영 — 운영에서 `TRUSTED_PROXY_HOPS` 가 비었거나 0 이면 기동을 막는 것을 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: `2026-09-30-네이밍-규칙.md` 2026-10-13 고침을 [네이밍 규칙](/conventions/naming.md) 에 옮겼다 — 삭제 표시 예외에 노출 대상 연결 표 `post_audiences` 행 삭제를 더했다(재영, api #18).
* **Update**: `2026-09-30-네이밍-규칙.md` 2026-10-13 고침을 [네이밍 규칙](/conventions/naming.md) 에 옮겼다 — 삭제 표시 예외에 임시저장(`DRAFT`) 근로계약 행 삭제를 더했다(재영).

## 2026-10-12
* **Update**: 3차 리뷰 반영 — `/login?unavailable=1` 재확인(루프 방지), 기동 시 설정 확인(`register`), `ClientIp` 타입 · 고르지 못할 때 경고, 본문 시간 초과를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: api PR #10(BFF 뒤 클라이언트 IP 로 요청 제한)에 맞춰 인증 API 호출에 `X-Forwarded-For` 를 넣는 `client-ip.ts` · `TRUSTED_PROXY_HOPS` 를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 2차 리뷰 반영 — `NetworkError` · 요청 시간 제한 · 서버 오류 로그 · `error.tsx` · `instrumentation.ts`, proxy 의 `?unavailable=1`, `parseAccountCookie` 공용 판정, 로그인 오류 칸 나눔, `getEnumOrEmpty` 를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 리뷰 Minor 반영 — 공개 경로에서 끝난 접속은 쿠키만 지우고 통과, proxy 제외를 `/design` 과 그 아래로 좁힘, 새 비밀번호 400 사유를 첫 칸에 붙임을 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 리뷰 반영 — 핀 시계를 서버 시각에 맞춘 것(`readPinClock`)과 `account` 쿠키가 로그인 시점 값이라는 한계를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 인증 화면을 최신 데모(`docs/demo/src/pages/login`)와 맞춘 것 — 핀 화면의 10분 만료 화면, 새 비밀번호 저장 시간 초과 화면 분리 — 을 [Whale ERP Staff](/whale-erp-staff.md) 의 `(auth)` 줄에 적었다.
* **Update**: main 의 데모 정적 HTML 생성기 전환을 인증 화면 브랜치에 합치며 [Whale ERP Staff](/whale-erp-staff.md) 에서 `src/app/demo` · `scripts/build-demo.mjs` 줄을 지우고 `docs/demo` 줄을 남겼다.

## 2026-10-08
* **Update**: 핀 화면 이메일 가림(LOGIN-9 공통 규칙)과 1분 안 핀 재요청 처리를 [Whale ERP Staff](/whale-erp-staff.md) 의 `password-reset.ts` 줄에 적었다.
* **Update**: 비밀번호 재설정 화면(핀 요청 · 핀 입력 · 새 비밀번호, `password_reset` 쿠키)을 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 에 적었다(WHALEERP-174·175·176).
* **Update**: 만료 안내(`/login?expired=1`)에서 갱신으로 확인한 뒤에만 쿠키를 지우게 바꾼 것을 [Whale ERP Staff](/whale-erp-staff.md) 의 proxy 줄에 적었다.
* **Update**: 리뷰 반영 — 액세스 토큰 쿠키 14분, 세션을 못 읽으면 만료 경로, 데모 빌드의 남은 파일 검사 · Ctrl-C 되돌리기를 [Whale ERP Staff](/whale-erp-staff.md) 에 적었다.
* **Update**: 직원 계정 로그인 · 접속 유지(proxy) · 로그아웃과 임시 홈, 세션 쿠키 · openapi 타입 생성 · enum 조회, 공통 부품 `Dock`·`Alert`·`DangerButton`, 데모 빌드에서 실제 앱 치우기를 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 에 적었다(WHALEERP-165·166·167).
* **Update**: 직원 근무 앱 데모를 앱 안 React(`src/app/demo`, `scripts/build-demo.mjs`, Next 정적 내보내기)에서 front 방식 정적 HTML 생성기(`docs/demo/build.mjs`·`src/ui.mjs`·`src/pages`·`assets/staff.js`)로 옮긴 것을 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 절에 적었다(재영).
* **Update**: `2026-09-30-네이밍-규칙.md` 2026-10-08 고침을 [네이밍 규칙](/conventions/naming.md) 에 옮겼다 — 「근무 · 출퇴근」의 근무 유형 4종(`DAY`·`OPEN`·`MIDDLE`·`CLOSE`, enum `work_type`) 줄을 지웠다(재영).
* **Update**: 데모의 핀 화면·새 이메일 인증의 이메일 가림을 이메일 찾기와 같은 규칙으로 맞췄다(2026-10-08) — [Whale ERP Staff](/whale-erp-staff.md) 구조는 그대로.
* **Update**: 데모 로그인의 이메일 찾기 결과(목록·가림 규칙)와 쓸 수 없는 링크 문구를 바꿨다(LOGIN-6·9, 2026-10-08) — [Whale ERP Staff](/whale-erp-staff.md) 구조는 그대로.
* **Update**: `2026-09-30-네이밍-규칙.md` 를 [Naming](/conventions/naming.md) 에 다시 맞췄다. 그동안 들어오지 않았던 10-07 고침(알림 유형·발송 용도 공통코드 폐지 → 템플릿 이름·기본 템플릿 코드 표, 견본 삭제로 바뀐 예시·문장, 근무 유형 4종, 급여 항목 `payslip_item_master`·항목 코드, 수신 설정 묶음 4종, 노출 대상 `service_code`)과 10-08 고침(1팀 `mail_type_code` 비고 → `template_code`, `PUSH_SCHEDULE_CHANGED` 이름 「근무스케줄 변경」)을 넣었다. 본문은 원자료 1~5장을 그대로 옮기고 절 번호만 뺐다(표 줄 차이 0).
* **Update**: 데모 알림 화면의 알림 이름을 「근무스케줄 변경」으로 바꿨다(2026-10-08 재영) — [Whale ERP Staff](/whale-erp-staff.md) 구조는 그대로.
* **Update**: 데모 화면에 복사돼 있던 조각을 `src/app/demo/_components` 로 모으고 DESIGN.md 에 「데모 조각」 절을 더한 것을 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 절에 적었다.
* **Update**: 데모에 2026-10-08 결정(약관 동의·퇴근 기록 없음·계약서 Pretendard·모두 읽음·철회 뒤 카드·PAY-7)을 옮겼다 — [Whale ERP Staff](/whale-erp-staff.md) 구조는 그대로.
* **Update**: 하단 메뉴 다섯 칸(출퇴근 추가, 2026-10-08 재영 결정)과 데모 화면 11개를 [Whale ERP Staff](/whale-erp-staff.md) 에 반영했다.
* **Update**: 데모 화면 목록(2장 home·work·check-in·attendance, 3장 tax)을 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 절에 적었다.
* **Update**: 데모 하단 메뉴(`DEMO_NAV_ITEMS`, 네 칸)를 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 절에 적었다.
* **Update**: 직원 근무 앱 클릭 데모(`src/app/demo`, `scripts/build-demo.mjs`, `docs/demo`)를 [Whale ERP Staff](/whale-erp-staff.md) 의 Layout 절에 더했다.
* **Update**: 견본 콘솔(품목 목록·견본 로그인·계근대 꾸밈)을 걷어 낸 것에 맞춰 [Whale ERP Staff](/whale-erp-staff.md) 의 설명·Layout·Design 절을 고쳤다. `src/lib/api.ts` 는 호출 틀과 세션 쿠키만 남았고 `/` 는 `/design` 으로 보낸다.

## 2026-10-07
* **Update**: `2026-09-30-네이밍-규칙.md` 삭제 표시 절의 예외(`todo_assignees` 는 DELETE, 배정 해제는 `todo_status_histories` 에 기록, 2026-10-07 재영)를 [Naming](/conventions/naming.md) 에 반영했다.
* **Update**: `2026-09-30-네이밍-규칙.md` 「템플릿 사용 여부 · 변수 목록」 줄의 변수 모양에 `isButtonLink`(선택)를 더해 [Naming](/conventions/naming.md) 에 반영했다. 버튼으로 붙는 링크 변수는 이 표시로 「필수 변수는 제목·본문에」 검사에서 뺀다(2026-10-07 재영).
* **Update**: PR 검토를 반영해 누름 칸을 44px 로 넓히고, 근무 탭을 내용과 읽기 연결하고, DESIGN.md 의 그림자·모서리·색·글자 설명을 코드에 맞췄다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 알림 설정 목업(`/design/notification-settings`)과 공통 `Switch`·`SwitchRow` 를 더하고 홈 알림 버튼에서 잇는다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 급여 목업(`/design/pay`)을 더하고 하단 메뉴 급여 칸·홈 급여명세서에서 잇는다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 근무정보 목업에 TO-DO 탭(Figma 07)을 붙이고 TodoList·TodoItem·StatusChip 을 화면 디자인에 맞췄다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 근무정보 목업(`/design/work`)을 더하고 하단 메뉴 지금 칸 아이콘·주간 날짜 셋째 줄·StatusChip 을 화면 디자인에 맞췄다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 출퇴근 현황 목업(`/design/attendance`)과 하루 카드·기간 이동을 더하고, 탭·근무 막대를 화면 디자인에 맞췄다. 목업 화면마다 가이드로 돌아가는 고정 버튼을 붙였다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 목업 화면 사이에 방향 있는 슬라이드(ViewTransition, nav-forward·nav-back)를 붙였다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 출퇴근(GPS) 목업(`/design/check-in`)과 공통 `PageHeader` 를 더했다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 공통 바텀시트(`BottomSheet`·`SheetOption`)를 더하고 홈 목업의 점포 이름에 근무지 고르기 시트를 붙였다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 홈 화면 목업(`/design/home`)을 더하고 하단 메뉴·근무 정보 줄·주간 날짜를 화면 디자인에 맞췄다([Whale ERP Staff](/whale-erp-staff.md)).
* **Update**: 로그인 화면 목업(`/design/login`)과 폭 100% 목업 레이아웃(`design/(mockup)`)을 [Whale ERP Staff](/whale-erp-staff.md) Layout 에 더했다.
* **Update**: 직원앱 Figma 디자인 스타일 가이드를 `src/components/common`·`DESIGN.md`·`/design` 으로 옮겨 [Whale ERP Staff](/whale-erp-staff.md) 에 Design 절과 소스 두 개를 더했다.
* **Update**: `2026-09-30-네이밍-규칙.md` 「고객지원 · 알림」의 알림 템플릿 식별자(알림 템플릿 · 발송 채널 4종 · 템플릿 코드 · 사용 여부 · 변수 목록 · 알림 유형 · 발송 용도)와 `NOTIFICATION_TYPE`·`SEND_PURPOSE` 코드값 표를 [Naming](/conventions/naming.md) 에 옮겼다. 템플릿 코드는 등록 때 기본값을 채우고 플랫폼 운영자가 고칠 수 있다.

## 2026-10-06
* **Update**: `2026-09-30-네이밍-규칙.md` 「화면 문구」 줄의 대상을 「front·staff」로 넓힌 것을 [Naming](/conventions/naming.md) 에 맞췄다.
* **Update**: `2026-09-30-네이밍-규칙.md` FRONT 표의 「화면 문구」 줄을 [Naming](/conventions/naming.md) 에 맞췄다 — enum 한글은 `getEnum(name)` 의 label 을 쓰고 상수 대응표를 두지 않는다.
* **Update**: `2026-09-30-네이밍-규칙.md` 4장 「API 타입·enum 공유」가 새로 쓰여 [Naming](/conventions/naming.md) 의 같은 절을 바꿨다. enum 은 api 가 관리하고 front·staff 는 `GET /enums` 로 조회해 `getEnum(name)` 캐시로 쓴다(생성 파일 `labels.ts` 방식 폐기). 공통코드도 같은 모양(`getCodes`). 요청·응답 타입만 `openapi-typescript` 로 생성.
* **Update**: `2026-09-30-네이밍-규칙.md` 「API 타입·enum 공유」의 원본과 front·staff 생성 기준을 api 가 커밋한 `openapi/openapi.json` 으로 고쳐 [Naming](/conventions/naming.md) 에 반영했다.
* **Update**: `2026-09-30-네이밍-규칙.md` 4장 「API 타입·enum 공유」의 미정 자리가 결정으로 채워져 [Naming](/conventions/naming.md) 에 반영했다. 생성 도구 `openapi-typescript`, api 가 `openapi/openapi.json`·`enum-labels.json` 을 커밋, front·staff 는 `pnpm api:types` 로 생성(`WHALE_API_DIR`, 기본 `../whale-erp-api`), 생성 파일 머리에 api 커밋 해시.
* **Update**: `2026-09-30-네이밍-규칙.md` 4장 끝 「API 타입·enum 공유」(A안, 2026-10-06 재영)를 [Naming](/conventions/naming.md) FRONT 절 끝에 옮겼다. api Swagger 문서에서 타입·enum 을 생성하고, 생성 도구·시점과 한글 대응표 전달 방법은 미정.
* **Update**: `2026-09-30-네이밍-규칙.md` 의 1팀 고침 두 줄을 [Naming](/conventions/naming.md) 에 반영했다. 역할 값을 공통코드 `ROLE_TYPE` 2글자(`PM`·`PA`·`BM`·`BA`·`FM`·`FA`)로, 직원 앱 개인정보 수집 약관 코드를 `STAFF_PRIVACY` 로 바꿨다.
* **Update**: `2026-09-30-네이밍-규칙.md` 머리말에 1팀 변경(커밋 f300ef3·c1a05da)의 「고침」 줄이 더해졌다. 본문 변화가 없어 [Naming](/conventions/naming.md) 은 그대로다.
* **Update**: `2026-09-30-네이밍-규칙.md` 를 front 원자료로 통째 교체한 데 맞춰 [Naming](/conventions/naming.md) 을 다시 맞췄다. 1팀 이름 8곳(`admin` 약어 예외, `bp_code_id`, `role_type_code`/`ROLE_TYPE`, `repeat_end_date`, `effective_start_date`, `public_holiday_synchronization_log`), DB 역할 외래키 `{역할}_by`, 대응표의 직무(`job_title`)·임금계약서(`wage_contract`)·계약서 파일 구분·4대보험 가입 두 칸을 넣었다.

## 2026-10-02
* **Update**: `2026-09-30-네이밍-규칙.md` 의 약관 유형 줄을 1팀 커밋(front c1a05da)대로 고쳐 [Naming](/conventions/naming.md) 「인증 · 계정」 표에 반영했다. `TERMS_TYPE` 6종(BP 회원가입용 둘 · 직원 앱 회원가입용 둘 · 마케팅 · 위치정보).
* **Update**: `2026-09-30-네이밍-규칙.md` 6장이 바뀌어 [Naming](/conventions/naming.md) 범위 절의 원자료 관리 방식을 고쳤다. 날짜 붙인 새 파일이 아니라 한 파일을 제자리에서 고치고, 최신 여부는 「고침」 줄과 이 로그를 비교한다.
* **Update**: `2026-09-30-네이밍-규칙.md` 상태 줄이 바뀌어 [Naming](/conventions/naming.md) 상태 문장에 1팀 영문 식별자·DB 예외는 1팀이 판단하는 영역이라 재영 확인 대상이 아니라고 적었다(2026-10-02 재영).
* **Update**: `2026-09-30-네이밍-규칙.md` 의 1팀 추가분을 [Naming](/conventions/naming.md) 에 반영했다. 약어 예외에 `biz`·`ceo` 를 더하고, DB 절에 「식별자 1팀 예외」 표, 대응표에 「인증 · 계정」「BP · 점포」「설정 · 시스템관리」 세 묶음과 관리자 계정(`admin_account`, 옛 `customers`) 줄을 넣었다. 상태 문장에 1팀 추가분의 근거를 적었다.
* **Update**: [Naming](/conventions/naming.md) 기본키도 `{참조 단수}_id` 로 짓는다(새 테이블부터). 예제·템플릿 테이블 4개의 `id` 는 결함이 아니라 예제라고 적었다(2026-10-02 재영, api 세션에서 정함).
* **Update**: [Naming](/conventions/naming.md) DB 절에 삭제 표시(`is_deleted`) 규칙과 함정 두 가지를 넣고, 시각 예시 `deleted_at` 을 `created_at` 으로 바꿨다(2026-10-02 재영, api 세션에서 정함).

## 2026-10-01

* **Update**: [Naming](/conventions/naming.md) 문서 전체(1~5장)를 2026-10-01 재영 확인으로 확정했다.
* **Update**: [Naming](/conventions/naming.md) 의 영문 식별자 대응표를 2026-10-01 재영 확인으로 표시했다. 1~4장 계층별 규칙은 여전히 제안이다.
* **Update**: `2026-09-30-네이밍-규칙.md` 가 바뀌어 [Naming](/conventions/naming.md) 의 API 절을
  고쳤다. 목록 응답 규칙(`{ items, total }` · `page`·`pageSize` · 빈 결과 · Nest 기본 오류)을
  더하고, `{ code, message }` 오류 규칙과 날짜·시각 형식 줄을 뺐다. 문서 상태는 기획 세션 제안 ·
  재영 검토 전이고 목록 응답만 재영 확인이다.

## 2026-09-30

* **Addition**: `2026-09-30-네이밍-규칙.md` 의 DB·API·FRONT 규칙과 용어집 영문 식별자
  대응표를 [Naming](/conventions/naming.md) concept 으로 옮겼다. 세 저장소가 같은 경로를 쓴다.

## 2026-08-31

* **Update**: 원격 저장소가 붙어 [Whale ERP Staff](/whale-erp-staff.md) 의 resource 를 실제 주소(whale-erp-new-staff)로 정정했다.

## 2026-08-28

* **Initialization**: Created the OKF v0.2 bundle root and the [Whale ERP Staff](/whale-erp-staff.md) concept.

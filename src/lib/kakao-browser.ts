// 카카오톡 안의 브라우저. 알림톡 버튼 · 채팅의 링크가 여기서 열리고, 여기서는 앱 링크(Universal Links · App Links)가 앱으로
// 넘어가지 않는다(2026-12-28 창수 아이폰 확인 — 메모 앱에서는 넘어간다).

/** User-Agent 의 카카오톡 표식(`KAKAOTALK 25.7.1` · `KAKAOTALK/25.7.1`). 화면 분기에만 쓴다. */
export const isKakaoBrowser = (userAgent: string | null | undefined): boolean => /\bKAKAOTALK\b/i.test(userAgent ?? "");

/**
 * 카카오톡이 주소를 휴대전화에 넘기게 하는 주소. 직원 앱이 있으면 앱이, 없으면 기본 브라우저가 연다.
 * 카카오가 문서로 안내하는 기능이 아니라 언제든 멈출 수 있다 — 지금 화면에서도 이어서 할 수 있을 때만 쓴다.
 */
export const kakaoExternalUrl = (url: string): string => `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;

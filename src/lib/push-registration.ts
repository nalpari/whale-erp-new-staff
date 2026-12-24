// 앱 푸시 토큰을 api 에 등록하는 흐름(WHALEERP-321, 명세 F-WVSHAP). 앱은 토큰만 주고 등록은 웹이 한다.
// 로그인한 화면 틀(push-registrar.tsx)이 붙을 때마다 새로 만들어, 로그인할 때마다 같은 토큰이라도 다시 등록한다.
import { getAppInfo, getPushToken, type AppInfo, type AppPushToken, type BridgeResult } from "./native-bridge.ts";

export type PushPlatform = "ANDROID" | "IOS";

/**
 * 등록 결과. refused 는 이 접속으로는 등록할 수 없다는 답(409 — 같은 기기에 나중에 로그인한 접속이 있음)이라 같은 토큰으로 다시 부르지
 * 않는다. failed 는 연결 실패 등이라 다음 기회(화면으로 돌아올 때)에 다시 부른다.
 */
export type PushRegisterResult = "registered" | "refused" | "failed";

/** api 의 token 규칙과 같다(PUT /me/push-token) — 공백 없는 ASCII 1~2048자. 서버 액션이 받은 값을 다시 거를 때 쓴다. */
export const isPushTokenShape = (token: unknown): token is string => typeof token === "string" && token.length <= 2048 && /^[\x21-\x7e]+$/.test(token);
export const isPushPlatform = (platform: unknown): platform is PushPlatform => platform === "ANDROID" || platform === "IOS";

const PLATFORMS: Record<AppInfo["platform"], PushPlatform | null> = { android: "ANDROID", ios: "IOS", other: null };

/**
 * 토큰을 읽어 이번에 등록한 것과 다르면 등록하는 함수를 만든다. 권한이 없거나 토큰을 받지 못했으면 아무것도 하지 않는다.
 * 도는 중에 다시 부르면 끝난 뒤 한 번 더 돈다 — 권한을 허용하기 전에 시작한 읽기가 허용한 뒤의 부름을 삼키지 않게.
 */
export function createPushSync({
  register,
  readToken = () => getPushToken(),
  readInfo = () => getAppInfo(),
}: {
  register: (token: string, platform: PushPlatform) => Promise<PushRegisterResult>;
  readToken?: () => Promise<BridgeResult<AppPushToken>>;
  readInfo?: () => Promise<BridgeResult<AppInfo>>;
}): () => Promise<void> {
  let settled: string | null = null;
  let running: Promise<void> | null = null;
  let again = false;

  const once = async () => {
    const read = await readToken();
    if (!read.ok || read.data.token === null || read.data.token === settled) return;
    const info = await readInfo();
    const platform = info.ok ? PLATFORMS[info.data.platform] : null;
    if (platform === null) return;
    if ((await register(read.data.token, platform)) !== "failed") settled = read.data.token;
  };

  return () => {
    if (running) {
      again = true;
      return running;
    }
    running = (async () => {
      try {
        do {
          again = false;
          await once();
        } while (again);
      } finally {
        running = null;
      }
    })();
    return running;
  };
}

const listeners = new Set<() => void>();

/** 알림을 허용한 직후 토큰을 바로 등록하게 한다(홈의 안내 시트가 부른다). */
export const requestPushSync = () => listeners.forEach((listener) => listener());

export function subscribePushSync(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // 앱 딥링크 확인 파일(public/.well-known). Apple 것은 확장자가 없어 형식을 직접 알린다. Android 것(assetlinks.json)의 지문은
  // Play 앱 서명 키, 업로드 키(직접 설치한 빌드) 순서다. 여는 경로를 바꾸면 앱(AndroidManifest.xml · deep_link.dart)도 바꾼다.
  async headers() {
    return [
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
    ];
  },
};

export default nextConfig;

"use client";

import { useCallback, useEffect, useState } from "react";
import { BottomSheet, Button } from "@/components/common";
import { getPushPermission, isInApp, requestPushPermission } from "@/lib/native-bridge";
import { requestPushSync } from "@/lib/push-registration";

/**
 * 앱이 알림 권한을 아직 묻지 않았으면 waiting. 앱 밖 · 옛 앱 · 이미 허용하거나 거절한 기기에서는 늘 false 다. 거절한 기기에는 다시
 * 묻지 않는다(iOS 는 다시 물을 수도 없다).
 */
export function usePushPermissionAsk(): { waiting: boolean; done: () => void } {
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!isInApp()) return;
    let live = true;
    void getPushPermission().then((result) => {
      if (live && result.ok) setWaiting(result.data.status === "notDetermined");
    });
    return () => {
      live = false;
    };
  }, []);
  return { waiting, done: useCallback(() => setWaiting(false), []) };
}

// 휴대전화 알림 허용 안내(명세 F-WVSHAP, 2026-12-24 재영 — 로그인한 뒤에, 짧은 안내를 먼저 보이고 운영체제 창을 띄운다). iOS 는 한 번
// 거절하면 앱에서 다시 물을 수 없어, 무엇을 받는지 먼저 알린다. 「나중에」 · 닫기가 없는 것은 일부러다 — Apple 심사(5.1.1(iv))가 안내
// 화면에서 운영체제 창을 건너뛰게 하는 버튼을 반려한다. 버튼은 「허용」이 아니라 「계속」이고, 누르면 늘 운영체제 창으로 간다.
// 무엇을 선택했든 시트를 닫는다. 앱이 답하지 못했으면 이번에는 닫고 다음에 홈을 열 때 다시 확인한다. 순서는 home-popups.tsx 가 정한다.
export function PushPermissionPopup({ open, onDone }: { open: boolean; onDone: () => void }) {
  const [pending, setPending] = useState(false);
  const proceed = async () => {
    setPending(true);
    const result = await requestPushPermission();
    setPending(false);
    onDone();
    if (result.ok && (result.data.status === "granted" || result.data.status === "provisional")) requestPushSync();
  };
  return (
    <BottomSheet
      open={open}
      onClose={() => {}}
      dismissible={false}
      closeLabel={null}
      title="근무 알림을 휴대전화로 보내 드립니다"
      description={
        <span className="break-keep">
          근로계약서와 급여명세서가 도착했을 때, 근무스케줄이 변경되었을 때, TO-DO 시간이 다가올 때 알려 드립니다.
          <br />
          받을 알림은 알림 설정에서 변경할 수 있습니다.
        </span>
      }
    >
      <Button disabled={pending} onClick={proceed}>
        계속
      </Button>
    </BottomSheet>
  );
}

import type { Metadata } from "next";
import { Alert, Button, Notice, PageHeader } from "@/components/common";
import { getMyNotificationPreferences } from "@/lib/my-notifications";
import { requireSession } from "@/lib/session";
import { PreferenceList } from "./preference-list";

export const metadata: Metadata = { title: "알림 설정 · Whale ERP" };

// 알림 수신 설정(목업 notify.html 「수신 설정」, WHALEERP-269). 수신 설정 묶음마다 알림(알림톡 · 메일 포함)을 켜고 끈다(NTF-14) — 급여명세서 메일은 설정과 상관없이 간다. 네 묶음 모두 끌 수 있다(NOTI-8, WHALEERP-779).
export default async function NotificationSettingsPage() {
  await requireSession();
  const preferences = await getMyNotificationPreferences();

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="알림 설정" backHref="/notifications" />
      <div className="flex flex-col gap-[16px] px-[22px] pt-[20px] pb-[24px] leading-[1.5]">
        <p className="text-[14px] text-staff-text-sub">
          받을 알림을 선택해 주세요.
          <br />
          끈 알림은 알림톡 · 메일로도 보내지 않습니다.
          <br />
          꺼 둔 알림도 알림함에서 확인할 수 있습니다.
        </p>
        {!preferences ? (
          <>
            <Alert tone="warning">알림 설정을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</Alert>
            <Button variant="outline" href="/notifications/settings">
              다시 불러오기
            </Button>
          </>
        ) : (
          <PreferenceList items={preferences.items} />
        )}
        <Notice>급여명세서는 알림을 꺼도 이메일로 발송됩니다.</Notice>
      </div>
    </div>
  );
}

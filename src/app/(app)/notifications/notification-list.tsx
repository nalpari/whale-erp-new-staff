"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { Alert, BottomSheet, Button, Notice } from "@/components/common";
import { timeLabel, type MyNotification } from "@/lib/notifications";
import { markNotificationAction, openNotificationAction, readAllNotificationsAction } from "./actions";

// 알림함 목록(목업 notify.html). 미확인은 왼쪽에 남보라 점, 긴급 TO-DO 는 빨간 점, 읽음은 빈 고리이고 읽은 줄은 옅게 가라앉힌다.
// 줄을 누르면 읽음으로 바꾸며 관련 화면으로 간다(#267). 왼쪽 점(누르는 칸 44px)을 누르면 그 줄의 읽음 · 안 읽음을 바꾸고(데모 notify,
// S-IMFWJT) 머리에 「모두 읽음」을 둔다(NOTI-7). 열 곳이 없으면 「해당 내용을 열 수 없습니다」 시트. 점 색 #C24242 는 TopBar 새 알림 점과 같다.
export function NotificationList({
  items,
  unreadCount,
  now,
  more,
  moreHref,
}: {
  items: MyNotification[];
  unreadCount: number;
  now: string;
  /** 지금 펼친 「더 보기」 분량 — 연 화면의 뒤로 가기가 이 분량으로 돌아오게 넘긴다(LST-04) */
  more: number;
  moreHref: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [unavailable, setUnavailable] = useState(false);
  const at = new Date(now);

  const run = (action: () => Promise<{ error?: string; unavailable?: boolean }>) =>
    startTransition(async () => {
      setError(undefined);
      try {
        const result = await action();
        setError(result.error);
        if (result.unavailable) setUnavailable(true);
      } catch (thrown) {
        // 액션 호출 자체가 던지면(연결 끊김 · 배포 뒤 옛 액션) 알림함을 오류 화면으로 보내지 않고 문구만 — TO-DO · 동의 카드와 같다
        unstable_rethrow(thrown);
        console.error("[notification] 액션 호출 실패", thrown);
        setError("서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요");
      }
    });

  if (items.length === 0)
    return (
      <div className="flex flex-col items-center gap-[6px] py-[60px] text-center">
        <p className="text-[18px] font-bold">받은 알림이 없습니다</p>
        <p className="max-w-[300px] text-[14px] text-staff-text-sub">새 알림이 오면 여기에 표시됩니다.</p>
      </div>
    );

  return (
    <div className="flex flex-col gap-[12px]">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-staff-text-sub">
          미확인 <b className="text-staff-text">{unreadCount}</b>건
        </p>
        <button
          type="button"
          disabled={pending || unreadCount === 0}
          onClick={() => run(readAllNotificationsAction)}
          className="-m-[10px] min-h-[44px] px-[10px] text-[13px] font-semibold text-staff-primary disabled:text-staff-placeholder"
        >
          모두 읽음
        </button>
      </div>
      {error && <Alert tone="warning">{error}</Alert>}
      <ul className="divide-y divide-[#e8edf3] rounded-[16px] border border-staff-border-light bg-white">
        {items.map((n) => (
          <li key={n.id} className="flex items-start">
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => markNotificationAction(n.id, !n.isRead))}
              aria-label={n.isRead ? `${n.title} 안 읽음으로 표시` : `${n.title} 읽음으로 표시`}
              className="flex size-[44px] shrink-0 items-center justify-center self-stretch pt-[2px]"
            >
              <span
                className={`size-[8px] rounded-full ${n.isRead ? "border border-staff-border" : n.isUrgent ? "bg-[#c24242]" : "bg-staff-primary"}`}
              />
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => openNotificationAction(n.id, more))}
              className={`flex min-w-0 flex-1 flex-col gap-[2px] py-[14px] pr-[14px] text-left ${n.isRead ? "opacity-60" : ""}`}
            >
              <span className="text-[15px] font-semibold text-staff-text">
                {n.title}
                {n.isUrgent && <span className="text-[#c24242]"> · 긴급</span>}
              </span>
              <span className="text-[13px] text-staff-text-sub">{n.body}</span>
              <span className="text-[12px] text-staff-text-muted">
                {timeLabel(n.createdAt, at)}
                {n.isRead && " · 읽음"}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {moreHref && (
        <Button variant="outline" href={moreHref} scroll={false} replace>
          더 보기
        </Button>
      )}
      <Notice>
        알림은 <strong>14일</strong> 동안 보관됩니다.
        <br />
        근로계약서와 급여명세서는 각 화면에서 계속 볼 수 있습니다.
      </Notice>
      <BottomSheet
        open={unavailable}
        onClose={() => setUnavailable(false)}
        title="해당 내용을 열 수 없습니다"
        description="삭제되었거나 더 이상 볼 수 없는 내용입니다."
      >
        {/* 안내만 하는 시트라 공통 [닫기] 하나만 둔다 — 닫으면 곧 알림함이다(WHALEERP-742) */}
        {null}
      </BottomSheet>
    </div>
  );
}

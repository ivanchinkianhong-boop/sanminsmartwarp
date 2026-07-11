export const NOTIF_MSG_KEY = "ss_notif_msg";
export const NOTIF_NEW_KEY = "ss_notif_new";

export function notifMsgEnabled(): boolean {
  return localStorage.getItem(NOTIF_MSG_KEY) !== "false";
}

export function browserNotifSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function browserNotifPermission(): NotificationPermission {
  if (!browserNotifSupported()) return "denied";
  return Notification.permission;
}

export async function requestBrowserPermission(): Promise<NotificationPermission> {
  if (!browserNotifSupported()) return "denied";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  return Notification.requestPermission();
}

export function fireMessageNotif(fromName: string, text: string, fromEmail: string) {
  if (!notifMsgEnabled()) return;
  if (!browserNotifSupported()) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification(`${fromName} sent a message`, {
      body: text.length > 80 ? text.slice(0, 80) + "…" : text,
      icon: "/favicon.ico",
      tag: `msg-${fromEmail}`,
    });
  } catch {}
}

export function fireFriendRequestNotif(fromName: string) {
  if (!notifMsgEnabled()) return;
  if (!browserNotifSupported()) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification(`Friend request from ${fromName}`, {
      body: "Open Smart Swap to accept or decline.",
      icon: "/favicon.ico",
      tag: "friend-request",
    });
  } catch {}
}

export function fireFriendAcceptedNotif(byName: string) {
  if (!notifMsgEnabled()) return;
  if (!browserNotifSupported()) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification(`${byName} accepted your friend request!`, {
      body: "You can now chat with each other.",
      icon: "/favicon.ico",
      tag: "friend-accepted",
    });
  } catch {}
}

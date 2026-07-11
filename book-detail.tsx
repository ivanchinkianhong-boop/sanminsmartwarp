import { AVATAR_KEY_PREFIX, saveAvatar } from "./conversations.js";

const TS_PREFIX = "smart_swap_avatar_ts_";
const TTL_MS = 30 * 60 * 1000;
const inFlight = new Set<string>();

function tsKey(email: string) { return TS_PREFIX + email.toLowerCase(); }
function avatarKey(email: string) { return AVATAR_KEY_PREFIX + email.toLowerCase(); }

function isFresh(email: string): boolean {
  const ts = localStorage.getItem(tsKey(email));
  if (!ts) return false;
  return Date.now() - Number(ts) < TTL_MS;
}

export function getCachedAvatar(email: string): string | null {
  const v = localStorage.getItem(avatarKey(email));
  return v || null;
}

export async function fetchAvatarFromServer(email: string): Promise<string | null> {
  const lower = email.toLowerCase();
  if (inFlight.has(lower)) return getCachedAvatar(lower);
  if (isFresh(lower) && getCachedAvatar(lower) !== null) return getCachedAvatar(lower);
  inFlight.add(lower);
  try {
    const res = await fetch(`/api/chat/avatar/${encodeURIComponent(lower)}`);
    if (!res.ok) return getCachedAvatar(lower);
    const data = (await res.json()) as { avatar: string | null };
    const v = data.avatar ?? "";
    saveAvatar(lower, v);
    localStorage.setItem(tsKey(lower), String(Date.now()));
    return v || null;
  } catch {
    return getCachedAvatar(lower);
  } finally {
    inFlight.delete(lower);
  }
}

export async function pushAvatarToServer(email: string, base64: string): Promise<void> {
  const lower = email.toLowerCase();
  saveAvatar(lower, base64);
  localStorage.setItem(tsKey(lower), String(Date.now()));
  try {
    const user = JSON.parse(localStorage.getItem("smart_swap_user") ?? "null") as
      | { name?: string; classGrade?: string } | null;
    await fetch(`/api/chat/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: lower,
        name: user?.name ?? "",
        classGrade: user?.classGrade ?? "",
        avatar: base64,
      }),
    });
  } catch {}
}

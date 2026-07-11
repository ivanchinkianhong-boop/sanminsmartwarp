export const ADMIN_CODE = "sanmin-admin-2024";
export const ANNOUNCEMENTS_KEY = "smart_swap_announcements";
export const BOOK_OVERRIDES_KEY = "smart_swap_book_overrides";

export type AnnouncementType = "info" | "success" | "warning" | "urgent";

export type Announcement = {
  id: string;
  title: string;
  body: string;
  type: AnnouncementType;
  createdAt: string;
  createdBy: string;
  active: boolean;
};

export type BookOverride = {
  title?: string;
  titleCN?: string;
  subject?: string;
  grade?: string;
  condition?: string;
  price?: number;
  isFree?: boolean;
  seller?: string;
  location?: string;
  description?: string;
};

export function getAnnouncements(): Announcement[] {
  try { return JSON.parse(localStorage.getItem(ANNOUNCEMENTS_KEY) ?? "[]"); } catch { return []; }
}

export function saveAnnouncements(list: Announcement[]): void {
  localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(list));
}

export function getActiveAnnouncements(): Announcement[] {
  return getAnnouncements().filter((a) => a.active);
}

export function createAnnouncement(data: Omit<Announcement, "id" | "createdAt">): Announcement {
  const a: Announcement = { ...data, id: String(Date.now()), createdAt: new Date().toISOString() };
  saveAnnouncements([a, ...getAnnouncements()]);
  return a;
}

export function updateAnnouncement(id: string, data: Partial<Announcement>): void {
  saveAnnouncements(getAnnouncements().map((a) => (a.id === id ? { ...a, ...data } : a)));
}

export function deleteAnnouncement(id: string): void {
  saveAnnouncements(getAnnouncements().filter((a) => a.id !== id));
}

export function getBookOverrides(): Record<string, BookOverride> {
  try { return JSON.parse(localStorage.getItem(BOOK_OVERRIDES_KEY) ?? "{}"); } catch { return {}; }
}

export function saveBookOverride(id: string, override: BookOverride): void {
  const all = getBookOverrides();
  all[id] = override;
  localStorage.setItem(BOOK_OVERRIDES_KEY, JSON.stringify(all));
}

export function resetBookOverride(id: string): void {
  const all = getBookOverrides();
  delete all[id];
  localStorage.setItem(BOOK_OVERRIDES_KEY, JSON.stringify(all));
}

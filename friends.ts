import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { MessageCircle, UserPlus, X } from "lucide-react";
import { wsClient } from "@/lib/wsClient";
import {
  fireMessageNotif,
  fireFriendRequestNotif,
  fireFriendAcceptedNotif,
  notifMsgEnabled,
} from "@/lib/notifications";
import { getCachedAvatar } from "@/lib/avatarCache";

type Banner = {
  id: string;
  type: "message" | "friend_request" | "friend_accepted";
  title: string;
  body: string;
  avatar: string | null;
  initial: string;
  href: string;
};

let bannerId = 0;

export function GlobalNotificationBanner() {
  const [location] = useLocation();
  const [banners, setBanners] = useState<Banner[]>([]);

  const dismiss = useCallback((id: string) => {
    setBanners((b) => b.filter((x) => x.id !== id));
  }, []);

  const push = useCallback((b: Omit<Banner, "id">) => {
    if (!notifMsgEnabled()) return;
    const id = String(++bannerId);
    setBanners((prev) => [...prev.slice(-2), { id, ...b }]);
    setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);

  useEffect(() => {
    return wsClient.subscribe((ev) => {
      if (ev.type === "message") {
        const onFriends = location === "/friends" || location.startsWith("/friends");
        if (onFriends) return;
        fireMessageNotif(ev.msg.from, ev.msg.text, ev.msg.from);
        push({
          type: "message",
          title: ev.msg.from,
          body: ev.msg.text.length > 60 ? ev.msg.text.slice(0, 60) + "…" : ev.msg.text,
          avatar: getCachedAvatar(ev.msg.from),
          initial: ev.msg.from[0]?.toUpperCase() ?? "?",
          href: "/friends",
        });
      } else if (ev.type === "friend_request") {
        fireFriendRequestNotif(ev.request.fromName);
        push({
          type: "friend_request",
          title: ev.request.fromName,
          body: "sent you a friend request",
          avatar: getCachedAvatar(ev.request.fromEmail),
          initial: ev.request.fromName[0]?.toUpperCase() ?? "?",
          href: "/friends",
        });
      } else if (ev.type === "friend_accepted") {
        fireFriendAcceptedNotif(ev.by.name);
        push({
          type: "friend_accepted",
          title: ev.by.name,
          body: "accepted your friend request!",
          avatar: getCachedAvatar(ev.by.email),
          initial: ev.by.name[0]?.toUpperCase() ?? "?",
          href: "/friends",
        });
      }
    });
  }, [location, push]);

  return (
    <div className="fixed top-4 right-4 z-[300] flex flex-col gap-2 items-end pointer-events-none">
      <AnimatePresence>
        {banners.map((b) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: "spring", damping: 24, stiffness: 300 }}
            className="pointer-events-auto"
          >
            <a
              href={b.href}
              onClick={() => dismiss(b.id)}
              className="flex items-center gap-3 bg-white border border-border shadow-xl rounded-2xl px-4 py-3 max-w-[300px] hover:shadow-2xl transition-shadow cursor-pointer no-underline"
            >
              <div className="w-9 h-9 rounded-full flex-shrink-0 overflow-hidden bg-primary/20 flex items-center justify-center">
                {b.avatar ? (
                  <img src={b.avatar} alt={b.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-extrabold text-primary">{b.initial}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  {b.type === "message" ? (
                    <MessageCircle size={11} className="text-primary flex-shrink-0" />
                  ) : (
                    <UserPlus size={11} className="text-primary flex-shrink-0" />
                  )}
                  <p className="text-xs font-bold text-foreground truncate">{b.title}</p>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{b.body}</p>
              </div>
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); dismiss(b.id); }}
                className="flex-shrink-0 w-5 h-5 rounded-full hover:bg-muted/60 flex items-center justify-center text-muted-foreground/60 hover:text-foreground transition-colors"
              >
                <X size={11} />
              </button>
            </a>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

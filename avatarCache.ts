import { useState, useEffect, useRef } from "react";
import { getCachedAvatar, fetchAvatarFromServer } from "@/lib/avatarCache";

export function useAvatar(email: string | undefined): string | null {
  const [avatar, setAvatar] = useState<string | null>(() =>
    email ? getCachedAvatar(email) : null
  );
  const lastEmail = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!email) { setAvatar(null); return; }
    if (lastEmail.current !== email) {
      lastEmail.current = email;
      setAvatar(getCachedAvatar(email));
    }
    let cancelled = false;
    fetchAvatarFromServer(email).then((v) => {
      if (!cancelled) setAvatar(v);
    });
    return () => { cancelled = true; };
  }, [email]);

  return avatar;
}

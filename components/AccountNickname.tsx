"use client";

import { useCallback, useEffect, useState } from "react";

export default function AccountNickname() {
  const [nickname, setNickname] = useState("");
  const loadNickname = useCallback(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setNickname(data?.pseudo || ""))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadNickname();
    window.addEventListener("nexuscrew:pseudo-updated", loadNickname);
    return () => window.removeEventListener("nexuscrew:pseudo-updated", loadNickname);
  }, [loadNickname]);

  if (!nickname) return null;
  return (
    <a href="/profile" aria-label={`Profil de ${nickname}`} style={{ position: "fixed", top: "18px", right: "82px", zIndex: 2000, padding: "10px 14px", borderRadius: "999px", background: "rgba(25, 21, 43, .96)", border: "1px solid #8d62f5", color: "#f2edff", textDecoration: "none", fontWeight: "bold", boxShadow: "0 8px 24px rgba(0,0,0,.45)" }}>
      👤 {nickname}
    </a>
  );
}

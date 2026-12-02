"use client";

import { useEffect } from "react";

export default function ProfileSync() {
  useEffect(() => {
    let lastPseudo = "";
    const sync = async () => {
      try {
        const raw = localStorage.getItem("leagueTeamHubPlayerProfile");
        if (!raw) return;
        const profile = JSON.parse(raw) as { pseudo?: string };
        const pseudo = String(profile.pseudo || "").trim();
        if (!pseudo || pseudo === lastPseudo) return;
        const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pseudo }) });
        if (response.ok) {
          lastPseudo = pseudo;
          window.dispatchEvent(new Event("nexuscrew:pseudo-updated"));
        }
      } catch {}
    };
    sync();
    const timer = window.setInterval(sync, 700);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}

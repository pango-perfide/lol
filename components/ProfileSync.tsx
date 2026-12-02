"use client";

import { useEffect } from "react";

export default function ProfileSync() {
  useEffect(() => {
    let lastValue = "";
    const sync = async () => {
      try {
        const raw = localStorage.getItem("leagueTeamHubPlayerProfile");
        if (!raw) return;
        const profile = JSON.parse(raw) as { pseudo?: string; riotId?: string; riotRegion?: string };
        const value = [profile.pseudo || "", profile.riotId || "", profile.riotRegion || ""].join("|");
        if (value === lastValue) return;
        const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pseudo: profile.pseudo, riotId: profile.riotId, riotRegion: profile.riotRegion }) });
        if (response.ok) { lastValue = value; window.dispatchEvent(new Event("nexuscrew:pseudo-updated")); }
      } catch {}
    };
    sync();
    const timer = window.setInterval(sync, 700);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}

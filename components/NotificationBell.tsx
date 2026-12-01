"use client";

import { useEffect, useState } from "react";

type Notification = {
  id: number;
  message: string;
  read_at: string | null;
  created_at: string;
};

export default function NotificationBell() {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  async function loadNotifications() {
    try {
      const response = await fetch("/api/notifications", { cache: "no-store" });
      if (!response.ok) return;
      const result = await response.json();
      setItems(result);
    } catch {
      // La cloche reste silencieuse si la personne n'est pas connectée.
    }
  }

  useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 20000);
    return () => window.clearInterval(timer);
  }, []);

  const unreadCount = items.filter((item) => !item.read_at).length;

  async function markAsRead(id: number) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setItems((current) => current.map((item) => item.id === id ? { ...item, read_at: new Date().toISOString() } : item));
  }

  return (
    <div style={wrapperStyle}>
      <button type="button" onClick={() => setOpen((value) => !value)} style={bellStyle} aria-label="Notifications">
        🔔
        {unreadCount > 0 && <span style={badgeStyle}>{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && (
        <div style={panelStyle}>
          <strong>Notifications</strong>
          {!items.length && <p style={mutedStyle}>Aucune notification pour le moment.</p>}
          {items.map((item) => (
            <button key={item.id} type="button" onClick={() => markAsRead(item.id)} style={item.read_at ? readItemStyle : itemStyle}>
              {item.message}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const wrapperStyle = { position: "fixed" as const, top: "18px", right: "20px", zIndex: 50 };
const bellStyle = { position: "relative" as const, width: "48px", height: "48px", border: "1px solid #51466f", borderRadius: "50%", background: "#19152b", color: "white", fontSize: "21px", cursor: "pointer", boxShadow: "0 8px 24px rgba(0,0,0,.35)" };
const badgeStyle = { position: "absolute" as const, top: "-4px", right: "-4px", minWidth: "20px", height: "20px", padding: "0 4px", borderRadius: "99px", background: "#ef476f", color: "white", fontSize: "11px", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center" };
const panelStyle = { width: "280px", marginTop: "10px", padding: "16px", borderRadius: "14px", background: "#19152b", border: "1px solid #51466f", boxShadow: "0 16px 40px rgba(0,0,0,.45)" };
const itemStyle = { display: "block", width: "100%", marginTop: "10px", padding: "10px", border: 0, borderRadius: "8px", background: "#302554", color: "white", textAlign: "left" as const, cursor: "pointer" };
const readItemStyle = { ...itemStyle, opacity: .65 };
const mutedStyle = { color: "#bdb7cf", lineHeight: 1.5 };

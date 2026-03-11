"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import ChatInterface from "@/components/ChatInterface";

export default function HomePage() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function check() {
      try {
        const res = await fetch("/api/chat");
        if (!cancelled) setIsConnected(res.ok);
      } catch {
        if (!cancelled) setIsConnected(false);
      }
    }
    check();
    const id = setInterval(check, 30_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-gradient-to-b from-navy-950 to-navy-900">
      <Header isConnected={isConnected} />
      <main className="flex-1 flex flex-col min-h-0">
        <ChatInterface />
      </main>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface UseIdleLogoutOptions {
  enabled: boolean;
  idleTimeoutMs?: number;
  loginPath?: string;
  onBeforeLogout?: () => void;
}

const ACTIVITY_EVENTS: Array<keyof WindowEventMap> = [
  "mousemove",
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
];

async function clearClientAdminSession(): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      sessionStorage.removeItem("surya_snack_admin_session_active");
      sessionStorage.removeItem("admin_authenticated");
      localStorage.removeItem("admin_authenticated");
      localStorage.removeItem("isAdminLoggedIn");
    } catch {
      // Abaikan jika storage diblokir
    }
  }
  try {
    await supabase.auth.signOut();
  } catch {
    // Abaikan jika gagal signOut
  }
}

export function useIdleLogout({
  enabled,
  idleTimeoutMs = 5 * 60 * 1000,
  loginPath = "/admin/login",
  onBeforeLogout,
}: UseIdleLogoutOptions) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }

    triggeredRef.current = false;

    const clearTimer = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const handleExpire = async () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      clearTimer();
      onBeforeLogout?.();
      await clearClientAdminSession();
      router.replace(loginPath);
    };

    const resetTimer = () => {
      if (triggeredRef.current) return;
      clearTimer();
      timerRef.current = setTimeout(() => {
        void handleExpire();
      }, idleTimeoutMs);
    };

    resetTimer();

    ACTIVITY_EVENTS.forEach((eventName) => {
      window.addEventListener(eventName, resetTimer, { passive: true });
    });

    return () => {
      clearTimer();
      ACTIVITY_EVENTS.forEach((eventName) => {
        window.removeEventListener(eventName, resetTimer);
      });
    };
  }, [enabled, idleTimeoutMs, loginPath, onBeforeLogout, router]);
}
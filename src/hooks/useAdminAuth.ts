"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

function hasLocalAdminFlag(): boolean {
  if (typeof window === "undefined") return false;
  return (
    localStorage.getItem("admin_authenticated") === "true" ||
    localStorage.getItem("isAdminLoggedIn") === "true" ||
    sessionStorage.getItem("admin_authenticated") === "true"
  );
}

export function useAdminAuth() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function verifyAuth() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session && !hasLocalAdminFlag()) {
          if (isMounted) setIsAuthorized(false);
          router.replace("/admin/login");
          return;
        }

        if (isMounted) {
          setIsAuthorized(true);
        }
      } catch {
        if (!hasLocalAdminFlag()) {
          if (isMounted) setIsAuthorized(false);
          router.replace("/admin/login");
        } else if (isMounted) {
          setIsAuthorized(true);
        }
      }
    }

    verifyAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && !hasLocalAdminFlag()) {
        if (isMounted) setIsAuthorized(false);
        router.replace("/admin/login");
      } else if (isMounted) {
        setIsAuthorized(true);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  return isAuthorized;
}
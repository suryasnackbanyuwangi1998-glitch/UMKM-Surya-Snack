// src/app/admin/reset-password/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import { supabase } from "@/lib/supabase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faKey,
  faEye,
  faEyeSlash,
  faArrowLeft,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const DEFAULT_LOGIN_BG =
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1920";
const CACHE_KEY = "surya_snack_login_bg";
const RECOVERY_SYNC_KEY = "surya_snack_recovery_signal";

function normalizeDriveImageUrl(url?: string): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return DEFAULT_LOGIN_BG;

  const lh3Match = trimmed.match(
    /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/
  );
  if (lh3Match?.[1])
    return `https://lh3.googleusercontent.com/d/${lh3Match[1]}`;

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1])
    return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;

  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (trimmed.includes("drive.google.com") && queryMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${queryMatch[1]}`;
  }

  return trimmed;
}

export default function AdminResetPasswordPage() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionInvalid, setSessionInvalid] = useState(false);
  const [syncedToExistingTab, setSyncedToExistingTab] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [bgImageUrl, setBgImageUrl] = useState<string>("");
  const [isMounted, setIsMounted] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);

    const cachedBg = localStorage.getItem(CACHE_KEY);
    if (cachedBg) {
      setBgImageUrl(cachedBg);
    }

    async function fetchBackground() {
      const { data } = await supabase
        .from("store_settings")
        .select("login_bg_url")
        .eq("id", "main")
        .maybeSingle();

      const resolvedUrl = data?.login_bg_url
        ? normalizeDriveImageUrl(data.login_bg_url)
        : DEFAULT_LOGIN_BG;

      setBgImageUrl(resolvedUrl);
      localStorage.setItem(CACHE_KEY, resolvedUrl);
    }

    fetchBackground();

    let active = true;

    const notifyExistingTabAndTryClose = () => {
      try {
        localStorage.setItem(RECOVERY_SYNC_KEY, String(Date.now()));
        if ("BroadcastChannel" in window) {
          const ch = new BroadcastChannel("surya_snack_auth_channel");
          ch.postMessage("RECOVERY_READY");
          ch.close();
        }
        setSyncedToExistingTab(true);
        window.close();
      } catch {
        // Biarkan halaman ini tampil sebagai fallback jika browser menolak window.close()
      }
    };

    async function initRecoverySession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (session) {
        setSessionReady(true);
        notifyExistingTabAndTryClose();
        return;
      }

      setTimeout(async () => {
        if (!active) return;
        const {
          data: { session: retrySession },
        } = await supabase.auth.getSession();

        if (!active) return;
        if (retrySession) {
          setSessionReady(true);
          notifyExistingTabAndTryClose();
        } else {
          setSessionInvalid(true);
        }
      }, 1200);
    }

    initRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setSessionReady(true);
        setSessionInvalid(false);
        notifyExistingTabAndTryClose();
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (newPassword.length < 6) {
      setFeedback({
        type: "error",
        message: "Kata sandi baru minimal harus terdiri dari 6 karakter.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        type: "error",
        message: "Konfirmasi kata sandi tidak cocok.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        throw new Error(error.message || "Gagal memperbarui kata sandi.");
      }

      setFeedback({
        type: "success",
        message:
          "Kata sandi berhasil diperbarui! Mengalihkan ke halaman login...",
      });

      await supabase.auth.signOut();

      setTimeout(() => {
        router.replace("/admin/login");
      }, 1500);
    } catch (err: any) {
      setFeedback({
        type: "error",
        message: err?.message || "Gagal memperbarui kata sandi.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isMounted) {
    return null;
  }

  return (
    <main
      className={`${jakarta.variable} ${jakarta.className} min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#FAF7F2] text-[#3b0912] antialiased`}
    >
      {/* Background Foto Hangat */}
      <div className="absolute inset-0 z-0">
        {bgImageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 blur-[2px]"
            style={{ backgroundImage: `url('${bgImageUrl}')` }}
          />
        )}
        <div className="absolute inset-0 bg-[#FAF7F2]/65 backdrop-blur-[2px]" />
      </div>

      {/* Kartu Modal Reset Kata Sandi */}
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#FAF7F2]/95 border border-[#E6D7BE] shadow-[0_24px_60px_rgba(59,9,18,0.18)] p-7 sm:p-9">
        <div className="mb-4">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#6E5E53] hover:text-[#3b0912] transition-colors"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-3 h-3" />
            <span>Kembali ke Login</span>
          </Link>
        </div>

        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#3b0912] border border-[#E6D7BE] flex items-center justify-center text-[#F3D299] shadow-sm">
            <FontAwesomeIcon
              icon={feedback?.type === "success" ? faCircleCheck : faKey}
              className="w-5 h-5"
            />
          </div>

          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#3b0912]">
            Buat Kata Sandi Baru
          </h1>

          <p className="text-xs sm:text-sm text-[#6E5E53] leading-relaxed max-w-xs">
            {syncedToExistingTab
              ? "Tab sebelumnya sudah diperbarui ke halaman reset sandi. Anda dapat menutup tab ini atau langsung mengganti sandi di bawah."
              : "Silakan masukkan kata sandi baru untuk akun admin Surya Snack Anda."}
          </p>
        </div>

        {feedback && (
          <div
            className={`mt-5 p-3 rounded-xl text-xs font-semibold text-center border ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-rose-50 border-rose-300 text-rose-800"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {!sessionReady && !sessionInvalid && (
          <div className="mt-6 py-6 flex flex-col items-center gap-2.5 text-center">
            <span className="inline-block w-6 h-6 border-2 border-[#3b0912] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-[#6E5E53]">
              Memverifikasi tautan reset kata sandi...
            </p>
          </div>
        )}

        {sessionInvalid && !sessionReady && (
          <div className="mt-6 space-y-4 text-center">
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-800 leading-relaxed">
              Tautan reset kata sandi tidak valid atau sudah kedaluwarsa.
              Silakan minta tautan baru.
            </div>
            <Link
              href="/admin/lupa-sandi"
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#3b0912] hover:bg-[#5c0f1c] py-3 text-xs sm:text-sm font-bold text-white shadow-md transition-colors"
            >
              Minta Tautan Baru
            </Link>
          </div>
        )}

        {sessionReady && (
          <form
            onSubmit={handleUpdatePassword}
            className="mt-6 space-y-4"
            autoComplete="off"
          >
            <div>
              <label
                htmlFor="new-admin-password"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5"
              >
                KATA SANDI BARU
              </label>
              <div className="relative">
                <input
                  id="new-admin-password"
                  type={showNewPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Minimal 6 karakter..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  suppressHydrationWarning
                  className="w-full rounded-xl bg-white border border-[#E6D7BE] pl-4 pr-11 py-3 text-sm text-[#3b0912] placeholder-[#6E5E53]/55 focus:outline-none focus:border-[#3b0912] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  suppressHydrationWarning
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E5E53] hover:text-[#3b0912] p-1 cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={showNewPassword ? faEyeSlash : faEye}
                    className="w-4 h-4"
                  />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-admin-password"
                className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5"
              >
                ULANGI KATA SANDI BARU
              </label>
              <div className="relative">
                <input
                  id="confirm-admin-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Ketik ulang kata sandi baru..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  suppressHydrationWarning
                  className="w-full rounded-xl bg-white border border-[#E6D7BE] pl-4 pr-11 py-3 text-sm text-[#3b0912] placeholder-[#6E5E53]/55 focus:outline-none focus:border-[#3b0912] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  suppressHydrationWarning
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E5E53] hover:text-[#3b0912] p-1 cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={showConfirmPassword ? faEyeSlash : faEye}
                    className="w-4 h-4"
                  />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || feedback?.type === "success"}
              suppressHydrationWarning
              className="w-full mt-2 rounded-xl bg-[#3b0912] hover:bg-[#5c0f1c] py-3.5 text-xs sm:text-sm font-bold text-white shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Simpan Kata Sandi Baru</span>
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
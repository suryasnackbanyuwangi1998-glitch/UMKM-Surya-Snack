// src/app/admin/layout.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import { supabase } from "@/lib/supabase";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const AUTH_ROUTES = [
  "/admin/login",
  "/admin/lupa-sandi",
  "/admin/reset-password",
];

function normalizeSidebarLogoUrl(url?: string | null): string {
  const trimmed = (url || "").trim();
  if (!trimmed || trimmed === "/logo.jpeg") return "";
  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) return trimmed;

  const lh3Match = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return `https://lh3.googleusercontent.com/d/${lh3Match[1]}`;

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;

  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (trimmed.includes("drive.google.com") && queryMatch?.[1]) {
    return `https://lh3.googleusercontent.com/d/${queryMatch[1]}`;
  }

  return trimmed;
}

function SidebarBrandLogo({
  logoUrl,
  alt = "Surya Snack Logo",
  className = "w-10 h-10",
}: {
  logoUrl?: string;
  alt?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const normalizedUrl = normalizeSidebarLogoUrl(logoUrl);

  useEffect(() => {
    setImgError(false);
  }, [normalizedUrl]);

  if (!normalizedUrl || imgError) {
    return (
      <div
        aria-hidden="true"
        className={`${className} rounded-xl border border-[#E6D7BE]/60 bg-linear-to-br from-[#6A101B] to-[#32040A] flex items-center justify-center shrink-0 shadow-xs`}
      >
        <span className="font-extrabold text-xs tracking-wider text-amber-200">
          SS
        </span>
      </div>
    );
  }

  return (
    <img
      src={normalizedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${className} object-cover rounded-xl border border-[#E6D7BE]/50 bg-[#32040A] shrink-0`}
    />
  );
}

function IconGrid({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1.8" />
      <rect x="14" y="3" width="7" height="7" rx="1.8" />
      <rect x="14" y="14" width="7" height="7" rx="1.8" />
      <rect x="3" y="14" width="7" height="7" rx="1.8" />
    </svg>
  );
}

function IconCube({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

function IconContact({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconSliders({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function IconDots({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

function IconExternalWeb({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function IconLogout({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function IconSidebarToggle({
  direction = "left",
  className = "w-4.5 h-4.5",
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <line x1="9" y1="3" x2="9" y2="21" />
      {direction === "right" ? (
        <polyline points="13 9 16 12 13 15" />
      ) : (
        <polyline points="15 9 12 12 15 15" />
      )}
    </svg>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [storeLogoUrl, setStoreLogoUrl] = useState("");
  const [storeName, setStoreName] = useState("Surya Snack");

  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`)
  );

  useEffect(() => {
    if (isAuthPage) return;

    let active = true;

    async function loadStoreIdentity() {
      try {
        const { data } = await supabase
          .from("store_settings")
          .select("store_name, store_logo_url, logo_url")
          .eq("id", "main")
          .maybeSingle();

        if (!active || !data) return;

        if (typeof data.store_name === "string" && data.store_name.trim()) {
          setStoreName(data.store_name.trim());
        }

        const rawLogo = data.store_logo_url || data.logo_url || "";
        setStoreLogoUrl(normalizeSidebarLogoUrl(rawLogo));
      } catch (err) {
        console.error("Gagal memuat logo sidebar dari identitas toko:", err);
      }
    }

    loadStoreIdentity();

    const handleCustomUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ logoUrl?: string; storeName?: string }>)
        ?.detail;
      if (typeof detail?.logoUrl === "string") {
        setStoreLogoUrl(normalizeSidebarLogoUrl(detail.logoUrl));
      }
      if (typeof detail?.storeName === "string" && detail.storeName.trim()) {
        setStoreName(detail.storeName.trim());
      }
    };

    window.addEventListener("store-identity-updated", handleCustomUpdate);

    return () => {
      active = false;
      window.removeEventListener("store-identity-updated", handleCustomUpdate);
    };
  }, [isAuthPage, pathname]);

  const handleLogout = async () => {
    setIsMoreOpen(false);
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  if (isAuthPage) {
    return (
      <div className={`${jakarta.variable} ${jakarta.className}`}>
        {children}
      </div>
    );
  }

  const menuItems = [
    {
      href: "/admin/dashboard",
      label: "Beranda",
      mobileLabel: "Beranda",
      icon: IconGrid,
    },
    {
      href: "/admin/produk",
      label: "Kelola Katalog",
      mobileLabel: "Katalog",
      icon: IconCube,
    },
    {
      href: "/admin/kontak",
      label: "Kontak & WA",
      mobileLabel: "Kontak",
      icon: IconContact,
    },
    {
      href: "/admin/pengaturan",
      label: "Pengaturan",
      mobileLabel: "Pengaturan",
      icon: IconSliders,
    },
  ];

  return (
    <div
      className={`${jakarta.variable} ${jakarta.className} min-h-dvh bg-[#FAF7F2] text-[#231914] flex flex-col md:flex-row antialiased`}
    >
      {/* ===== 1. SIDEBAR KIRI (DESKTOP / TABLET >= 768px) ===== */}
      <aside
        className={`hidden md:flex flex-col sticky top-0 h-screen shrink-0 bg-linear-to-b from-[#4A0810] via-[#3c060d] to-[#32040A] border-r border-[#E6D7BE]/25 text-[#FAF7F2] transition-all duration-300 ease-out shadow-[0_12px_32px_-18px_rgba(35,25,20,0.25)] ${
          isCollapsed ? "w-22" : "w-64"
        }`}
      >
        {/* Header Brand & Tombol Toggle */}
        <div
          className={`px-5 pt-6 pb-5 border-b border-[#E6D7BE]/20 shrink-0 ${
            isCollapsed
              ? "flex items-center justify-center"
              : "flex items-center justify-between gap-2"
          }`}
        >
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              title="Perluas Sidebar"
              className="group relative w-11 h-11 min-h-11 rounded-xl overflow-hidden border border-[#E6D7BE]/50 hover:border-amber-200 transition-all duration-300 cursor-pointer shrink-0 flex items-center justify-center bg-[#32040A]"
            >
              <SidebarBrandLogo
                logoUrl={storeLogoUrl}
                alt={`${storeName} Logo`}
                className="w-full h-full border-0 rounded-none transition-all duration-300 group-hover:opacity-0 group-hover:scale-90"
              />
              <span className="absolute inset-0 flex items-center justify-center text-amber-200 bg-[#F3ECE0]/15 opacity-0 scale-90 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100">
                <IconSidebarToggle direction="right" className="w-5 h-5" />
              </span>
            </button>
          ) : (
            <>
              <div className="flex items-center gap-3 overflow-hidden">
                <SidebarBrandLogo
                  logoUrl={storeLogoUrl}
                  alt={`${storeName} Logo`}
                  className="w-10 h-10"
                />
                <div className="min-w-0">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200/90 truncate">
                    Est. 1998
                  </span>
                  <h2 className="text-[17px] font-extrabold tracking-tight text-white leading-tight truncate">
                    {storeName}
                  </h2>
                  <p className="text-[11px] font-medium text-[#FAF7F2]/75 truncate">
                    Etalase &amp; Katalog Admin
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                title="Kecilkan Sidebar"
                className="flex w-11 h-11 min-h-11 rounded-xl bg-white/10 hover:bg-[#F3ECE0]/20 text-amber-200 border border-[#E6D7BE]/25 items-center justify-center transition-all duration-300 cursor-pointer shrink-0"
              >
                <IconSidebarToggle direction="left" className="w-4.5 h-4.5" />
              </button>
            </>
          )}
        </div>

        {/* Menu Navigasi Desktop */}
        <nav className="flex-1 px-3.5 py-5 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname?.startsWith(item.href));
            const IconComponent = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : ""}
                className={`flex items-center gap-3.5 min-h-11 transition-all duration-300 ease-out group ${
                  isCollapsed
                    ? "w-12 h-12 mx-auto justify-center rounded-xl px-0"
                    : "px-4 py-3 rounded-xl"
                } ${
                  active
                    ? "bg-[#F3ECE0] text-[#4A0810] font-bold border border-[#E6D7BE] shadow-xs"
                    : "text-[#FAF7F2]/85 font-medium hover:bg-white/10 hover:text-amber-200"
                }`}
              >
                <IconComponent
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    active
                      ? "text-[#B45309]"
                      : "text-amber-200/80 group-hover:text-amber-200"
                  }`}
                />
                <span
                  className={`text-[14px] truncate ${
                    isCollapsed ? "hidden" : "block"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar Desktop */}
        <div className="px-3.5 py-4 border-t border-[#E6D7BE]/20 bg-[#32040A]/60 space-y-1.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            title={isCollapsed ? "Lihat Etalase" : ""}
            className={`flex items-center gap-3.5 min-h-11 text-[#FAF7F2]/90 hover:bg-white/10 hover:text-amber-200 font-medium transition-all duration-300 ${
              isCollapsed
                ? "w-12 h-12 mx-auto justify-center rounded-xl px-0"
                : "px-4 py-2.5 rounded-xl"
            }`}
          >
            <IconExternalWeb className="w-5 h-5 text-amber-200 shrink-0" />
            <span
              className={`text-[14px] truncate ${
                isCollapsed ? "hidden" : "block"
              }`}
            >
              Lihat Etalase
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? "Keluar" : ""}
            className={`w-full flex items-center gap-3.5 min-h-11 text-rose-200 hover:bg-rose-950/60 hover:text-white font-semibold transition-all duration-300 cursor-pointer ${
              isCollapsed
                ? "w-12 h-12 mx-auto justify-center rounded-xl px-0"
                : "px-4 py-2.5 rounded-xl"
            }`}
          >
            <IconLogout className="w-5 h-5 text-rose-300 shrink-0" />
            <span
              className={`text-[14px] truncate ${
                isCollapsed ? "hidden" : "block"
              }`}
            >
              Keluar (Logout)
            </span>
          </button>
        </div>
      </aside>

      {/* ===== 2. AREA KONTEN UTAMA ===== */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 bg-[#FAF7F2] pb-24 md:pb-0 overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* ===== 3. POP-UP MENU TAMBAHAN & BOTTOM NAVIGATION BAR (MOBILE < 768px) ===== */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="md:hidden fixed inset-0 z-35 bg-[#231914]/35 backdrop-blur-2xs"
        />
      )}

      {isMoreOpen && (
        <div className="md:hidden fixed bottom-22 right-3 z-50 w-52 rounded-[20px] bg-[#FFFFFF] border border-[#E6D7BE] p-2.5 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.25)] space-y-1">
          <Link
            href="/"
            target="_blank"
            onClick={() => setIsMoreOpen(false)}
            className="flex items-center gap-3 min-h-11 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#4A0810] hover:bg-[#F3ECE0] active:scale-[0.98] transition-all duration-300"
          >
            <IconExternalWeb className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>Lihat Etalase</span>
          </Link>

          <div className="h-px bg-[#E6D7BE] mx-2" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 min-h-11 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#4A0810] hover:bg-rose-50 active:scale-[0.98] transition-all duration-300 cursor-pointer"
          >
            <IconLogout className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#4A0810] border-t border-[#E6D7BE]/30 shadow-[0_-8px_24px_-12px_rgba(35,25,20,0.3)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 gap-1 px-2 py-1.5">
          {menuItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname?.startsWith(item.href));
            const IconComponent = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMoreOpen(false)}
                className={`flex flex-col items-center justify-center min-h-11 py-1.5 px-1 rounded-xl transition-all duration-300 active:scale-[0.98] ${
                  active
                    ? "bg-[#F3ECE0] text-[#4A0810] font-bold shadow-2xs"
                    : "text-[#FAF7F2]/85 hover:text-amber-200 font-medium"
                }`}
              >
                <IconComponent
                  className={`w-4.5 h-4.5 mb-0.5 shrink-0 ${
                    active ? "text-[#B45309]" : "text-amber-200/85"
                  }`}
                />
                <span className="text-[10px] leading-tight tracking-tight truncate max-w-full">
                  {item.mobileLabel}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center min-h-11 py-1.5 px-1 rounded-xl transition-all duration-300 active:scale-[0.98] cursor-pointer ${
              isMoreOpen
                ? "bg-[#F3ECE0] text-[#4A0810] font-bold"
                : "text-[#FAF7F2]/85 hover:text-amber-200 font-medium"
            }`}
          >
            <IconDots
              className={`w-4.5 h-4.5 mb-0.5 shrink-0 ${
                isMoreOpen ? "text-[#B45309]" : "text-amber-200/85"
              }`}
            />
            <span className="text-[10px] leading-tight tracking-tight truncate max-w-full">
              Lainnya
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
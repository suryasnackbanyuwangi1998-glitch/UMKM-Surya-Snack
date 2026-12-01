// src/app/admin/layout.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

// Kumpulan Ikon Garis (Outline) Elegan & Berkelas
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

  const isLoginPage = pathname === "/admin/login";

  const handleLogout = () => {
    setIsMoreOpen(false);
    router.push("/admin/login");
  };

  if (isLoginPage) {
    return <>{children}</>;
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
      label: "Kelola Produk",
      mobileLabel: "Produk",
      icon: IconCube,
    },
    {
      href: "/admin/kontak",
      label: "Kontak",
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
      className={`${jakarta.variable} ${jakarta.className} admin-modern min-h-dvh bg-[#F8F9FA] text-slate-800 flex flex-col md:flex-row antialiased`}
    >
      {/* ===== 1. SIDEBAR KIRI (KHUSUS DESKTOP / TABLET >= 768px) ===== */}
      <aside
        className={`hidden md:flex flex-col sticky top-0 h-screen shrink-0 bg-linear-to-b from-[#3b0912] via-[#5c0f1c] to-[#26050b] border-r border-amber-400/15 text-amber-50 transition-all duration-300 shadow-2xl ${
          isCollapsed ? "w-22" : "w-64"
        }`}
      >
        {/* Header Brand & Tombol Toggle */}
        <div
          className={`px-5 pt-6 pb-5 border-b border-amber-400/15 shrink-0 ${
            isCollapsed
              ? "flex items-center justify-center"
              : "flex items-center justify-between gap-2"
          }`}
        >
          {isCollapsed ? (
            /* Saat sidebar kecil: tampil foto logo, dan saat di-hover muncul ikon buka sidebar */
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              title="Perluas Sidebar"
              className="group relative w-11 h-11 rounded-xl overflow-hidden border border-amber-400/40 hover:border-amber-300 shadow-md transition-all duration-200 cursor-pointer shrink-0 flex items-center justify-center bg-[#3b0912]"
            >
              <Image
                src="/logo.jpeg"
                alt="Perluas Sidebar Surya Snack"
                width={44}
                height={44}
                className="w-full h-full object-cover transition-all duration-200 group-hover:opacity-0 group-hover:scale-90"
                priority
              />
              <span className="absolute inset-0 flex items-center justify-center text-amber-300 bg-white/10 opacity-0 scale-90 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100">
                <IconSidebarToggle direction="right" className="w-5 h-5" />
              </span>
            </button>
          ) : (
            /* Saat sidebar lebar: logo + nama toko di kiri, ikon perkecil di kanan */
            <>
              <div className="flex items-center gap-3 overflow-hidden">
                <Image
                  src="/logo.jpeg"
                  alt="Surya Snack Logo"
                  width={40}
                  height={40}
                  className="w-10 h-10 object-cover rounded-xl border border-amber-400/40 shadow-sm shrink-0"
                  priority
                />
                <div className="min-w-0">
                  <h2 className="text-[17px] font-extrabold tracking-tight text-amber-100 leading-tight truncate">
                    Surya Snack
                  </h2>
                  <p className="text-[11px] font-medium text-amber-300/85 truncate mt-0.5">
                    Admin Control Panel
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                title="Kecilkan Sidebar"
                className="flex w-10 h-10 rounded-xl bg-white/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/20 items-center justify-center transition cursor-pointer shrink-0"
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
                pathname.startsWith(item.href));
            const IconComponent = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : ""}
                className={`flex items-center gap-3.5 transition-all duration-200 group ${
                  isCollapsed
                    ? "w-12 h-12 mx-auto justify-center rounded-2xl px-0"
                    : "px-4 py-3.5 rounded-2xl"
                } ${
                  active
                    ? "bg-linear-to-r from-amber-300 via-amber-400 to-amber-500 text-[#3b0912] font-bold shadow-lg shadow-amber-500/20"
                    : "text-amber-100/80 font-medium hover:bg-white/10 hover:text-amber-200"
                }`}
              >
                <IconComponent
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    active
                      ? "text-[#3b0912]"
                      : "text-amber-300/80 group-hover:text-amber-300"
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
        <div className="px-3.5 py-4 border-t border-amber-400/15 bg-black/20 space-y-1.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            title={isCollapsed ? "Lihat Website" : ""}
            className={`flex items-center gap-3.5 text-amber-100/85 hover:bg-white/10 hover:text-amber-200 font-medium transition-all duration-200 ${
              isCollapsed
                ? "w-12 h-12 mx-auto justify-center rounded-2xl px-0"
                : "px-4 py-3 rounded-2xl"
            }`}
          >
            <IconExternalWeb className="w-5 h-5 text-amber-300 shrink-0" />
            <span
              className={`text-[14px] truncate ${
                isCollapsed ? "hidden" : "block"
              }`}
            >
              Lihat Website
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? "Keluar (Logout)" : ""}
            className={`w-full flex items-center gap-3.5 text-rose-200 hover:bg-rose-500/20 hover:text-amber-100 font-semibold transition-all duration-200 cursor-pointer ${
              isCollapsed
                ? "w-12 h-12 mx-auto justify-center rounded-2xl px-0"
                : "px-4 py-3 rounded-2xl"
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
        <main className="flex-1 bg-[#FAF8F5] pb-24 md:pb-0 overflow-x-hidden">
          {children}
        </main>
      </div>

      {/* ===== 3. POP-UP MENU TAMBAHAN & BOTTOM NAVIGATION BAR (HANDPHONE < 768px) ===== */}
      {isMoreOpen && (
        <div
          onClick={() => setIsMoreOpen(false)}
          className="md:hidden fixed inset-0 z-35 bg-black/30 backdrop-blur-2xs"
        />
      )}

      {isMoreOpen && (
        <div className="md:hidden fixed bottom-20 right-3 z-50 w-48 rounded-2xl bg-[#3b0912] border border-amber-400/30 p-2 shadow-2xl space-y-1">
          <Link
            href="/"
            target="_blank"
            onClick={() => setIsMoreOpen(false)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-amber-100 hover:bg-white/10 active:scale-95 transition"
          >
            <IconExternalWeb className="w-4 h-4 text-amber-300 shrink-0" />
            <span>Lihat Website</span>
          </Link>

          <div className="h-px bg-amber-400/15 mx-2" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-200 hover:bg-rose-500/20 active:scale-95 transition cursor-pointer"
          >
            <IconLogout className="w-4 h-4 text-rose-300 shrink-0" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-linear-to-r from-[#3b0912] via-[#5c0f1c] to-[#26050b] border-t border-amber-400/20 shadow-[0_-6px_24px_rgba(0,0,0,0.25)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 gap-1 px-2 py-1.5">
          {menuItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(item.href));
            const IconComponent = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMoreOpen(false)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-200 active:scale-95 ${
                  active
                    ? "bg-linear-to-b from-amber-300 to-amber-500 text-[#3b0912] font-bold shadow-sm"
                    : "text-amber-100/80 hover:text-amber-200 font-medium"
                }`}
              >
                <IconComponent
                  className={`w-4.5 h-4.5 mb-0.5 shrink-0 ${
                    active ? "text-[#3b0912]" : "text-amber-300/85"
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
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all duration-200 active:scale-95 cursor-pointer ${
              isMoreOpen
                ? "bg-white/15 text-amber-200 font-bold"
                : "text-amber-100/80 hover:text-amber-200 font-medium"
            }`}
          >
            <IconDots className="w-4.5 h-4.5 mb-0.5 text-amber-300/85 shrink-0" />
            <span className="text-[10px] leading-tight tracking-tight truncate max-w-full">
              Lainnya
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
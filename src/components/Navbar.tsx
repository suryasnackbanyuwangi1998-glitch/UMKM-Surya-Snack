// src/components/Navbar.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faInstagram } from '@fortawesome/free-brands-svg-icons';
import { supabase } from '@/lib/supabase';
import { useStoreContact } from '@/context/ContactProvider';
import LanguageToggle from '@/components/LanguageToggle';
import { useLanguage } from '@/context/LanguageContext';

const DEFAULT_LOGO_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='60' fill='%234A0810'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='38' font-weight='800' fill='%23FDE68A'%3ESS%3C/text%3E%3C/svg%3E";

function extractDriveId(url: string): string | null {
  const apiImageMatch = url.match(/\/api\/images\/([a-zA-Z0-9_-]+)/);
  if (apiImageMatch?.[1]) return apiImageMatch[1];

  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return lh3Match[1];

  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return fileMatch[1];

  const queryMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (
    (url.includes('drive.google.com') || url.includes('docs.google.com')) &&
    queryMatch?.[1]
  ) {
    return queryMatch[1];
  }

  return null;
}

function normalizeLogoUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return DEFAULT_LOGO_URL;
  const trimmed = url.trim();
  if (!trimmed || trimmed === '/logo.jpeg') return DEFAULT_LOGO_URL;

  if (trimmed.startsWith('/api/images/')) {
    return trimmed;
  }

  const driveId = extractDriveId(trimmed);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  return DEFAULT_LOGO_URL;
}

export default function Navbar(): React.ReactElement {
  const { getWaLink, instagram } = useStoreContact();
  const { t, lang } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLDivElement>(null);

  const [storeName, setStoreName] = useState('Surya Snack');
  const [storeLabel, setStoreLabel] = useState('Khas Banyuwangi');
  const [storeLogo, setStoreLogo] = useState(DEFAULT_LOGO_URL);
  const [rawLogoSource, setRawLogoSource] = useState('');

  const igHandle = instagram
    ? instagram.replace('@', '')
    : 'suryasnack.banyuwangi';

  const isActive = (path: string) => {
    if (path === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(path);
  };

  useEffect(() => {
    let isMounted = true;

    const applyStoreData = (data: Record<string, any> | null | undefined) => {
      if (!data || !isMounted) return;
      if (data.store_name) setStoreName(data.store_name);
      if (data.store_label) setStoreLabel(data.store_label);
      const rawLogo =
        data.store_logo_url || data.logo_url || data.brand_logo_url || '';
      setRawLogoSource(rawLogo);
      setStoreLogo(normalizeLogoUrl(rawLogo));
    };

    async function fetchStoreInfo() {
      try {
        const { data, error } = await supabase
          .from('store_settings')
          .select('*')
          .eq('id', 'main')
          .maybeSingle();

        if (!error && data) {
          applyStoreData(data);
        }
      } catch (err) {
        console.error('Gagal memuat informasi toko:', err);
      }
    }

    fetchStoreInfo();

    const channel = supabase
      .channel('navbar-store-settings')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'store_settings',
          filter: 'id=eq.main',
        },
        (payload) => {
          applyStoreData(payload.new as Record<string, any>);
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobileMenuOpen]);

  const menuItems = [
    { href: '/', label: t('navHome') || 'Beranda' },
    { href: '/katalog', label: t('navProducts') || 'Produk' },
    { href: '/tentang', label: t('navAbout') || 'Tentang' },
    { href: '/kontak', label: t('navContact') || 'Kontak' },
  ];

  const handleLogoError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const driveId = extractDriveId(rawLogoSource || img.src);
    const thumbUrl = driveId
      ? `https://drive.google.com/thumbnail?id=${driveId}&sz=w512`
      : '';

    if (thumbUrl && !img.dataset.triedThumb) {
      img.dataset.triedThumb = 'true';
      img.src = thumbUrl;
      return;
    }

    if (img.src !== DEFAULT_LOGO_URL) {
      img.src = DEFAULT_LOGO_URL;
    }
  };

  return (
    <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 px-4 sm:px-6 pointer-events-none font-['Inter',sans-serif]">
      <div
        ref={navContainerRef}
        className="max-w-280 mx-auto relative pointer-events-auto"
      >
        <div
          className={`flex items-center justify-between gap-2 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 transition-all duration-300 border ${
            isScrolled || isMobileMenuOpen
              ? 'bg-white/95 backdrop-blur-md border-[#4A0810]/25 shadow-[0_12px_32px_-8px_rgba(74,8,16,0.18)]'
              : 'bg-white/92 backdrop-blur-md border-[#4A0810]/20 shadow-[0_10px_28px_-8px_rgba(74,8,16,0.12)]'
          }`}
        >
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="group flex items-center gap-2.5 sm:gap-3 min-w-0"
          >
            <img
              src={storeLogo}
              alt={`${storeName} Logo`}
              referrerPolicy="no-referrer"
              onError={handleLogoError}
              className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 object-cover rounded-full border border-[#4A0810]/25 shadow-2xs transition-transform duration-300 group-hover:scale-105 bg-white"
            />

            <div className="flex flex-col leading-none min-w-0">
              <span className="font-['Plus_Jakarta_Sans',sans-serif] text-sm sm:text-lg font-extrabold tracking-tight text-[#4A0810] truncate">
                {storeName}
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase mt-1 text-[#4A0810]/70 truncate">
                {storeLabel}
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-4">
            <nav className="flex items-center gap-1.5">
              {menuItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center justify-center min-h-10 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 ${
                      active
                        ? 'bg-[#4A0810] text-white shadow-2xs'
                        : 'text-[#4A0810] hover:bg-stone-100 hover:text-[#32040A]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="pl-2">
              <LanguageToggle />
            </div>
          </div>

          <div className="md:hidden flex items-center gap-1.5 shrink-0">
            <div className="scale-90 origin-right">
              <LanguageToggle />
            </div>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? 'Tutup Menu' : 'Buka Menu'}
              aria-expanded={isMobileMenuOpen}
              className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                isMobileMenuOpen
                  ? 'bg-[#4A0810] text-white shadow-2xs'
                  : 'bg-stone-100 text-[#4A0810] border border-[#4A0810]/20 hover:border-[#4A0810]'
              }`}
            >
              <div className="w-4 h-3 relative flex flex-col justify-between">
                <span
                  className={`block h-0.5 w-full rounded-full transition-all duration-300 ${
                    isMobileMenuOpen
                      ? 'bg-white translate-y-1.25 rotate-45'
                      : 'bg-[#4A0810]'
                  }`}
                />
                <span
                  className={`block h-0.5 w-full rounded-full transition-all duration-300 ${
                    isMobileMenuOpen
                      ? 'bg-white -translate-y-1.25 -rotate-45'
                      : 'bg-[#4A0810]'
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        <div
          className={`md:hidden mt-2 origin-top transition-all duration-200 ease-out ${
            isMobileMenuOpen
              ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
          }`}
        >
          <div className="bg-white/98 backdrop-blur-md rounded-2xl border border-[#4A0810]/25 shadow-[0_18px_40px_-10px_rgba(74,8,16,0.22)] p-3 space-y-2.5">
            <nav className="grid grid-cols-1 gap-1.5">
              {menuItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between min-h-11 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      active
                        ? 'bg-[#4A0810] text-white shadow-2xs'
                        : 'text-[#4A0810] hover:bg-stone-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className={`w-3 h-3 ${
                        active ? 'text-white' : 'text-[#4A0810]/45'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="pt-1 grid grid-cols-2 gap-2">
              <a
                href={getWaLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold min-h-10.5 py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs transition"
              >
                <FontAwesomeIcon icon={faWhatsapp} className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'WhatsApp' : 'WhatsApp'}</span>
              </a>
              <a
                href={`https://www.instagram.com/${igHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white hover:bg-[#4A0810] text-[#4A0810] hover:text-white border border-[#4A0810]/25 text-xs font-semibold min-h-10.5 py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <FontAwesomeIcon icon={faInstagram} className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
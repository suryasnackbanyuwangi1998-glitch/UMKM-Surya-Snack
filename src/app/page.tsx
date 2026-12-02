// src/app/page.tsx
"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import {
  faArrowRight,
  faQuoteLeft,
  faBagShopping,
} from "@fortawesome/free-solid-svg-icons";
import ProductCard from "@/components/ProductCard";
import PromoPopupModal from "@/components/PromoPopupModal";
import HomeFeaturesSection from "@/components/HomeFeaturesSection";
import { getFeaturedProducts } from "@/lib/products";
import { supabase } from "@/lib/supabase";
import { useStoreContact } from "@/context/ContactProvider";
import { useLanguage } from "@/context/LanguageContext";
import type { Product } from "@/types";

type StoreSettingsRecord = Record<string, any>;
type CategoryFilter = "semua" | "makanan" | "minuman";

const DEFAULT_HERO_IMAGE =
  "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1000";

const DEFAULT_HERITAGE_IMAGE =
  "https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=600";

const DEFAULTS = {
  id: {
    storeLabel: "Oleh-Oleh Khas Banyuwangi • Est. 1998",
    heroTitle: "Cita Rasa Legendaris Khas Banyuwangi",
    heroDesc:
      "Mengangkat kelezatan resep pusaka leluhur tanah Blambangan, disajikan khusus dalam balutan kualitas artisan yang renyah dan penuh kenangan.",
    quoteText:
      "Resep boleh diwariskan, namun ketulusan rasa adalah rahasia yang tidak pernah berubah sejak 1998.",
    quoteAuthor: "— SURYA SNACK",
    heritageTitle: "Menjaga Tradisi, Memahat Cita Rasa",
    heritageSubtitle: "✦ Sejarah & Dedikasi ✦",
    heritageDesc:
      "Berawal dari dapur rumahan di Banyuwangi, Surya Snack tumbuh dengan memegang teguh prinsip keaslian resep leluhur.",
  },
  en: {
    storeLabel: "Authentic Banyuwangi Delicacies • Est. 1998",
    heroTitle: "Timeless Taste of Banyuwangi",
    heroDesc:
      "Bringing heritage recipes from Blambangan to life with artisan quality that is crispy and full of nostalgia.",
    quoteText:
      "Recipes may be passed down, yet sincerity of taste is the secret that has never changed since 1998.",
    quoteAuthor: "— SURYA SNACK",
    heritageTitle: "Honoring Tradition, Crafting Flavor",
    heritageSubtitle: "✦ Heritage & Dedication ✦",
    heritageDesc:
      "Starting from a home kitchen in Banyuwangi, Surya Snack grew by holding firmly to the authenticity of ancestral recipes.",
  },
};

function normalizeImageUrl(
  url?: string | null,
  fallback: string = DEFAULT_HERITAGE_IMAGE
): string {
  if (!url || typeof url !== "string") {
    return fallback;
  }
  const trimmed = url.trim();
  if (!trimmed) {
    return fallback;
  }

  const driveFileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch && driveFileMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${driveFileMatch[1]}`;
  }

  const driveOpenMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (trimmed.includes("drive.google.com") && driveOpenMatch && driveOpenMatch[1]) {
    return `https://drive.google.com/uc?export=view&id=${driveOpenMatch[1]}`;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  return fallback;
}

function normalizeProductCategory(rawCategory: unknown): "makanan" | "minuman" {
  const value = String(rawCategory || "")
    .trim()
    .toLowerCase();
  if (value === "minuman" || value === "beverage" || value === "beverages") {
    return "minuman";
  }
  return "makanan";
}

interface TypewriterTextProps {
  text: string;
  active?: boolean;
  speedMs?: number;
  startDelayMs?: number;
  showCursor?: boolean;
  className?: string;
  onComplete?: () => void;
}

function TypewriterText({
  text,
  active = true,
  speedMs = 45,
  startDelayMs = 0,
  showCursor = false,
  className = "",
  onComplete,
}: TypewriterTextProps) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    completedRef.current = false;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!active) {
      setDisplayed("");
      setDone(false);
      return;
    }

    if (prefersReducedMotion || !text) {
      setDisplayed(text);
      setDone(true);
      completedRef.current = true;
      onComplete?.();
      return;
    }

    setDisplayed("");
    setDone(false);

    let index = 0;
    let intervalId: number | null = null;

    const delayId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        index += 1;
        setDisplayed(text.slice(0, index));

        if (index >= text.length) {
          if (intervalId !== null) {
            window.clearInterval(intervalId);
          }
          setDone(true);
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete?.();
          }
        }
      }, speedMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(delayId);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, [text, active, speedMs, startDelayMs, onComplete]);

  return (
    <span className={className}>
      {displayed}
      {showCursor && active && !done && (
        <span
          aria-hidden="true"
          className="inline-block w-0.5 h-[0.9em] ml-0.5 align-middle bg-[#4A0810] animate-pulse motion-reduce:animate-none"
        />
      )}
    </span>
  );
}

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -16px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const { getWaLink } = useStoreContact();
  const { lang, t } = useLanguage();
  const [imageSettled, setImageSettled] = useState(false);
  const [showCtaButtons, setShowCtaButtons] = useState(false);
  const [labelDone, setLabelDone] = useState(false);
  const [titleDone, setTitleDone] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("semua");
  const [storeSettings, setStoreSettings] = useState<StoreSettingsRecord | null>(
    null
  );
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  const [storeLabel, setStoreLabel] = useState<string>(DEFAULTS.id.storeLabel);
  const [heroData, setHeroData] = useState({
    title: DEFAULTS.id.heroTitle,
    desc: DEFAULTS.id.heroDesc,
    bgUrl: DEFAULT_HERO_IMAGE,
  });
  const [quoteData, setQuoteData] = useState({
    text: DEFAULTS.id.quoteText,
    author: DEFAULTS.id.quoteAuthor,
  });
  const [heritage, setHeritage] = useState({
    title: DEFAULTS.id.heritageTitle,
    subtitle: DEFAULTS.id.heritageSubtitle,
    desc: DEFAULTS.id.heritageDesc,
    image_url: DEFAULT_HERITAGE_IMAGE,
  });

  useEffect(() => {
    setLabelDone(false);
    setTitleDone(false);
  }, [lang, storeLabel, heroData.title, heroData.desc]);

  const handleLabelComplete = useCallback(() => {
    setLabelDone(true);
  }, []);

  const handleTitleComplete = useCallback(() => {
    setTitleDone(true);
  }, []);

  useEffect(() => {
    if (isLoadingSettings) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setImageSettled(true);
      setShowCtaButtons(true);
      return;
    }

    setImageSettled(false);
    const raf = window.requestAnimationFrame(() => {
      setImageSettled(true);
    });

    const ctaTimer = window.setTimeout(() => {
      setShowCtaButtons(true);
    }, 360);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(ctaTimer);
    };
  }, [heroData.bgUrl, isLoadingSettings]);

  const syncContentByLanguage = useCallback(
    (currentLang: "id" | "en", dbData: StoreSettingsRecord | null) => {
      const rawHeroImg =
        dbData &&
        (dbData.hero_image_url ||
          dbData.hero_bg_url ||
          dbData.banner_image_url ||
          dbData.image_url);
      const resolvedHeroBgUrl = normalizeImageUrl(rawHeroImg, DEFAULT_HERO_IMAGE);

      const rawHeritageImg =
        dbData && (dbData.heritage_image_url || dbData.about_image_url);
      const resolvedHeritageUrl = normalizeImageUrl(
        rawHeritageImg,
        DEFAULT_HERITAGE_IMAGE
      );

      if (currentLang === "en") {
        const en = DEFAULTS.en;
        setStoreLabel(
          (dbData && (dbData.store_label_en || dbData.store_label)) || en.storeLabel
        );
        setHeroData({
          title:
            (dbData && (dbData.hero_title_en || dbData.hero_title)) || en.heroTitle,
          desc: (dbData && (dbData.hero_desc_en || dbData.hero_desc)) || en.heroDesc,
          bgUrl: resolvedHeroBgUrl,
        });
        setQuoteData({
          text:
            (dbData && (dbData.quote_text_en || dbData.quote_text)) || en.quoteText,
          author:
            (dbData && (dbData.quote_author_en || dbData.quote_author)) ||
            en.quoteAuthor,
        });
        setHeritage({
          title:
            (dbData && (dbData.heritage_title_en || dbData.heritage_title)) ||
            en.heritageTitle,
          subtitle:
            (dbData && (dbData.heritage_subtitle_en || dbData.heritage_subtitle)) ||
            en.heritageSubtitle,
          desc:
            (dbData && (dbData.heritage_desc_en || dbData.heritage_desc)) ||
            en.heritageDesc,
          image_url: resolvedHeritageUrl,
        });
        return;
      }

      const id = DEFAULTS.id;
      setStoreLabel((dbData && dbData.store_label) || id.storeLabel);
      setHeroData({
        title: (dbData && dbData.hero_title) || id.heroTitle,
        desc: (dbData && dbData.hero_desc) || id.heroDesc,
        bgUrl: resolvedHeroBgUrl,
      });
      setQuoteData({
        text: (dbData && dbData.quote_text) || id.quoteText,
        author: (dbData && dbData.quote_author) || id.quoteAuthor,
      });
      setHeritage({
        title: (dbData && dbData.heritage_title) || id.heritageTitle,
        subtitle: (dbData && dbData.heritage_subtitle) || id.heritageSubtitle,
        desc: (dbData && dbData.heritage_desc) || id.heritageDesc,
        image_url: resolvedHeritageUrl,
      });
    },
    []
  );

  useEffect(() => {
    syncContentByLanguage(lang, storeSettings);
  }, [lang, storeSettings, syncContentByLanguage]);

  useEffect(() => {
    let isMounted = true;

    async function loadStoreSettings() {
      try {
        const { data, error } = await supabase
          .from("store_settings")
          .select("*")
          .eq("id", "main")
          .maybeSingle();

        if (!isMounted) return;

        if (!error && data) {
          setStoreSettings(data as StoreSettingsRecord);
        }
      } catch (err) {
        console.error("Gagal memuat pengaturan toko di beranda:", err);
      } finally {
        if (isMounted) {
          setIsLoadingSettings(false);
        }
      }
    }

    loadStoreSettings();

    const channel = supabase
      .channel("store-settings-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "store_settings",
          filter: "id=eq.main",
        },
        (payload) => {
          if (payload.new && isMounted) {
            setStoreSettings(payload.new as StoreSettingsRecord);
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const prod = await getFeaturedProducts(12);
        if (prod) {
          setProducts(prod as Product[]);
        }
      } catch (err) {
        console.error("Gagal memuat produk beranda:", err);
      }
    }
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "semua") return products;
    return products.filter(
      (item: any) => normalizeProductCategory(item?.category) === activeCategory
    );
  }, [products, activeCategory]);

  const categoryTabs: Array<{ id: CategoryFilter; label: string }> = [
    { id: "semua", label: lang === "en" ? "All" : "Semua" },
    { id: "makanan", label: lang === "en" ? "Food" : "Makanan" },
    { id: "minuman", label: lang === "en" ? "Beverages" : "Minuman" },
  ];

  const hasHeritageSplit =
    heritage.title.includes(",") ||
    heritage.title.includes("–") ||
    heritage.title.includes("Tradisi") ||
    heritage.title.includes("Tradition");
  const heritageParts = heritage.title.split(/[,–]/);

  const ctaButtonsElement = (
    <div
      className={`flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1 transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        showCtaButtons
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      <Link
        href="/katalog"
        className="group inline-flex items-center justify-center gap-2.5 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-[#4A0810] hover:bg-[#32040A] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-200 shadow-xs hover:shadow-sm cursor-pointer"
      >
        <span>
          {t("exploreCatalog") ||
            (lang === "en" ? "Explore Catalog" : "Jelajahi Katalog")}
        </span>
        <FontAwesomeIcon
          icon={faArrowRight}
          className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
        />
      </Link>

      <a
        href={getWaLink()}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center justify-center gap-2.5 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-200 shadow-xs hover:shadow-sm cursor-pointer"
      >
        <FontAwesomeIcon
          icon={faWhatsapp}
          className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
        />
        <span>
          {lang === "en" ? "Ask via WhatsApp" : "Tanya via WhatsApp"}
        </span>
      </a>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#4A0810] font-['Inter',sans-serif] selection:bg-[#4A0810] selection:text-white antialiased overflow-x-hidden">
      {/* ================= 1. HERO SECTION ================= */}
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-280 mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-center">
            <div className="order-1 lg:order-0 lg:col-span-6 space-y-4 sm:space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#4A0810]/25 shadow-2xs max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#4A0810] shrink-0" />
                <span className="text-xs font-semibold text-[#4A0810] wrap-break-word">
                  <TypewriterText
                    text={storeLabel}
                    active={true}
                    speedMs={45}
                    showCursor={!labelDone}
                    onComplete={handleLabelComplete}
                  />
                </span>
              </div>

              <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-[26px] sm:text-[34px] lg:text-[36px] font-extrabold text-[#4A0810] leading-[1.2] tracking-tight wrap-break-word">
                <TypewriterText
                  text={heroData.title}
                  active={labelDone}
                  speedMs={55}
                  startDelayMs={120}
                  showCursor={labelDone && !titleDone}
                  onComplete={handleTitleComplete}
                />
              </h1>

              <p className="text-[14px] sm:text-[15px] text-[#4A0810]/85 leading-[1.6] max-w-xl wrap-break-word">
                <TypewriterText
                  text={heroData.desc}
                  active={titleDone}
                  speedMs={28}
                  startDelayMs={140}
                  showCursor={titleDone}
                />
              </p>

              <div className="hidden lg:block">{ctaButtonsElement}</div>
            </div>

            <div className="order-2 lg:order-0 lg:col-span-6 min-w-0">
              <div className="group relative aspect-4/3 w-full rounded-2xl overflow-hidden bg-stone-100 border border-[#4A0810]/20 shadow-sm transition-shadow duration-300 hover:shadow-md">
                {isLoadingSettings ? (
                  <div className="w-full h-full animate-pulse bg-stone-200" />
                ) : (
                  <Image
                    src={heroData.bgUrl || DEFAULT_HERO_IMAGE}
                    alt="Produk Unggulan Surya Snack Banyuwangi"
                    fill
                    priority
                    loading="eager"
                    unoptimized
                    onError={() => {
                      if (heroData.bgUrl !== DEFAULT_HERO_IMAGE) {
                        setHeroData((prev) => ({
                          ...prev,
                          bgUrl: DEFAULT_HERO_IMAGE,
                        }));
                      }
                    }}
                    className={`object-cover transition-transform duration-500 ease-out motion-reduce:transition-none motion-reduce:scale-100 ${
                      imageSettled ? "scale-100" : "scale-105"
                    } group-hover:scale-[1.02]`}
                  />
                )}
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto max-w-[calc(100%-24px)] bg-white/95 backdrop-blur-xs border border-[#4A0810]/25 rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 shadow-2xs transition-transform duration-300 group-hover:-translate-y-0.5">
                  <FontAwesomeIcon
                    icon={faBagShopping}
                    className="w-3.5 h-3.5 text-[#4A0810] shrink-0"
                  />
                  <span className="text-xs font-semibold text-[#4A0810] truncate">
                    {lang === "en"
                      ? "Authentic Banyuwangi Snacks & Beverages"
                      : "Camilan & Minuman Khas Banyuwangi"}
                  </span>
                </div>
              </div>
            </div>

            <div className="order-3 lg:hidden min-w-0">{ctaButtonsElement}</div>
          </div>
        </div>
      </section>

      {/* ================= 2. KATALOG PRODUK UNGGULAN ================= */}
      <section
        style={{
          backgroundColor: "#FFFFFF",
          backgroundImage:
            "linear-gradient(to right, rgba(74, 8, 16, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(74, 8, 16, 0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
        className="border-b border-stone-200"
      >
        <RevealOnScroll className="max-w-280 mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200/90 pb-6">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A0810]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4A0810]" />
                {lang === "en" ? "Featured Showcase" : "Etalase Pilihan"}
              </span>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[24px] font-bold text-[#4A0810] leading-[1.3]">
                {lang === "en"
                  ? "Featured Products"
                  : "Produk Unggulan Surya Snack"}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#4A0810]/80 leading-[1.6]">
                {lang === "en"
                  ? "Swipe sideways to browse our signature snacks and beverages."
                  : "Geser ke samping untuk melihat pilihan makanan dan minuman khas Surya Snack."}
              </p>
            </div>

            <Link
              href="/katalog"
              className="group inline-flex items-center justify-center gap-2 min-h-10.5 px-4 py-2 rounded-[10px] bg-[#4A0810] hover:bg-[#32040A] text-white text-xs sm:text-sm font-semibold transition-all duration-200 shrink-0 w-full sm:w-fit"
            >
              <span>
                {lang === "en" ? "View All Products" : "Lihat Semua Produk"}
              </span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`min-h-10.5 px-4 py-2 rounded-[10px] text-sm font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                    isActive
                      ? "bg-[#4A0810] text-white shadow-2xs"
                      : "bg-white text-[#4A0810] border border-[#4A0810]/25 hover:border-[#4A0810] hover:bg-stone-50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 px-6 text-[#4A0810]/80 text-[15px] bg-white rounded-2xl border border-[#4A0810]/20">
              {lang === "en"
                ? "No products available in this category yet."
                : "Belum ada produk pada kategori ini."}
            </div>
          ) : (
            <div className="flex overflow-x-auto gap-5 pb-4 pt-1 snap-x snap-mandatory scroll-smooth">
              {filteredProducts.map((product: any, idx: number) => (
                <div
                  key={product.id}
                  style={{ transitionDelay: `${Math.min(idx * 60, 240)}ms` }}
                  className="w-66.25 sm:w-80 lg:w-89 snap-start shrink-0 transition-transform duration-300 ease-out hover:-translate-y-1"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </RevealOnScroll>
      </section>

      {/* ================= 3. PROFIL USAHA & KUTIPAN ================= */}
      <RevealOnScroll
        delayMs={80}
        className="max-w-280 mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-12 sm:pb-16 bg-white"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#4A0810]/25 bg-white shadow-xs">
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-[#4A0810] text-white">
            <div className="space-y-3">
              <span className="text-xs font-semibold text-white/85 block">
                {heritage.subtitle}
              </span>
              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[24px] font-bold text-white leading-[1.3]">
                {hasHeritageSplit && heritageParts.length > 1 ? (
                  <>
                    {heritageParts[0]},{" "}
                    <span className="block text-white/95 mt-1">
                      {heritageParts[1].trim()}
                    </span>
                  </>
                ) : (
                  heritage.title
                )}
              </h2>
              <p className="text-white/90 text-[14px] sm:text-[15px] leading-[1.6]">
                {heritage.desc}
              </p>
            </div>

            <div className="pt-1">
              <Link
                href="/tentang"
                className="group inline-flex items-center gap-2 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-white hover:bg-stone-100 text-[#4A0810] text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
              >
                <span>{lang === "en" ? "About Us" : "Tentang Kami"}</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-64 sm:min-h-80 bg-stone-100 overflow-hidden group">
            {isLoadingSettings ? (
              <div className="w-full h-full animate-pulse bg-stone-200" />
            ) : (
              <Image
                src={heritage.image_url || DEFAULT_HERITAGE_IMAGE}
                alt="Proses Pembuatan Tradisional Surya Snack"
                fill
                priority
                loading="eager"
                unoptimized
                onError={() => {
                  if (heritage.image_url !== DEFAULT_HERITAGE_IMAGE) {
                    setHeritage((prev) => ({
                      ...prev,
                      image_url: DEFAULT_HERITAGE_IMAGE,
                    }));
                  }
                }}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            )}
          </div>

          <div className="lg:col-span-3 p-6 sm:p-8 bg-white text-[#4A0810] flex flex-col justify-center space-y-4 border-t lg:border-t-0 lg:border-l border-[#4A0810]/20">
            <div className="w-10 h-10 rounded-full bg-white border border-[#4A0810]/25 flex items-center justify-center text-[#4A0810]">
              <FontAwesomeIcon icon={faQuoteLeft} className="w-4 h-4" />
            </div>
            <blockquote className="font-['Plus_Jakarta_Sans',sans-serif] text-base sm:text-lg font-bold leading-snug text-[#4A0810]">
              “{quoteData.text}”
            </blockquote>
            <div className="w-10 h-px bg-[#4A0810]/25" />
            <p className="text-xs font-semibold text-[#4A0810]/80">
              {quoteData.author}
            </p>
          </div>
        </div>
      </RevealOnScroll>

      {/* ================= 4. KEUNGGULAN SURYA SNACK ================= */}
      <RevealOnScroll delayMs={100}>
        <HomeFeaturesSection />
      </RevealOnScroll>

      {/* ================= 5. BANNER CTA WHATSAPP ================= */}
      <RevealOnScroll
        delayMs={120}
        className="max-w-280 mx-auto px-4 sm:px-6 pb-16 pt-4 bg-white"
      >
        <div className="bg-white border border-[#4A0810]/25 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xs transition-shadow duration-300 hover:shadow-sm">
          <div className="space-y-1.5 text-center lg:text-left max-w-xl">
            <span className="text-xs font-semibold text-[#4A0810]">
              Surya Snack Banyuwangi
            </span>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[24px] font-bold text-[#4A0810] leading-[1.3]">
              {t("readyTitle") || "Siap Memesan Oleh-Oleh Khas Banyuwangi?"}
            </h2>
            <p className="text-[14px] sm:text-[15px] text-[#4A0810]/80 leading-[1.6]">
              {lang === "en"
                ? "Browse our product catalog or chat directly with our admin on WhatsApp."
                : "Lihat katalog produk kami atau hubungi admin langsung lewat WhatsApp untuk info dan pemesanan."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto shrink-0">
            <Link
              href="/katalog"
              className="group inline-flex items-center justify-center gap-2 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-[#4A0810] hover:bg-[#32040A] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
            >
              <span>{t("exploreCatalog") || "Jelajahi Katalog"}</span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>

            <a
              href={getWaLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 min-h-10.5 px-5 py-2.5 rounded-[10px] bg-[#15803D] hover:bg-[#166534] active:scale-[0.99] text-white text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer"
            >
              <FontAwesomeIcon
                icon={faWhatsapp}
                className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110"
              />
              <span>{t("waAdmin") || "Tanya via WhatsApp"}</span>
            </a>
          </div>
        </div>
      </RevealOnScroll>

      {/* ================= 6. PROMO POPUP MODAL ================= */}
      <PromoPopupModal />
    </div>
  );
}
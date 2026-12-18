"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAdminAuth } from "@/hooks/useAdminAuth";

interface ExtraContact {
  id: string;
  label: string;
  fieldLabel: string;
  value: string;
  logoKey?: string;
}

interface FaqItem {
  id?: string;
  question: string;
  question_en: string;
  answer: string;
  answer_en: string;
}

interface ContactForm {
  whatsapp1: string;
  whatsapp2: string;
  instagram: string;
  tiktok: string;
  jam_operasional_senin_sabtu: string;
  jam_operasional_minggu: string;
  alamat: string;
  maps_url: string;
}

interface StatusMessage {
  type: "" | "success" | "error";
  text: string;
}

interface TranslationPair {
  trackId: string;
  trackEn: string;
  text: string;
}

interface ApplyTranslationOptions {
  forceAll?: boolean;
}

const LIVE_DEBOUNCE_MS = 650;
const ADDRESS_AUTOSAVE_DEBOUNCE_MS = 700;
const TRANSLATE_TIMEOUT_MS = 6000;
const faqTranslateCache = new Map();

const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Apakah bisa pesan untuk dikirim ke luar kota?",
    question_en: "Can I order for delivery outside the city?",
    answer:
      "Tentu! Kami melayani pengiriman ke seluruh Indonesia via ekspedisi JNE, J&T, SiCepat, dan Pos Indonesia. Kemasan kami sudah food-grade dan dirancang khusus agar camilan tetap utuh sampai tujuan.",
    answer_en:
      "Of course! We ship nationwide across Indonesia via JNE, J&T, SiCepat, and Pos Indonesia. Our packaging is food-grade and specially designed so snacks arrive intact.",
  },
  {
    question: "Berapa lama waktu produksi pesanan?",
    question_en: "How long does order production take?",
    answer:
      "Pesanan diproses dalam 1x24 jam pada hari kerja. Produk dibuat fresh dari dapur produksi kami di hari yang sama sebelum dikemas dan dikirim.",
    answer_en:
      "Orders are processed within 1x24 hours on business days. Products are made fresh in our production kitchen on the same day before packing and shipping.",
  },
  {
    question: "Apakah ada minimum order untuk pengiriman?",
    question_en: "Is there a minimum order for delivery?",
    answer:
      "Tidak ada minimum order khusus untuk pembelian retail. Untuk pembelian grosir atau reseller, silakan chat admin untuk penawaran harga khusus.",
    answer_en:
      "There is no minimum order for retail purchases. For wholesale or reseller orders, please chat with our admin for special pricing.",
  },
  {
    question: "Bisakah saya mengunjungi toko langsung?",
    question_en: "Can I visit the store in person?",
    answer:
      "Bisa banget! Toko kami buka setiap hari. Silakan datang langsung ke alamat pusat kami. Tersedia area parkir yang luas.",
    answer_en:
      "Definitely! Our store is open every day. Feel free to visit our main address directly. Spacious parking is available.",
  },
  {
    question: "Metode pembayaran apa saja yang tersedia?",
    question_en: "What payment methods are available?",
    answer:
      "Kami menerima transfer bank (BCA, Mandiri, BRI, BNI), QRIS, serta COD untuk area Banyuwangi.",
    answer_en:
      "We accept bank transfers (BCA, Mandiri, BRI, BNI), QRIS, as well as Cash on Delivery (COD) for the Banyuwangi area.",
  },
];

function createExtraContactId(): string {
  return `kanal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function resolveExtraContactLogo(label: string, value = ""): string {
  const hay = `${label} ${value}`.toLowerCase();

  if (
    hay.includes("whatsapp") ||
    hay.includes("wa") ||
    hay.includes("api.whatsapp.com") ||
    hay.includes("chat.whatsapp.com")
  ) {
    return "whatsapp";
  }
  if (hay.includes("instagram") || hay.includes("ig") || hay.includes("instagr.am")) {
    return "instagram";
  }
  if (hay.includes("tiktok") || hay.includes("vt.tiktok.com")) {
    return "tiktok";
  }
  if (hay.includes("shopee") || hay.includes("shp.ee")) {
    return "shopee";
  }
  if (hay.includes("tokopedia") || hay.includes("tokped")) {
    return "tokopedia";
  }
  if (hay.includes("telegram") || hay.includes("t.me")) {
    return "telegram";
  }
  if (hay.includes("youtube") || hay.includes("youtu.be")) {
    return "youtube";
  }
  if (hay.includes("facebook") || hay.includes("fb.com") || hay.includes("fb.me")) {
    return "facebook";
  }
  if (hay.includes("email") || hay.includes("mail") || hay.includes("gmail") || hay.includes("@") && hay.includes(".")) {
    return "email";
  }
  if (hay.includes("maps") || hay.includes("lokasi") || hay.includes("alamat")) {
    return "maps";
  }

  return "link";
}

function normalizeExtraContacts(raw: unknown): ExtraContact[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object")
    )
    .map((item, idx) => {
      const label = typeof item.label === "string" ? item.label : "";
      const value = typeof item.value === "string" ? item.value : "";
      const savedLogoKey =
        typeof item.logoKey === "string" && item.logoKey ? item.logoKey : "";

      return {
        id:
          typeof item.id === "string" && item.id
            ? item.id
            : `kanal_${Date.now()}_${idx}`,
        label,
        fieldLabel:
          typeof item.fieldLabel === "string"
            ? item.fieldLabel
            : "Username / Link / Info",
        value,
        logoKey: savedLogoKey || resolveExtraContactLogo(label, value),
      };
    });
}

function normalizeMapsInput(rawValue: string): string {
  const trimmed = (rawValue || "").trim();
  if (!trimmed) return "";

  const iframeSrcMatch = trimmed.match(
    /<iframe[^>]*\ssrc=["']([^"']+)["'][^>]*>/i
  );
  if (iframeSrcMatch?.[1]) {
    return iframeSrcMatch[1].trim();
  }

  return trimmed;
}

function extractTranslatedMap(result: unknown): Record<string, string> | null {
  if (!result || typeof result !== "object") return null;
  const resObj = result as {
    translated?: unknown;
    translations?: unknown;
    data?: { translated?: unknown } & Record<string, unknown>;
  };

  const rawMap =
    resObj.translated ??
    resObj.data?.translated ??
    resObj.translations ??
    resObj.data ??
    null;

  if (!rawMap || typeof rawMap !== "object") return null;

  const cleaned: Record<string, string> = {};
  Object.entries(rawMap as Record<string, unknown>).forEach(([key, val]) => {
    if (typeof val === "string") {
      cleaned[key] = val.trim();
    }
  });

  return Object.keys(cleaned).length > 0 ? cleaned : null;
}

function IconContactBook({ className = "w-6 h-6" }: { className?: string }) {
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
      <circle cx="12" cy="8.5" r="3.4" fill="currentColor" fillOpacity="0.14" />
      <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}

function IconSaveFloppy({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M5 4h11.5L20 7.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5.5A1.5 1.5 0 0 1 5.5 4"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M8 4v5h7V4" />
      <rect x="8" y="13.5" width="8" height="7" rx="1" />
    </svg>
  );
}

function IconTrashSoft({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M6.5 7.5h11l-.8 12a2 2 0 0 1-2 1.85H9.3a2 2 0 0 1-2-1.85l-.8-12Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M4.5 7.5h15" />
      <path d="M9.5 7.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2.5" />
    </svg>
  );
}

function IconSpinnerRing({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={`${className} animate-spin`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

function IconTranslate({ className = "w-4 h-4" }: { className?: string }) {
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
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  );
}

function IconCheckCircleSoft({
  className = "w-5 h-5",
}: {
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
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.14" />
      <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
    </svg>
  );
}

function IconAlertCircleSoft({
  className = "w-5 h-5",
}: {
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
      <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.14" />
      <path d="M12 7.5v5.5" />
      <circle cx="12" cy="16.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconWhatsAppElegant({
  className = "w-6 h-6",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M20.5 11.6a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.4-4.3a8.5 8.5 0 1 1 15.6-4.6Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M8.7 8.4l1.4 1.8-1 1.1a6.2 6.2 0 0 0 2.6 2.6l1.1-1 1.8 1.4-.7 1.1c-.3.4-.8.5-1.3.4-2.1-.6-3.9-2.4-4.5-4.5-.1-.5 0-1 .4-1.3l1.1-.7Z" />
    </svg>
  );
}

function IconInstagramElegant({
  className = "w-6 h-6",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="4.8"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconTikTokElegant({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 4v11.2a3.8 3.8 0 1 1-3.8-3.8" fill="none" />
      <path d="M14 4c.6 2.2 2.3 3.8 4.5 4.2" />
      <circle cx="10.2" cy="15.2" r="3.8" fill="currentColor" fillOpacity="0.12" />
    </svg>
  );
}

function IconClockElegant({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.13" />
      <path d="M12 7.2v5l3.2 1.8" />
    </svg>
  );
}

function IconPinElegant({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M12 21s-6.5-5.7-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 15.3 12 21 12 21Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="12" cy="9.8" r="2.2" />
    </svg>
  );
}

function IconFaqDialogueFlat({
  className = "w-6 h-6",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v6.5A2.5 2.5 0 0 1 17 15.5h-4.5L8 19.5v-4H7A2.5 2.5 0 0 1 4.5 13V6.5Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M10.3 8.2a2 2 0 0 1 3.7.9c0 1.3-2 1.8-2 3.1" />
      <circle cx="12" cy="13.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconPlusElegant({ className = "w-4 h-4" }: { className?: string }) {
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
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function IconLinkChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function IconShopeeChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M6.5 9h11l-.8 10.5a2 2 0 0 1-2 1.8H9.3a2 2 0 0 1-2-1.8L6.5 9Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M9.2 9a2.8 2.8 0 0 1 5.6 0" />
      <path d="M13.8 12.6c-.4-.5-1-.8-1.8-.8-1 0-1.7.5-1.7 1.2 0 1.6 3.5 1.1 3.5 3 0 .8-.8 1.4-1.9 1.4-.9 0-1.6-.3-2-.9" />
    </svg>
  );
}

function IconTokopediaChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="4.5"
        y="8.5"
        width="15"
        height="12"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M8.5 8.5V6.5a3.5 3.5 0 0 1 7 0v2" />
      <circle cx="9.8" cy="14" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.2" cy="14" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconTelegramChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M21 4.5L3.5 11.4l5.2 2 2 5.4 3-3.1 4.6 3.3L21 4.5Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M8.7 13.4L21 4.5" />
    </svg>
  );
}

function IconYouTubeChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3"
        y="6"
        width="18"
        height="12"
        rx="3.5"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M10.5 9.5l4.5 2.5-4.5 2.5v-5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconFacebookChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="4"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M13.5 20.5v-7h2.4l.4-2.8h-2.8V9c0-.8.3-1.4 1.4-1.4H16V5.1c-.3 0-1.1-.1-2.1-.1-2.1 0-3.4 1.2-3.4 3.5v2.2H8.2v2.8h2.3v7" />
    </svg>
  );
}

function IconMailChannel({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M4.5 7l7.5 6 7.5-6" />
    </svg>
  );
}

function ExtraContactLogo({ logoKey }: { logoKey: string }) {
  switch (logoKey) {
    case "whatsapp":
      return <IconWhatsAppElegant className="w-5 h-5 text-[#15803D] shrink-0" />;
    case "instagram":
      return <IconInstagramElegant className="w-5 h-5 text-[#B45309] shrink-0" />;
    case "tiktok":
      return <IconTikTokElegant className="w-5 h-5 text-[#4A0810] shrink-0" />;
    case "shopee":
      return <IconShopeeChannel className="w-5 h-5 text-[#EA580C] shrink-0" />;
    case "tokopedia":
      return <IconTokopediaChannel className="w-5 h-5 text-[#15803D] shrink-0" />;
    case "telegram":
      return <IconTelegramChannel className="w-5 h-5 text-[#0284C7] shrink-0" />;
    case "youtube":
      return <IconYouTubeChannel className="w-5 h-5 text-[#DC2626] shrink-0" />;
    case "facebook":
      return <IconFacebookChannel className="w-5 h-5 text-[#1D4ED8] shrink-0" />;
    case "email":
      return <IconMailChannel className="w-5 h-5 text-[#4A0810] shrink-0" />;
    case "maps":
      return <IconPinElegant className="w-5 h-5 text-[#B45309] shrink-0" />;
    default:
      return <IconLinkChannel className="w-5 h-5 text-[#B45309] shrink-0" />;
  }
}

export default function AdminKontakPage() {
  const isAuthorized = useAdminAuth();

  const [form, setForm] = useState<ContactForm>({
    whatsapp1: "089509604700",
    whatsapp2: "",
    instagram: "suryasnack.banyuwangi",
    tiktok: "suryasnack_",
    jam_operasional_senin_sabtu: "08.00 – 21.30 WIB",
    jam_operasional_minggu: "08.30 – 21.00 WIB",
    alamat: "Jl. Barong No. 110, Bakungan, Kec. Glagah, Banyuwangi 68431",
    maps_url: "",
  });

  const [extraContacts, setExtraContacts] = useState<ExtraContact[]>([]);
  const [faqItems, setFaqItems] = useState<FaqItem[]>(DEFAULT_FAQ_ITEMS);
  const [loading, setLoading] = useState<boolean>(true);
  const [addressAutoSaveState, setAddressAutoSaveState] = useState<
    "idle" | "saving" | "saved"
  >("idle");
  const [statusMsg, setStatusMsg] = useState<StatusMessage>({
    type: "",
    text: "",
  });

  const [liveFaqEnabled, setLiveFaqEnabled] = useState<boolean>(true);
  const [translatingFaq, setTranslatingFaq] = useState<boolean>(false);

  const lastSavedAddressRef = useRef<string>("");
  const lastSavedMapsUrlRef = useRef<string>("");
  const manualFaqEnRef = useRef(new Set());
  const lastFaqSourceRef = useRef(new Map());
  const faqAbortRef = useRef<AbortController | null>(null);
  const latestFaqRef = useRef<FaqItem[]>(faqItems);
  latestFaqRef.current = faqItems;

  useEffect(() => {
    if (!isAuthorized) return;

    async function fetchKontakAndFaq() {
      try {
        const [{ data: contactRes }, { data: faqRes }] = await Promise.all([
          supabase
            .from("contacts")
            .select("*")
            .eq("id", "informasi_utama")
            .maybeSingle(),
          supabase
            .from("faqs")
            .select("*")
            .order("created_at", { ascending: true }),
        ]);

        if (contactRes) {
          const initialAddress =
            typeof contactRes.alamat === "string"
              ? contactRes.alamat
              : "Jl. Barong No. 110, Bakungan, Kec. Glagah, Banyuwangi 68431";
          const initialMapsUrl =
            typeof contactRes.maps_url === "string"
              ? contactRes.maps_url.trim()
              : "";
          lastSavedAddressRef.current = initialAddress.trim();
          lastSavedMapsUrlRef.current = initialMapsUrl;

          setForm({
            whatsapp1: contactRes.whatsapp1 || "",
            whatsapp2: contactRes.whatsapp2 || "",
            instagram: contactRes.instagram || "",
            tiktok: contactRes.tiktok || "",
            jam_operasional_senin_sabtu:
              contactRes.jam_operasional_senin_sabtu || "08.00 – 21.30 WIB",
            jam_operasional_minggu:
              contactRes.jam_operasional_minggu || "08.30 – 21.00 WIB",
            alamat: initialAddress,
            maps_url: initialMapsUrl,
          });
          setExtraContacts(normalizeExtraContacts(contactRes.extra_contacts));
        }

        if (faqRes && faqRes.length > 0) {
          setFaqItems(
            faqRes.map((item) => ({
              id: item.id,
              question: item.question || "",
              question_en: item.question_en || "",
              answer: item.answer || "",
              answer_en: item.answer_en || "",
            }))
          );
        }
      } catch (err) {
        console.error("Gagal memuat kontak & FAQ:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchKontakAndFaq();
  }, [isAuthorized]);

  useEffect(() => {
    return () => {
      if (faqAbortRef.current) {
        faqAbortRef.current.abort();
      }
    };
  }, []);

  // Auto-save Alamat & Link Google Maps saat mengetik
  useEffect(() => {
    if (!isAuthorized || loading) return;

    const trimmedAddress = (form.alamat || "").trim();
    const normalizedMaps = normalizeMapsInput(form.maps_url);

    if (
      trimmedAddress === lastSavedAddressRef.current &&
      normalizedMaps === lastSavedMapsUrlRef.current
    ) {
      return;
    }

    setAddressAutoSaveState("saving");

    const timer = setTimeout(async () => {
      try {
        const { error } = await supabase.from("contacts").upsert({
          id: "informasi_utama",
          alamat: trimmedAddress,
          maps_url: normalizedMaps,
          updated_at: new Date().toISOString(),
        });

        if (error) {
          setAddressAutoSaveState("idle");
          setStatusMsg({
            type: "error",
            text:
              error.message ||
              "Gagal menyimpan otomatis Alamat & Link Google Maps.",
          });
          return;
        }

        lastSavedAddressRef.current = trimmedAddress;
        lastSavedMapsUrlRef.current = normalizedMaps;
        setAddressAutoSaveState("saved");
      } catch (err: unknown) {
        setAddressAutoSaveState("idle");
        setStatusMsg({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Gagal menyimpan otomatis Alamat & Link Google Maps.",
        });
      }
    }, ADDRESS_AUTOSAVE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [isAuthorized, loading, form.alamat, form.maps_url]);

  const requestFaqTranslations = useCallback(
    async (pairs: TranslationPair[]) => {
      const results = new Map();
      const uncached: TranslationPair[] = [];

      pairs.forEach((item) => {
        const clean = item.text.trim();
        if (!clean) {
          results.set(item.trackEn, "");
          return;
        }
        if (faqTranslateCache.has(clean)) {
          results.set(item.trackEn, faqTranslateCache.get(clean) || "");
        } else {
          uncached.push({ ...item, text: clean });
        }
      });

      if (uncached.length === 0) {
        return results;
      }

      if (faqAbortRef.current) {
        faqAbortRef.current.abort();
      }

      const controller = new AbortController();
      faqAbortRef.current = controller;
      const timeoutId = setTimeout(
        () => controller.abort(),
        TRANSLATE_TIMEOUT_MS
      );

      try {
        const fieldsPayload: Record<string, string> = {};
        uncached.forEach((entry, idx) => {
          fieldsPayload[`f_${idx}`] = entry.text;
        });

        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            sourceLang: "id",
            targetLang: "en",
            fields: fieldsPayload,
          }),
        });

        const result: unknown = await response.json().catch(() => ({}));
        const tr = extractTranslatedMap(result);
        const resError =
          result &&
          typeof result === "object" &&
          "error" in result &&
          typeof (result as { error?: unknown }).error === "string"
            ? (result as { error: string }).error
            : null;
        const resSuccess =
          result &&
          typeof result === "object" &&
          "success" in result &&
          (result as { success?: unknown }).success === false;

        if (!response.ok || resSuccess || !tr) {
          throw new Error(resError || "Gagal menerjemahkan teks FAQ.");
        }

        uncached.forEach((entry, idx) => {
          const translatedText = tr[`f_${idx}`];
          if (typeof translatedText === "string" && translatedText !== "") {
            faqTranslateCache.set(entry.text, translatedText);
            results.set(entry.trackEn, translatedText);
          }
        });

        return results;
      } finally {
        clearTimeout(timeoutId);
        if (faqAbortRef.current === controller) {
          faqAbortRef.current = null;
        }
      }
    },
    []
  );

  const applyFaqTranslatedMap = useCallback(
    (
      baseFaqs: FaqItem[],
      translatedMap: Map<string, string>,
      { forceAll = false }: ApplyTranslationOptions = {}
    ): FaqItem[] => {
      return baseFaqs.map((item, idx) => {
        const nextItem: FaqItem = { ...item };

        const qTrackId = `faq_${idx}_question`;
        const qTrackEn = `faq_${idx}_question_en`;
        if (
          translatedMap.has(qTrackEn) &&
          (forceAll || !manualFaqEnRef.current.has(qTrackEn))
        ) {
          nextItem.question_en = translatedMap.get(qTrackEn) ?? "";
          lastFaqSourceRef.current.set(qTrackId, (item.question || "").trim());
        }

        const aTrackId = `faq_${idx}_answer`;
        const aTrackEn = `faq_${idx}_answer_en`;
        if (
          translatedMap.has(aTrackEn) &&
          (forceAll || !manualFaqEnRef.current.has(aTrackEn))
        ) {
          nextItem.answer_en = translatedMap.get(aTrackEn) ?? "";
          lastFaqSourceRef.current.set(aTrackId, (item.answer || "").trim());
        }

        return nextItem;
      });
    },
    []
  );

  useEffect(() => {
    if (!isAuthorized || !liveFaqEnabled || loading) return;

    const currentFaqs = latestFaqRef.current || [];
    const changedPairs: TranslationPair[] = [];

    currentFaqs.forEach((item, idx) => {
      const qTrackId = `faq_${idx}_question`;
      const qTrackEn = `faq_${idx}_question_en`;
      const cleanQ = (item.question || "").trim();
      const prevQ = lastFaqSourceRef.current.get(qTrackId) ?? "";
      if (cleanQ !== prevQ && !manualFaqEnRef.current.has(qTrackEn)) {
        changedPairs.push({ trackId: qTrackId, trackEn: qTrackEn, text: cleanQ });
      }

      const aTrackId = `faq_${idx}_answer`;
      const aTrackEn = `faq_${idx}_answer_en`;
      const cleanA = (item.answer || "").trim();
      const prevA = lastFaqSourceRef.current.get(aTrackId) ?? "";
      if (cleanA !== prevA && !manualFaqEnRef.current.has(aTrackEn)) {
        changedPairs.push({ trackId: aTrackId, trackEn: aTrackEn, text: cleanA });
      }
    });

    if (changedPairs.length === 0) return;

    const timer = setTimeout(async () => {
      setTranslatingFaq(true);
      try {
        const map = await requestFaqTranslations(changedPairs);
        setFaqItems((prev) =>
          applyFaqTranslatedMap(prev, map, { forceAll: false })
        );
      } catch (err: unknown) {
        const errName =
          err && typeof err === "object" && "name" in err
            ? String((err as { name?: unknown }).name)
            : "";
        if (errName !== "AbortError") {
          setStatusMsg({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Gagal menerjemahkan FAQ otomatis saat mengetik.",
          });
        }
      } finally {
        setTranslatingFaq(false);
      }
    }, LIVE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [
    isAuthorized,
    liveFaqEnabled,
    loading,
    faqItems,
    requestFaqTranslations,
    applyFaqTranslatedMap,
  ]);

  if (!isAuthorized) {
    return null;
  }

  const handleRetranslateAllFaqs = async () => {
    if (translatingFaq) return;
    manualFaqEnRef.current.clear();
    setTranslatingFaq(true);
    setStatusMsg({ type: "", text: "" });

    try {
      const currentFaqs = latestFaqRef.current || [];
      const pairs: TranslationPair[] = [];

      currentFaqs.forEach((item, idx) => {
        pairs.push({
          trackId: `faq_${idx}_question`,
          trackEn: `faq_${idx}_question_en`,
          text: item.question || "",
        });
        pairs.push({
          trackId: `faq_${idx}_answer`,
          trackEn: `faq_${idx}_answer_en`,
          text: item.answer || "",
        });
      });

      const nonEmpty = pairs.filter((p) => p.text.trim() !== "");
      if (nonEmpty.length === 0) {
        setStatusMsg({
          type: "error",
          text: "Tidak ada teks FAQ Bahasa Indonesia yang bisa diterjemahkan.",
        });
        return;
      }

      const map = await requestFaqTranslations(nonEmpty);
      setFaqItems((prev) =>
        applyFaqTranslatedMap(prev, map, { forceAll: true })
      );

      setStatusMsg({
        type: "success",
        text: "Seluruh pertanyaan & jawaban FAQ berhasil diterjemahkan ulang ke Bahasa Inggris!",
      });
    } catch (err: unknown) {
      const errName =
        err && typeof err === "object" && "name" in err
          ? String((err as { name?: unknown }).name)
          : "";
      if (errName !== "AbortError") {
        setStatusMsg({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Gagal menerjemahkan ulang FAQ.",
        });
      }
    } finally {
      setTranslatingFaq(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveSection = (
    sectionName: string,
    payload: Record<string, unknown>
  ) => {
    if (typeof payload.alamat === "string") {
      lastSavedAddressRef.current = payload.alamat.trim();
    }
    if (typeof payload.maps_url === "string") {
      lastSavedMapsUrlRef.current = payload.maps_url;
    }
    if ("alamat" in payload || "maps_url" in payload) {
      setAddressAutoSaveState("saved");
    }

    setStatusMsg({
      type: "success",
      text: `Data ${sectionName} berhasil disimpan!`,
    });

    supabase
      .from("contacts")
      .upsert({
        id: "informasi_utama",
        ...payload,
        updated_at: new Date().toISOString(),
      })
      .then(({ error }) => {
        if (error) {
          setStatusMsg({
            type: "error",
            text: error.message || `Gagal menyimpan data ${sectionName}.`,
          });
        }
      });
  };

  const handleClearSection = (
    sectionName: string,
    emptyFields: Partial<ContactForm>
  ) => {
    if (!confirm(`Kosongkan data ${sectionName}?`)) return;
    setForm((prev) => ({ ...prev, ...emptyFields }));
    handleSaveSection(sectionName, emptyFields);
  };

  const handleAddContactCard = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.preventDefault();
    setStatusMsg({ type: "", text: "" });
    setExtraContacts((prev) => [
      ...prev,
      {
        id: createExtraContactId(),
        label: "",
        fieldLabel: "Username / Link / Info",
        value: "",
        logoKey: "link",
      },
    ]);
  };

  const handleExtraContactChange = (
    id: string,
    key: keyof ExtraContact,
    value: string
  ) => {
    setExtraContacts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextItem = { ...item, [key]: value };
        if (key === "label" || key === "value") {
          nextItem.logoKey = resolveExtraContactLogo(
            nextItem.label,
            nextItem.value
          );
        }
        return nextItem;
      })
    );
  };

  const handleSaveExtraContact = (item: ExtraContact) => {
    const nextList: ExtraContact[] = extraContacts.map((entry) => {
      if (entry.id !== item.id) return entry;
      const finalLabel = (entry.label || "").trim() || "Kontak Tambahan";
      const finalValue = (entry.value || "").trim();
      return {
        ...entry,
        label: finalLabel,
        fieldLabel:
          (entry.fieldLabel || "").trim() || "Username / Link / Info",
        value: finalValue,
        logoKey: resolveExtraContactLogo(finalLabel, finalValue),
      };
    });
    setExtraContacts(nextList);
    handleSaveSection(
      `Kontak (${(item.label || "").trim() || "Tambahan"})`,
      {
        extra_contacts: nextList,
      }
    );
  };

  const handleRemoveExtraContact = (id: string) => {
    if (!confirm("Hapus kartu kontak tambahan ini?")) return;
    const nextList = extraContacts.filter((item) => item.id !== id);
    setExtraContacts(nextList);
    handleSaveSection("Kontak Tambahan", {
      extra_contacts: nextList,
    });
  };

  const handleFaqFieldChange = (
    index: number,
    key: keyof FaqItem,
    value: string
  ) => {
    if (key === "question_en") {
      manualFaqEnRef.current.add(`faq_${index}_question_en`);
    } else if (key === "answer_en") {
      manualFaqEnRef.current.add(`faq_${index}_answer_en`);
    }

    setFaqItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item))
    );
  };

  const handleAddFaq = () => {
    setFaqItems((prev) => [
      ...prev,
      { question: "", question_en: "", answer: "", answer_en: "" },
    ]);
  };

  const handleRemoveFaq = (index: number) => {
    setFaqItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAllFaqs = () => {
    const cleanedFaqs = faqItems.filter(
      (item) => item.question.trim() !== "" || item.answer.trim() !== ""
    );

    setStatusMsg({
      type: "success",
      text: "Seluruh perubahan FAQ berhasil disimpan!",
    });

    (async () => {
      try {
        await supabase
          .from("faqs")
          .delete()
          .neq("id", "00000000-0000-0000-0000-000000000000");

        if (cleanedFaqs.length > 0) {
          const { error } = await supabase.from("faqs").insert(
            cleanedFaqs.map((item) => ({
              question: item.question.trim(),
              question_en: (item.question_en || "").trim(),
              answer: item.answer.trim(),
              answer_en: (item.answer_en || "").trim(),
            }))
          );
          if (error) throw error;
        }
      } catch (err: unknown) {
        setStatusMsg({
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "Gagal menyimpan daftar FAQ.",
        });
      }
    })();
  };

  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center bg-[#FAF7F2] text-[#4A0810] text-xs font-semibold tracking-wide font-['Plus_Jakarta_Sans',sans-serif]">
        Memuat informasi toko...
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#FAF7F2] text-[#231914] py-6 sm:py-8 px-3.5 sm:px-6 lg:px-8 font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden selection:bg-[#4A0810] selection:text-amber-100">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
        <div className="bg-[#FFFFFF] border border-[#E6D7BE] p-5 sm:p-7 rounded-[20px] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] space-y-1.5">
          <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#B45309]">
            Kanal &amp; Informasi • Surya Snack Banyuwangi
          </span>
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <IconContactBook className="w-6 h-6 sm:w-7 sm:h-7 text-[#4A0810] shrink-0" />
            <h1 className="min-w-0 font-['Cormorant_Garamond',serif] text-2xl sm:text-4xl leading-tight font-bold tracking-[-0.02em] text-[#4A0810] wrap-break-word">
              Kelola Kontak &amp; Informasi Toko
            </h1>
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#6E5E53] max-w-2xl">
            Sesuaikan kanal WhatsApp, TikTok Shop, Instagram, alamat, jam operasional, dan FAQ yang tampil di halaman utama Surya Snack.
          </p>
        </div>

        {statusMsg.text && (
          <div
            className={`p-4 rounded-xl border flex items-start sm:items-center gap-3 text-xs font-semibold shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] ${
              statusMsg.type === "success"
                ? "bg-[#FFFFFF] border-[#B45309] text-[#231914]"
                : "bg-rose-50/95 border-rose-200 text-rose-900"
            }`}
          >
            {statusMsg.type === "success" ? (
              <IconCheckCircleSoft className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <IconAlertCircleSoft className="w-5 h-5 text-rose-700 shrink-0 mt-0.5 sm:mt-0" />
            )}
            <span className="min-w-0 wrap-break-word">{statusMsg.text}</span>
          </div>
        )}

        <div className="bg-[#FFFFFF] rounded-[20px] px-5 py-4 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0810]">
              Kanal Kontak &amp; Jam Operasional
            </p>
            <p className="text-xs text-[#6E5E53]">
              Tekan Tambah Kontak untuk langsung memunculkan card kosong di halaman ini tanpa berpindah halaman.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddContactCard}
            className="min-h-11 bg-[#F3ECE0] hover:bg-[#E6D7BE]/70 text-[#4A0810] border border-[#E6D7BE] text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto shrink-0"
          >
            <IconPlusElegant className="w-4 h-4 text-[#B45309] shrink-0" />
            <span>Tambah Kontak</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6">
          {/* 1. WHATSAPP */}
          <div className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-6 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconWhatsAppElegant className="w-6 h-6 text-[#15803D] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810]">
                  WhatsApp
                </h2>
              </div>

              <div className="space-y-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                    Nomor Utama (Admin 1)
                  </label>
                  <input
                    type="text"
                    name="whatsapp1"
                    value={form.whatsapp1}
                    onChange={handleChange}
                    placeholder="089509604700"
                    className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                    Nomor Cadangan (Admin 2)
                  </label>
                  <input
                    type="text"
                    name="whatsapp2"
                    value={form.whatsapp2}
                    onChange={handleChange}
                    placeholder=""
                    className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleSaveSection("WhatsApp", {
                    whatsapp1: form.whatsapp1,
                    whatsapp2: form.whatsapp2,
                  })
                }
                className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] py-2.5 px-4 rounded-xl text-[11px] cursor-pointer transition-colors"
              >
                <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data WhatsApp"
                onClick={() =>
                  handleClearSection("WhatsApp", {
                    whatsapp1: "",
                    whatsapp2: "",
                  })
                }
                className="min-w-11 min-h-11 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. INSTAGRAM */}
          <div className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-6 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconInstagramElegant className="w-6 h-6 text-[#B45309] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810]">
                  Instagram
                </h2>
              </div>

              <div className="min-w-0">
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                  Username / Link
                </label>
                <input
                  type="text"
                  name="instagram"
                  value={form.instagram}
                  onChange={handleChange}
                  placeholder="suryasnack.banyuwangi"
                  className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleSaveSection("Instagram", {
                    instagram: form.instagram,
                  })
                }
                className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] py-2.5 px-4 rounded-xl text-[11px] cursor-pointer transition-colors"
              >
                <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data Instagram"
                onClick={() =>
                  handleClearSection("Instagram", { instagram: "" })
                }
                className="min-w-11 min-h-11 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. TIKTOK SHOP */}
          <div className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-6 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconTikTokElegant className="w-5 h-5 text-[#4A0810] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810]">
                  TikTok Shop
                </h2>
              </div>

              <div className="min-w-0">
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                  Username / Link
                </label>
                <input
                  type="text"
                  name="tiktok"
                  value={form.tiktok}
                  onChange={handleChange}
                  placeholder="suryasnack_"
                  className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleSaveSection("TikTok Shop", {
                    tiktok: form.tiktok,
                  })
                }
                className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] py-2.5 px-4 rounded-xl text-[11px] cursor-pointer transition-colors"
              >
                <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data TikTok Shop"
                onClick={() =>
                  handleClearSection("TikTok Shop", { tiktok: "" })
                }
                className="min-w-11 min-h-11 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4. JAM OPERASIONAL */}
          <div className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-6 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconClockElegant className="w-5 h-5 text-[#B45309] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810]">
                  Jam Operasional
                </h2>
              </div>

              <div className="space-y-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                    Senin – Sabtu
                  </label>
                  <input
                    type="text"
                    name="jam_operasional_senin_sabtu"
                    value={form.jam_operasional_senin_sabtu}
                    onChange={handleChange}
                    placeholder="08.00 – 21.30 WIB"
                    className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                    Minggu
                  </label>
                  <input
                    type="text"
                    name="jam_operasional_minggu"
                    value={form.jam_operasional_minggu}
                    onChange={handleChange}
                    placeholder="08.30 – 21.00 WIB"
                    className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleSaveSection("Jam Operasional", {
                    jam_operasional_senin_sabtu:
                      form.jam_operasional_senin_sabtu,
                    jam_operasional_minggu: form.jam_operasional_minggu,
                  })
                }
                className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] py-2.5 px-4 rounded-xl text-[11px] cursor-pointer transition-colors"
              >
                <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data Jam Operasional"
                onClick={() =>
                  handleClearSection("Jam Operasional", {
                    jam_operasional_senin_sabtu: "",
                    jam_operasional_minggu: "",
                  })
                }
                className="min-w-11 min-h-11 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CARD KONTAK TAMBAHAN KOSONG / BARU */}
          {extraContacts.map((item) => {
            const activeLogoKey =
              item.logoKey || resolveExtraContactLogo(item.label, item.value);

            return (
              <div
                key={item.id}
                className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-6 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ExtraContactLogo logoKey={activeLogoKey} />
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        handleExtraContactChange(item.id, "label", e.target.value)
                      }
                      placeholder="Nama Kanal (cth: Shopee)"
                      className="w-full min-w-0 bg-transparent border-b border-dashed border-[#E6D7BE] focus:border-[#4A0810] pb-1 text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810] placeholder:normal-case placeholder:tracking-normal placeholder:font-medium placeholder:text-[#6E5E53]/60 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="min-w-0">
                      <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                        {item.fieldLabel || "Username / Link / Info"}
                      </label>
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) =>
                          handleExtraContactChange(item.id, "value", e.target.value)
                        }
                        placeholder="Masukkan username, link, atau nomor"
                        className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSaveExtraContact(item)}
                    className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] py-2.5 px-4 rounded-xl text-[11px] cursor-pointer transition-colors"
                  >
                    <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
                    <span>Simpan</span>
                  </button>

                  <button
                    type="button"
                    title="Hapus kontak tambahan"
                    onClick={() => handleRemoveExtraContact(item.id)}
                    className="min-w-11 min-h-11 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  >
                    <IconTrashSoft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* ALAMAT LENGKAP TOKO & TITIK MAPS */}
        <div className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-7 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] space-y-4">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <IconPinElegant className="w-6 h-6 text-[#B45309] shrink-0" />
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810] truncate">
                Alamat Lengkap Toko &amp; Titik Maps
              </h2>
            </div>
            {addressAutoSaveState === "saving" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] shrink-0">
                <IconSpinnerRing className="w-3 h-3" />
                <span>Menyimpan...</span>
              </span>
            )}
            {addressAutoSaveState === "saved" && (
              <span className="text-[11px] font-semibold text-[#15803D] shrink-0">
                Tersimpan otomatis
              </span>
            )}
          </div>

          <div className="min-w-0 space-y-3">
            <textarea
              rows={2}
              name="alamat"
              value={form.alamat}
              onChange={handleChange}
              placeholder="Jl. Barong No. 110, Bakungan, Kec. Glagah, Banyuwangi 68431"
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-3 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />

            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="maps_url"
                  className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53]"
                >
                  Link Google Maps (URL / Iframe Src)
                </label>
                {addressAutoSaveState === "saving" && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309]">
                    <IconSpinnerRing className="w-3 h-3" />
                    <span>Menyimpan...</span>
                  </span>
                )}
                {addressAutoSaveState === "saved" && (
                  <span className="text-[11px] font-semibold text-[#15803D]">
                    Tersimpan otomatis
                  </span>
                )}
              </div>
              <input
                id="maps_url"
                type="text"
                name="maps_url"
                value={form.maps_url}
                onChange={handleChange}
                placeholder="https://maps.app.goo.gl/... atau https://www.google.com/maps/embed?..."
                className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* KELOLA PERTANYAAN UMUM (FAQ) */}
        <div className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-7 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-4 border-b border-[#E6D7BE]">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <IconFaqDialogueFlat className="w-6 h-6 text-[#B45309] shrink-0" />
                <h2 className="min-w-0 text-sm font-bold uppercase tracking-[0.12em] text-[#4A0810]">
                  Kelola Pertanyaan Umum (FAQ)
                </h2>
                {translatingFaq && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4A0810]">
                    <IconSpinnerRing className="w-3.5 h-3.5 text-[#B45309]" />
                    <span>Menerjemahkan...</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6E5E53]">
                Tambah, ubah, atau hapus daftar pertanyaan pelanggan di halaman kontak. Kolom EN otomatis terisi saat mengetik ID.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setLiveFaqEnabled((prev) => !prev)}
                className={`min-h-11 px-4 py-2.5 rounded-xl text-[11px] font-semibold uppercase tracking-[0.12em] border transition-colors inline-flex items-center justify-center gap-2 cursor-pointer flex-1 sm:flex-initial ${
                  liveFaqEnabled
                    ? "bg-[#FAF7F2] border-[#B45309] text-[#4A0810]"
                    : "bg-[#FFFFFF] border-[#E6D7BE] text-[#6E5E53]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    liveFaqEnabled ? "bg-emerald-600" : "bg-stone-400"
                  }`}
                />
                <span>{liveFaqEnabled ? "Live FAQ: Aktif" : "Live FAQ: Nonaktif"}</span>
              </button>

              <button
                type="button"
                disabled={translatingFaq}
                onClick={handleRetranslateAllFaqs}
                className="min-h-11 bg-[#FFFFFF] hover:bg-[#FAF7F2] disabled:opacity-60 text-[#4A0810] border border-[#E6D7BE] text-[11px] font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer flex-1 sm:flex-initial"
              >
                <IconTranslate className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>Terjemah Ulang FAQ</span>
              </button>

              <button
                type="button"
                onClick={handleAddFaq}
                className="min-h-11 bg-[#F3ECE0] hover:bg-[#E6D7BE]/60 text-[#4A0810] border border-[#E6D7BE] text-xs font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto shrink-0"
              >
                <IconPlusElegant className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>Tambah Pertanyaan Baru</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div
                key={item.id ?? idx}
                className="min-w-0 p-4 sm:p-5 bg-[#FAF7F2] border border-[#E6D7BE] rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#4A0810] uppercase tracking-[0.14em]">
                    Pertanyaan #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFaq(idx)}
                    className="min-h-10 text-rose-700 hover:text-rose-800 text-xs font-semibold flex items-center gap-1 cursor-pointer bg-rose-50/80 hover:bg-rose-100 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors shrink-0"
                  >
                    <IconTrashSoft className="w-4 h-4" />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                      Pertanyaan (ID)
                    </label>
                    <input
                      type="text"
                      value={item.question}
                      onChange={(e) =>
                        handleFaqFieldChange(idx, "question", e.target.value)
                      }
                      placeholder="Masukkan pertanyaan..."
                      className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#B45309] mb-1.5">
                      Pertanyaan (EN)
                    </label>
                    <input
                      type="text"
                      value={item.question_en || ""}
                      onChange={(e) =>
                        handleFaqFieldChange(idx, "question_en", e.target.value)
                      }
                      placeholder="Enter question in English..."
                      className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
                      Jawaban (ID)
                    </label>
                    <textarea
                      rows={3}
                      value={item.answer}
                      onChange={(e) =>
                        handleFaqFieldChange(idx, "answer", e.target.value)
                      }
                      placeholder="Masukkan jawaban..."
                      className="w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#B45309] mb-1.5">
                      Jawaban (EN)
                    </label>
                    <textarea
                      rows={3}
                      value={item.answer_en || ""}
                      onChange={(e) =>
                        handleFaqFieldChange(idx, "answer_en", e.target.value)
                      }
                      placeholder="Enter answer in English..."
                      className="w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-stretch sm:justify-end">
            <button
              type="button"
              onClick={handleSaveAllFaqs}
              className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] px-6 py-3 rounded-xl text-[11px] cursor-pointer transition-colors"
            >
              <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
              <span>Simpan Seluruh Perubahan FAQ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
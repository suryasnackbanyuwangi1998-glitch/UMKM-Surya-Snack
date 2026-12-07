// src/components/admin/pengaturan/TabProduk.jsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

const LIVE_DEBOUNCE_MS = 650;
const TRANSLATE_TIMEOUT_MS = 6000;
const translateCache = new Map();

const PRODUCT_FIELD_PAIRS = [
  ["catalog_breadcrumb", "catalog_breadcrumb_en"],
  ["catalog_title", "catalog_title_en"],
  ["catalog_desc", "catalog_desc_en"],
  ["catalog_search_placeholder", "catalog_search_placeholder_en"],
  ["catalog_all_label", "catalog_all_label_en"],
  ["catalog_food_label", "catalog_food_label_en"],
  ["catalog_beverage_label", "catalog_beverage_label_en"],
  ["catalog_detail_btn", "catalog_detail_btn_en"],
  ["catalog_next_btn", "catalog_next_btn_en"],
  ["catalog_cta_label", "catalog_cta_label_en"],
  ["catalog_cta_title", "catalog_cta_title_en"],
  ["catalog_cta_desc", "catalog_cta_desc_en"],
  ["catalog_back_home_btn", "catalog_back_home_btn_en"],
  ["catalog_wa_btn", "catalog_wa_btn_en"],
  ["catalog_empty_title", "catalog_empty_title_en"],
  ["catalog_empty_desc", "catalog_empty_desc_en"],
  ["catalog_empty_btn", "catalog_empty_btn_en"],
];

function IconTranslate({ className = "w-4 h-4" }) {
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

function IconSpinnerRing({ className = "w-4 h-4" }) {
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

function IconCatalogShowcase({ className = "w-5 h-5" }) {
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
        y="4"
        width="7.5"
        height="7.5"
        rx="2"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <rect
        x="13"
        y="4"
        width="7.5"
        height="7.5"
        rx="2"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <rect
        x="3.5"
        y="13.5"
        width="17"
        height="6.5"
        rx="2"
        fill="currentColor"
        fillOpacity="0.08"
      />
    </svg>
  );
}

function IconFilterCategories({ className = "w-5 h-5" }) {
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
        d="M4 6h16l-6.5 7.2V19l-3 1.5v-7.3L4 6Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
    </svg>
  );
}

function IconCtaWhatsapp({ className = "w-5 h-5" }) {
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
        d="M20 11.5a8 8 0 0 1-12 7l-4 1.2 1.2-3.9a8 8 0 1 1 14.8-4.3Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M9.2 9.2l1.2 1.5-.8.9a5.2 5.2 0 0 0 2.2 2.2l.9-.8 1.5 1.2-.6.9c-.2.3-.6.4-1 .3-1.8-.5-3.3-2-3.8-3.8-.1-.4 0-.8.3-1l.9-.6Z" />
    </svg>
  );
}

function IconEmptyStateBox({ className = "w-5 h-5" }) {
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
        d="M3.5 8.5 12 4l8.5 4.5v7L12 20l-8.5-4.5v-7Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M3.5 8.5 12 13l8.5-4.5M12 13v7" />
    </svg>
  );
}

function extractTranslatedMap(result) {
  const rawMap =
    result?.translated ||
    result?.data?.translated ||
    result?.translations ||
    result?.data ||
    null;

  if (!rawMap || typeof rawMap !== "object") return null;

  const cleaned = {};
  Object.entries(rawMap).forEach(([key, val]) => {
    if (typeof val === "string") {
      cleaned[key] = val.trim();
    }
  });

  return Object.keys(cleaned).length > 0 ? cleaned : null;
}

export default function TabProduk({ form = {}, onChange, onBatchChange }) {
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translateMsg, setTranslateMsg] = useState(null);

  const manualEnKeysRef = useRef(new Set());
  const lastAutoSourceRef = useRef(new Map());
  const abortRef = useRef(null);
  const latestFormRef = useRef(form);
  latestFormRef.current = form;

  const commitUpdates = useCallback(
    (updates) => {
      if (!updates || Object.keys(updates).length === 0) return;

      if (typeof onBatchChange === "function") {
        onBatchChange(updates);
        return;
      }

      if (typeof onChange === "function") {
        Object.entries(updates).forEach(([name, value]) => {
          onChange({ target: { name, value } });
        });
      }
    },
    [onBatchChange, onChange]
  );

  const requestTranslations = useCallback(async (pairs) => {
    // pairs: Array<{ idKey: string, enKey: string, text: string }>
    const results = new Map();
    const uncached = [];

    pairs.forEach((item) => {
      const clean = item.text.trim();
      if (!clean) {
        results.set(item.enKey, "");
        return;
      }
      if (translateCache.has(clean)) {
        results.set(item.enKey, translateCache.get(clean));
      } else {
        uncached.push({ ...item, text: clean });
      }
    });

    if (uncached.length === 0) {
      return results;
    }

    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = setTimeout(
      () => controller.abort(),
      TRANSLATE_TIMEOUT_MS
    );

    try {
      const fieldsPayload = {};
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

      const result = await response.json().catch(() => ({}));
      const tr = extractTranslatedMap(result);

      if (!response.ok || result?.success === false || !tr) {
        throw new Error(result?.error || "Gagal menerjemahkan teks katalog.");
      }

      uncached.forEach((entry, idx) => {
        const translatedText = tr[`f_${idx}`];
        if (typeof translatedText === "string" && translatedText !== "") {
          translateCache.set(entry.text, translatedText);
          results.set(entry.enKey, translatedText);
        }
      });

      return results;
    } finally {
      clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  const buildUpdatesFromMap = useCallback(
    (currentForm, translatedMap, { forceAll = false } = {}) => {
      const batchUpdates = {};
      PRODUCT_FIELD_PAIRS.forEach(([idKey, enKey]) => {
        if (!translatedMap.has(enKey)) return;
        const canUpdate = forceAll || !manualEnKeysRef.current.has(enKey);
        if (canUpdate) {
          batchUpdates[enKey] = translatedMap.get(enKey);
          lastAutoSourceRef.current.set(
            idKey,
            String(currentForm[idKey] || "").trim()
          );
        }
      });
      return batchUpdates;
    },
    []
  );

  // Live auto-translate saat mengetik field Bahasa Indonesia
  useEffect(() => {
    if (!liveEnabled) return;

    const currentForm = latestFormRef.current || {};
    const changedPairs = [];

    PRODUCT_FIELD_PAIRS.forEach(([idKey, enKey]) => {
      const rawVal = currentForm[idKey];
      const cleanId = typeof rawVal === "string" ? rawVal.trim() : "";
      const prevId = lastAutoSourceRef.current.get(idKey) ?? "";
      if (cleanId !== prevId && !manualEnKeysRef.current.has(enKey)) {
        changedPairs.push({ idKey, enKey, text: cleanId });
      }
    });

    if (changedPairs.length === 0) return;

    const timer = setTimeout(async () => {
      setTranslating(true);
      try {
        const map = await requestTranslations(changedPairs);
        const updates = buildUpdatesFromMap(
          latestFormRef.current || {},
          map,
          { forceAll: false }
        );
        commitUpdates(updates);
        setTranslateMsg({
          type: "success",
          text: "Terjemahan Inggris diperbarui otomatis saat mengetik. Klik Simpan Perubahan untuk menyimpan.",
        });
      } catch (err) {
        if (err?.name !== "AbortError") {
          setTranslateMsg({
            type: "error",
            text: err?.message || "Gagal menerjemahkan otomatis saat mengetik.",
          });
        }
      } finally {
        setTranslating(false);
      }
    }, LIVE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [
    liveEnabled,
    form.catalog_breadcrumb,
    form.catalog_title,
    form.catalog_desc,
    form.catalog_search_placeholder,
    form.catalog_all_label,
    form.catalog_food_label,
    form.catalog_beverage_label,
    form.catalog_detail_btn,
    form.catalog_next_btn,
    form.catalog_cta_label,
    form.catalog_cta_title,
    form.catalog_cta_desc,
    form.catalog_back_home_btn,
    form.catalog_wa_btn,
    form.catalog_empty_title,
    form.catalog_empty_desc,
    form.catalog_empty_btn,
    requestTranslations,
    buildUpdatesFromMap,
    commitUpdates,
  ]);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const handleManualEnChange = (enKey, e) => {
    manualEnKeysRef.current.add(enKey);
    if (typeof onChange === "function") {
      onChange(e);
    }
  };

  const handleAutoTranslate = async () => {
    if (translating) return;
    manualEnKeysRef.current.clear();
    setTranslating(true);
    setTranslateMsg(null);

    try {
      const currentForm = latestFormRef.current || {};
      const pairs = PRODUCT_FIELD_PAIRS.map(([idKey, enKey]) => ({
        idKey,
        enKey,
        text: typeof currentForm[idKey] === "string" ? currentForm[idKey] : "",
      }));

      const nonEmpty = pairs.filter((p) => p.text.trim() !== "");
      if (nonEmpty.length === 0) {
        setTranslateMsg({
          type: "error",
          text: "Tidak ada teks bahasa Indonesia yang bisa diterjemahkan.",
        });
        return;
      }

      const map = await requestTranslations(nonEmpty);
      const updates = buildUpdatesFromMap(currentForm, map, { forceAll: true });
      commitUpdates(updates);

      setTranslateMsg({
        type: "success",
        text: "Seluruh teks halaman katalog versi English berhasil diterjemahkan ulang! Klik Simpan Perubahan untuk menyimpan.",
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        setTranslateMsg({
          type: "error",
          text: "Terjemahan terlalu lama (timeout). Silakan coba lagi.",
        });
      } else {
        setTranslateMsg({
          type: "error",
          text: err?.message || "Gagal menerjemahkan otomatis.",
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="min-w-0 space-y-8 font-['Plus_Jakarta_Sans',sans-serif] text-[#231914] overflow-x-hidden">
      {/* Bar Live Translate Bahasa Inggris */}
      <div className="bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B45309]">
              Live Auto-Translate (ID → EN) • Surya Snack Banyuwangi
            </p>
            {translating && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4A0810]">
                <IconSpinnerRing className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Menerjemahkan...</span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#6E5E53]">
            Setiap kali kolom Bahasa Indonesia (kiri) diketik, kolom Bahasa Inggris (kanan) otomatis terisi setelah jeda ketik singkat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setLiveEnabled((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2.5 rounded-xl text-[11px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer flex-1 sm:flex-initial ${
              liveEnabled
                ? "bg-[#FFFFFF] border-[#B45309] text-[#4A0810]"
                : "bg-[#FAF7F2] border-[#E6D7BE] text-[#6E5E53]"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                liveEnabled ? "bg-emerald-600" : "bg-stone-400"
              }`}
            />
            <span>{liveEnabled ? "Live: Aktif" : "Live: Nonaktif"}</span>
          </button>

          <button
            type="button"
            onClick={handleAutoTranslate}
            disabled={translating}
            className="inline-flex items-center justify-center gap-2 min-h-11 bg-[#4A0810] hover:bg-[#32040A] disabled:opacity-60 text-white font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap transition-colors cursor-pointer flex-1 sm:flex-initial"
          >
            <IconTranslate className="w-4 h-4 text-amber-200 shrink-0" />
            <span>Terjemah Ulang Semua</span>
          </button>
        </div>
      </div>

      {translateMsg && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] ${
            translateMsg.type === "success"
              ? "bg-[#FFFFFF] border-[#B45309] text-[#231914]"
              : "bg-rose-50/95 border-rose-200 text-rose-900"
          }`}
        >
          {translateMsg.text}
        </div>
      )}

      {/* 1. Header & Penanda Halaman Katalog */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconCatalogShowcase className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            1. Header &amp; Penanda Halaman Katalog
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Penanda Atas / Breadcrumb (Indonesia)
            </label>
            <input
              type="text"
              name="catalog_breadcrumb"
              value={form.catalog_breadcrumb || ""}
              onChange={onChange}
              placeholder="Surya Snack Banyuwangi • Katalog Produk"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Penanda Atas / Breadcrumb (English)
            </label>
            <input
              type="text"
              name="catalog_breadcrumb_en"
              value={form.catalog_breadcrumb_en || ""}
              onChange={(e) => handleManualEnChange("catalog_breadcrumb_en", e)}
              placeholder="Surya Snack Banyuwangi • Product Catalog"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Katalog (Indonesia)
            </label>
            <input
              type="text"
              name="catalog_title"
              value={form.catalog_title || ""}
              onChange={onChange}
              placeholder="Katalog Produk Surya Snack"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Katalog (English)
            </label>
            <input
              type="text"
              name="catalog_title_en"
              value={form.catalog_title_en || ""}
              onChange={(e) => handleManualEnChange("catalog_title_en", e)}
              placeholder="Surya Snack Product Catalog"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Katalog (Indonesia)
            </label>
            <textarea
              rows={3}
              name="catalog_desc"
              value={form.catalog_desc || ""}
              onChange={onChange}
              placeholder="Temukan pilihan makanan dan minuman khas Banyuwangi, atau tanya langsung ke admin lewat WhatsApp."
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Katalog (English)
            </label>
            <textarea
              rows={3}
              name="catalog_desc_en"
              value={form.catalog_desc_en || ""}
              onChange={(e) => handleManualEnChange("catalog_desc_en", e)}
              placeholder="Find Banyuwangi food and beverage selections, or ask our admin directly via WhatsApp."
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 2. Pencarian, Kategori & Tombol Kartu */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconFilterCategories className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            2. Pencarian, Kategori &amp; Tombol Kartu
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Placeholder Kotak Pencarian (ID)
            </label>
            <input
              type="text"
              name="catalog_search_placeholder"
              value={form.catalog_search_placeholder || ""}
              onChange={onChange}
              placeholder="Ketik nama makanan atau minuman..."
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Placeholder Kotak Pencarian (EN)
            </label>
            <input
              type="text"
              name="catalog_search_placeholder_en"
              value={form.catalog_search_placeholder_en || ""}
              onChange={(e) =>
                handleManualEnChange("catalog_search_placeholder_en", e)
              }
              placeholder="Type food or beverage name..."
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A0810]">
              Filter Semua Produk
            </p>
            <input
              type="text"
              name="catalog_all_label"
              value={form.catalog_all_label || ""}
              onChange={onChange}
              placeholder="Semua Produk"
              className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
            />
            <input
              type="text"
              name="catalog_all_label_en"
              value={form.catalog_all_label_en || ""}
              onChange={(e) => handleManualEnChange("catalog_all_label_en", e)}
              placeholder="All Products"
              className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
            />
          </div>

          <div className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A0810]">
              Kategori Makanan
            </p>
            <input
              type="text"
              name="catalog_food_label"
              value={form.catalog_food_label || ""}
              onChange={onChange}
              placeholder="Makanan"
              className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
            />
            <input
              type="text"
              name="catalog_food_label_en"
              value={form.catalog_food_label_en || ""}
              onChange={(e) => handleManualEnChange("catalog_food_label_en", e)}
              placeholder="Food"
              className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
            />
          </div>

          <div className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A0810]">
              Kategori Minuman
            </p>
            <input
              type="text"
              name="catalog_beverage_label"
              value={form.catalog_beverage_label || ""}
              onChange={onChange}
              placeholder="Minuman"
              className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
            />
            <input
              type="text"
              name="catalog_beverage_label_en"
              value={form.catalog_beverage_label_en || ""}
              onChange={(e) =>
                handleManualEnChange("catalog_beverage_label_en", e)
              }
              placeholder="Beverages"
              className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Kartu Produk (ID)
            </label>
            <input
              type="text"
              name="catalog_detail_btn"
              value={form.catalog_detail_btn || ""}
              onChange={onChange}
              placeholder="Lihat Detail"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Kartu Produk (EN)
            </label>
            <input
              type="text"
              name="catalog_detail_btn_en"
              value={form.catalog_detail_btn_en || ""}
              onChange={(e) => handleManualEnChange("catalog_detail_btn_en", e)}
              placeholder="View Details"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Halaman Berikutnya (ID)
            </label>
            <input
              type="text"
              name="catalog_next_btn"
              value={form.catalog_next_btn || ""}
              onChange={onChange}
              placeholder="Berikutnya →"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Halaman Berikutnya (EN)
            </label>
            <input
              type="text"
              name="catalog_next_btn_en"
              value={form.catalog_next_btn_en || ""}
              onChange={(e) => handleManualEnChange("catalog_next_btn_en", e)}
              placeholder="Next →"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 3. Blok Bantuan / CTA WhatsApp di Bawah Katalog */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconCtaWhatsapp className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            3. Blok Bantuan &amp; Tombol WhatsApp Bawah Katalog
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Label Atas Blok CTA (ID)
            </label>
            <input
              type="text"
              name="catalog_cta_label"
              value={form.catalog_cta_label || ""}
              onChange={onChange}
              placeholder="Surya Snack Banyuwangi"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Label Atas Blok CTA (EN)
            </label>
            <input
              type="text"
              name="catalog_cta_label_en"
              value={form.catalog_cta_label_en || ""}
              onChange={(e) => handleManualEnChange("catalog_cta_label_en", e)}
              placeholder="Surya Snack Banyuwangi"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Blok CTA (ID)
            </label>
            <input
              type="text"
              name="catalog_cta_title"
              value={form.catalog_cta_title || ""}
              onChange={onChange}
              placeholder="Bingung Memilih Oleh-Oleh atau Butuh Info Produk?"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Blok CTA (EN)
            </label>
            <input
              type="text"
              name="catalog_cta_title_en"
              value={form.catalog_cta_title_en || ""}
              onChange={(e) => handleManualEnChange("catalog_cta_title_en", e)}
              placeholder="Unsure What Souvenirs to Pick or Need Product Info?"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Blok CTA (ID)
            </label>
            <textarea
              rows={2}
              name="catalog_cta_desc"
              value={form.catalog_cta_desc || ""}
              onChange={onChange}
              placeholder="Hubungi admin Surya Snack langsung lewat WhatsApp untuk tanya detail produk, kemasan, dan ketersediaan."
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Blok CTA (EN)
            </label>
            <textarea
              rows={2}
              name="catalog_cta_desc_en"
              value={form.catalog_cta_desc_en || ""}
              onChange={(e) => handleManualEnChange("catalog_cta_desc_en", e)}
              placeholder="Contact Surya Snack admin directly via WhatsApp for product details, packaging, and availability."
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Kembali ke Beranda (ID)
            </label>
            <input
              type="text"
              name="catalog_back_home_btn"
              value={form.catalog_back_home_btn || ""}
              onChange={onChange}
              placeholder="Kembali ke Beranda"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Kembali ke Beranda (EN)
            </label>
            <input
              type="text"
              name="catalog_back_home_btn_en"
              value={form.catalog_back_home_btn_en || ""}
              onChange={(e) =>
                handleManualEnChange("catalog_back_home_btn_en", e)
              }
              placeholder="Back to Home"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Tanya WhatsApp (ID)
            </label>
            <input
              type="text"
              name="catalog_wa_btn"
              value={form.catalog_wa_btn || ""}
              onChange={onChange}
              placeholder="Tanya via WhatsApp"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Tombol Tanya WhatsApp (EN)
            </label>
            <input
              type="text"
              name="catalog_wa_btn_en"
              value={form.catalog_wa_btn_en || ""}
              onChange={(e) => handleManualEnChange("catalog_wa_btn_en", e)}
              placeholder="Ask via WhatsApp"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 4. Pesan Saat Produk Kosong / Tidak Ditemukan */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconEmptyStateBox className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            4. Tampilan Saat Produk Tidak Ditemukan
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Kosong (ID)
            </label>
            <input
              type="text"
              name="catalog_empty_title"
              value={form.catalog_empty_title || ""}
              onChange={onChange}
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Kosong (EN)
            </label>
            <input
              type="text"
              name="catalog_empty_title_en"
              value={form.catalog_empty_title_en || ""}
              onChange={(e) =>
                handleManualEnChange("catalog_empty_title_en", e)
              }
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Kosong (ID)
            </label>
            <textarea
              rows={2}
              name="catalog_empty_desc"
              value={form.catalog_empty_desc || ""}
              onChange={onChange}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Kosong (EN)
            </label>
            <textarea
              rows={2}
              name="catalog_empty_desc_en"
              value={form.catalog_empty_desc_en || ""}
              onChange={(e) => handleManualEnChange("catalog_empty_desc_en", e)}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Teks Tombol Reset Filter (ID)
            </label>
            <input
              type="text"
              name="catalog_empty_btn"
              value={form.catalog_empty_btn || ""}
              onChange={onChange}
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Teks Tombol Reset Filter (EN)
            </label>
            <input
              type="text"
              name="catalog_empty_btn_en"
              value={form.catalog_empty_btn_en || ""}
              onChange={(e) => handleManualEnChange("catalog_empty_btn_en", e)}
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
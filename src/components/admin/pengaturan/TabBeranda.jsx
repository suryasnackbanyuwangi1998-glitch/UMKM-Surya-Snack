// src/components/admin/pengaturan/TabBeranda.jsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import SettingsImageField from "./SettingsImageField";

const DEFAULT_FEATURES = [
  {
    icon: "award",
    title: "Resep Warisan Autentik",
    title_en: "Authentic Heritage Recipe",
    desc: "Diwariskan dari generasi ke generasi sejak tahun 1998, menjaga keaslian rasa tradisional Banyuwangi.",
    desc_en:
      "Passed down from generation to generation since 1998, preserving authentic Banyuwangi traditional flavors.",
  },
  {
    icon: "leaf",
    title: "Bahan Pilihan Premium",
    title_en: "Premium Selected Ingredients",
    desc: "Hanya menggunakan hasil bumi pilihan tanpa pengawet buatan, diolah secara higienis setiap hari.",
    desc_en:
      "Using only selected local harvests without artificial preservatives, processed hygienically every day.",
  },
  {
    icon: "fire",
    title: "Dipanggang & Digoreng Sempurna",
    title_en: "Baked & Fried to Perfection",
    desc: "Tekstur renyah di luar, empuk dan gurih di dalam dengan standar kualitas artisan.",
    desc_en:
      "Crispy outside, tender and savory inside with artisan quality standards.",
  },
  {
    icon: "phone",
    title: "Layanan Pelanggan Personal",
    title_en: "Personal Customer Service",
    desc: "Pemesanan transparan dan konfirmasi langsung dengan respon hangat melalui WhatsApp.",
    desc_en:
      "Transparent ordering and direct confirmation with warm responses via WhatsApp.",
  },
];

const BERANDA_DIRECT_PAIRS = [
  ["store_label", "store_label_en"],
  ["hero_title", "hero_title_en"],
  ["hero_desc", "hero_desc_en"],
  ["heritage_subtitle", "heritage_subtitle_en"],
  ["heritage_title", "heritage_title_en"],
  ["heritage_desc", "heritage_desc_en"],
  ["quote_text", "quote_text_en"],
  ["quote_author", "quote_author_en"],
];

const LIVE_DEBOUNCE_MS = 650;
const TRANSLATE_TIMEOUT_MS = 6000;
const translateCache = new Map();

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

function IconHeroBanner({ className = "w-5 h-5" }) {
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
        y="4.5"
        width="18"
        height="15"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M7.5 15.5 10.5 12l2.3 2.3 3.7-4.3 2.5 5.5H7.5Z" />
      <circle cx="8.5" cy="9" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconHeritageChronicle({ className = "w-5 h-5" }) {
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
        d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v18H7a2.5 2.5 0 0 1-2.5-2.5v-13Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M4.5 17.5H19.5" />
      <path d="M8.5 8.5h7M8.5 12h4.5" />
    </svg>
  );
}

function IconPillarBadge({ iconKey, className = "w-4 h-4" }) {
  if (iconKey === "leaf") {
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
          d="M19 5c-7.5 0-13 4.5-13 12 0 1 .2 1.8.5 2.5C12.5 19.5 19 14.5 19 5Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path d="M6.5 19.5 14 12" />
      </svg>
    );
  }

  if (iconKey === "fire") {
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
          d="M12 3.5c2.4 2.8 5.5 5.4 5.5 9.6a5.5 5.5 0 1 1-11 0c0-2.3 1-4.2 2.3-5.8-.1 1.6.7 2.8 1.9 2.8 1.1 0 1.3-1.6.3-4.6Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
      </svg>
    );
  }

  if (iconKey === "phone") {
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
          fillOpacity="0.16"
        />
        <path d="M9.2 9.2l1.2 1.5-.8.9a5.2 5.2 0 0 0 2.2 2.2l.9-.8 1.5 1.2-.6.9c-.2.3-.6.4-1 .3-1.8-.5-3.3-2-3.8-3.8-.1-.4 0-.8.3-1l.9-.6Z" />
      </svg>
    );
  }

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
      <circle cx="12" cy="9" r="5.5" fill="currentColor" fillOpacity="0.16" />
      <path d="m8.8 13.7-1.3 6.8L12 18.4l4.5 2.1-1.3-6.8" />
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

async function compressImageBeforeUpload(file) {
  if (
    typeof window === "undefined" ||
    !file?.type?.startsWith("image/") ||
    file.type === "image/gif"
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDimension = 1280;
      let { width, height } = img;

      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          resolve(
            new File([blob], `${baseName}.jpg`, {
              type: "image/jpeg",
              lastModified: Date.now(),
            })
          );
        },
        "image/jpeg",
        0.82
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export default function TabBeranda({
  form = {},
  uploadingField,
  onChange,
  onBatchChange,
  onUpload,
}) {
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translateMsg, setTranslateMsg] = useState(null);

  const manualEnKeysRef = useRef(new Set());
  const lastAutoSourceRef = useRef(new Map());
  const abortRef = useRef(null);
  const latestFormRef = useRef(form);
  latestFormRef.current = form;

  const features =
    Array.isArray(form.home_features) && form.home_features.length > 0
      ? form.home_features
      : DEFAULT_FEATURES;

  const latestFeaturesRef = useRef(features);
  latestFeaturesRef.current = features;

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
    // pairs: Array<{ trackId: string, trackEn: string, text: string }>
    const results = new Map();
    const uncached = [];

    pairs.forEach((item) => {
      const clean = item.text.trim();
      if (!clean) {
        results.set(item.trackEn, "");
        return;
      }
      if (translateCache.has(clean)) {
        results.set(item.trackEn, translateCache.get(clean));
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
        throw new Error(result?.error || "Gagal menerjemahkan teks.");
      }

      uncached.forEach((entry, idx) => {
        const translatedText = tr[`f_${idx}`];
        if (typeof translatedText === "string" && translatedText !== "") {
          translateCache.set(entry.text, translatedText);
          results.set(entry.trackEn, translatedText);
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
    (currentForm, baseFeatures, translatedMap, { forceAll = false } = {}) => {
      const batchUpdates = {};

      BERANDA_DIRECT_PAIRS.forEach(([idKey, enKey]) => {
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

      let featuresChanged = false;
      const nextFeatures = baseFeatures.map((item, idx) => {
        let nextItem = { ...item };

        [
          ["title", "title_en"],
          ["desc", "desc_en"],
        ].forEach(([fieldId, fieldEn]) => {
          const trackId = `feature_${idx}_${fieldId}`;
          const trackEn = `feature_${idx}_${fieldEn}`;
          if (
            translatedMap.has(trackEn) &&
            (forceAll || !manualEnKeysRef.current.has(trackEn))
          ) {
            nextItem[fieldEn] = translatedMap.get(trackEn);
            lastAutoSourceRef.current.set(
              trackId,
              String(item?.[fieldId] || "").trim()
            );
            featuresChanged = true;
          }
        });

        return nextItem;
      });

      if (featuresChanged || forceAll) {
        batchUpdates.home_features = nextFeatures;
      }

      return batchUpdates;
    },
    []
  );

  // Live auto-translate saat mengetik field Bahasa Indonesia
  useEffect(() => {
    if (!liveEnabled) return;

    const currentForm = latestFormRef.current || {};
    const currentFeatures = latestFeaturesRef.current || [];
    const changedPairs = [];

    BERANDA_DIRECT_PAIRS.forEach(([idKey, enKey]) => {
      const rawVal = currentForm[idKey];
      const cleanId = typeof rawVal === "string" ? rawVal.trim() : "";
      const prevId = lastAutoSourceRef.current.get(idKey) ?? "";
      if (cleanId !== prevId && !manualEnKeysRef.current.has(enKey)) {
        changedPairs.push({
          trackId: idKey,
          trackEn: enKey,
          text: cleanId,
        });
      }
    });

    currentFeatures.forEach((item, idx) => {
      [
        ["title", "title_en"],
        ["desc", "desc_en"],
      ].forEach(([fieldId, fieldEn]) => {
        const trackId = `feature_${idx}_${fieldId}`;
        const trackEn = `feature_${idx}_${fieldEn}`;
        const rawVal = item?.[fieldId];
        const cleanId = typeof rawVal === "string" ? rawVal.trim() : "";
        const prevId = lastAutoSourceRef.current.get(trackId) ?? "";
        if (cleanId !== prevId && !manualEnKeysRef.current.has(trackEn)) {
          changedPairs.push({
            trackId,
            trackEn,
            text: cleanId,
          });
        }
      });
    });

    if (changedPairs.length === 0) return;

    const timer = setTimeout(async () => {
      setTranslating(true);
      try {
        const map = await requestTranslations(changedPairs);
        const updates = buildUpdatesFromMap(
          latestFormRef.current || {},
          latestFeaturesRef.current || [],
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
    form.store_label,
    form.hero_title,
    form.hero_desc,
    form.heritage_subtitle,
    form.heritage_title,
    form.heritage_desc,
    form.quote_text,
    form.quote_author,
    features,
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

  const handleFastUpload = async (fieldName, file) => {
    if (!file || typeof onUpload !== "function") return;
    const optimizedFile = await compressImageBeforeUpload(file);
    return onUpload(fieldName, optimizedFile);
  };

  const handleFeatureFieldChange = (index, key, value) => {
    const updated = features.map((item, idx) =>
      idx === index ? { ...item, [key]: value } : item
    );
    onChange({
      target: {
        name: "home_features",
        value: updated,
      },
    });
  };

  const handleManualEnChange = (enKey, e) => {
    manualEnKeysRef.current.add(enKey);
    if (typeof onChange === "function") {
      onChange(e);
    }
  };

  const handleManualFeatureEnChange = (index, key, trackEn, value) => {
    manualEnKeysRef.current.add(trackEn);
    handleFeatureFieldChange(index, key, value);
  };

  const handleAutoTranslate = async () => {
    if (translating) return;
    manualEnKeysRef.current.clear();
    setTranslating(true);
    setTranslateMsg(null);

    try {
      const currentForm = latestFormRef.current || {};
      const currentFeatures = latestFeaturesRef.current || [];
      const pairs = [];

      BERANDA_DIRECT_PAIRS.forEach(([idKey, enKey]) => {
        pairs.push({
          trackId: idKey,
          trackEn: enKey,
          text:
            typeof currentForm[idKey] === "string" ? currentForm[idKey] : "",
        });
      });

      currentFeatures.forEach((item, idx) => {
        pairs.push({
          trackId: `feature_${idx}_title`,
          trackEn: `feature_${idx}_title_en`,
          text: typeof item?.title === "string" ? item.title : "",
        });
        pairs.push({
          trackId: `feature_${idx}_desc`,
          trackEn: `feature_${idx}_desc_en`,
          text: typeof item?.desc === "string" ? item.desc : "",
        });
      });

      const nonEmpty = pairs.filter((p) => p.text.trim() !== "");
      if (nonEmpty.length === 0) {
        setTranslateMsg({
          type: "error",
          text: "Tidak ada teks bahasa Indonesia yang bisa diterjemahkan.",
        });
        return;
      }

      const map = await requestTranslations(nonEmpty);
      const updates = buildUpdatesFromMap(
        currentForm,
        currentFeatures,
        map,
        { forceAll: true }
      );
      commitUpdates(updates);

      setTranslateMsg({
        type: "success",
        text: "Semua kolom English (termasuk 4 Pilar Komitmen) berhasil diterjemahkan ulang! Klik Simpan Perubahan untuk menyimpan.",
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        setTranslateMsg({
          type: "error",
          text: "Terjemahan terlalu lama (timeout). Silakan coba lagi.",
        });
      } else {
        console.error("Gagal auto-translate:", err);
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

      {/* 1. Bagian Utama (Hero Beranda) */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconHeroBanner className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            1. Bagian Utama (Hero Beranda)
          </h2>
        </div>

        <SettingsImageField
          label="Gambar Latar Hero Beranda"
          name="hero_image_url"
          value={form.hero_image_url}
          placeholder="/hero-background.jpg atau link gambar Google Drive"
          uploadingField={uploadingField}
          onChange={onChange}
          onUpload={handleFastUpload}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Label Atas (Indonesia)
            </label>
            <input
              type="text"
              name="store_label"
              value={form.store_label || ""}
              onChange={onChange}
              placeholder="Oleh - Oleh Khas Banyuwangi"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Label Atas (English)
            </label>
            <input
              type="text"
              name="store_label_en"
              value={form.store_label_en || ""}
              onChange={(e) => handleManualEnChange("store_label_en", e)}
              placeholder="Authentic Banyuwangi Delicacies"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Utama Hero (Indonesia)
            </label>
            <input
              type="text"
              name="hero_title"
              value={form.hero_title || ""}
              onChange={onChange}
              placeholder="Cita Rasa Legendaris Khas Banyuwangi"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Utama Hero (English)
            </label>
            <input
              type="text"
              name="hero_title_en"
              value={form.hero_title_en || ""}
              onChange={(e) => handleManualEnChange("hero_title_en", e)}
              placeholder="Timeless Taste of Banyuwangi"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Singkat Hero (Indonesia)
            </label>
            <textarea
              rows={3}
              name="hero_desc"
              value={form.hero_desc || ""}
              onChange={onChange}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Singkat Hero (English)
            </label>
            <textarea
              rows={3}
              name="hero_desc_en"
              value={form.hero_desc_en || ""}
              onChange={(e) => handleManualEnChange("hero_desc_en", e)}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 2. Bagian Sejarah Singkat & Kutipan di Beranda */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconHeritageChronicle className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            2. Bagian Sejarah Singkat &amp; Kutipan di Beranda
          </h2>
        </div>

        <SettingsImageField
          label="Foto Bagian Sejarah (Heritage)"
          name="heritage_image_url"
          value={form.heritage_image_url}
          placeholder="Tempel link foto atau unggah dari galeri / Google Drive"
          uploadingField={uploadingField}
          onChange={onChange}
          onUpload={handleFastUpload}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Subjudul Sejarah (Indonesia)
            </label>
            <input
              type="text"
              name="heritage_subtitle"
              value={form.heritage_subtitle || ""}
              onChange={onChange}
              placeholder="✦ Sejarah & Dedikasi ✦"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Subjudul Sejarah (English)
            </label>
            <input
              type="text"
              name="heritage_subtitle_en"
              value={form.heritage_subtitle_en || ""}
              onChange={(e) => handleManualEnChange("heritage_subtitle_en", e)}
              placeholder="✦ Heritage & Dedication ✦"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Sejarah (Indonesia)
            </label>
            <input
              type="text"
              name="heritage_title"
              value={form.heritage_title || ""}
              onChange={onChange}
              placeholder="Menjaga Tradisi, Memahat Cita Rasa"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Judul Sejarah (English)
            </label>
            <input
              type="text"
              name="heritage_title_en"
              value={form.heritage_title_en || ""}
              onChange={(e) => handleManualEnChange("heritage_title_en", e)}
              placeholder="Honoring Tradition, Crafting Flavor"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Sejarah (Indonesia)
            </label>
            <textarea
              rows={3}
              name="heritage_desc"
              value={form.heritage_desc || ""}
              onChange={onChange}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Deskripsi Sejarah (English)
            </label>
            <textarea
              rows={3}
              name="heritage_desc_en"
              value={form.heritage_desc_en || ""}
              onChange={(e) => handleManualEnChange("heritage_desc_en", e)}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Teks Kutipan / Quote (Indonesia)
            </label>
            <textarea
              rows={2}
              name="quote_text"
              value={form.quote_text || ""}
              onChange={onChange}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Teks Kutipan / Quote (English)
            </label>
            <textarea
              rows={2}
              name="quote_text_en"
              value={form.quote_text_en || ""}
              onChange={(e) => handleManualEnChange("quote_text_en", e)}
              className="w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Sumber / Penulis Kutipan (Indonesia)
            </label>
            <input
              type="text"
              name="quote_author"
              value={form.quote_author || ""}
              onChange={onChange}
              placeholder="— SURYA SNACK"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5">
              Sumber / Penulis Kutipan (English)
            </label>
            <input
              type="text"
              name="quote_author_en"
              value={form.quote_author_en || ""}
              onChange={(e) => handleManualEnChange("quote_author_en", e)}
              placeholder="— SURYA SNACK"
              className="w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* 3. Kelola Komitmen Kualitas Kami (4 Pilar) */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconPillarBadge
            iconKey={features[0]?.icon}
            className="w-5 h-5 text-[#B45309] shrink-0"
          />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            3. Kelola Komitmen Kualitas Kami (4 Pilar)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((item, idx) => (
            <div
              key={item.icon || idx}
              className="min-w-0 p-4 sm:p-5 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-3"
            >
              <div className="flex items-center gap-2">
                <IconPillarBadge
                  iconKey={item.icon}
                  className="w-4 h-4 text-[#B45309] shrink-0"
                />
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0810]">
                  Pilar ke-{idx + 1} ({item.icon || "pilar"})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1">
                    Judul Pilar (ID)
                  </label>
                  <input
                    type="text"
                    value={item.title || ""}
                    onChange={(e) =>
                      handleFeatureFieldChange(idx, "title", e.target.value)
                    }
                    className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1">
                    Judul Pilar (EN)
                  </label>
                  <input
                    type="text"
                    value={item.title_en || ""}
                    onChange={(e) =>
                      handleManualFeatureEnChange(
                        idx,
                        "title_en",
                        `feature_${idx}_title_en`,
                        e.target.value
                      )
                    }
                    className="w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-semibold text-[#231914] focus:outline-none focus:border-[#4A0810] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1">
                    Deskripsi (ID)
                  </label>
                  <textarea
                    rows={3}
                    value={item.desc || ""}
                    onChange={(e) =>
                      handleFeatureFieldChange(idx, "desc", e.target.value)
                    }
                    className="w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs leading-relaxed text-[#231914] focus:outline-none focus:border-[#4A0810] resize-none transition-colors"
                  />
                </div>
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1">
                    Deskripsi (EN)
                  </label>
                  <textarea
                    rows={3}
                    value={item.desc_en || ""}
                    onChange={(e) =>
                      handleManualFeatureEnChange(
                        idx,
                        "desc_en",
                        `feature_${idx}_desc_en`,
                        e.target.value
                      )
                    }
                    className="w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs leading-relaxed text-[#231914] focus:outline-none focus:border-[#4A0810] resize-none transition-colors"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
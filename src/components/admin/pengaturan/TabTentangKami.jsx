// src/components/admin/pengaturan/TabTentangKami.jsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import SettingsImageField from "./SettingsImageField";

const LIVE_DEBOUNCE_MS = 650;
const TRANSLATE_TIMEOUT_MS = 7000;
const liveTranslateCache = new Map();

const LABEL_ID_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5";
const LABEL_EN_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-[#B45309] mb-1.5";
const INPUT_ID_CLASS =
  "w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors";
const INPUT_EN_CLASS =
  "w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors";
const TEXTAREA_ID_CLASS =
  "w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors";
const TEXTAREA_EN_CLASS =
  "w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors";
const CARD_INPUT_ID_CLASS =
  "w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors";
const CARD_INPUT_EN_CLASS =
  "w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors";
const CARD_TEXTAREA_ID_CLASS =
  "w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors resize-none";
const CARD_TEXTAREA_EN_CLASS =
  "w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3 py-2 text-xs leading-relaxed text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors resize-none";

function IconStoryBook({ className = "w-5 h-5" }) {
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
      <path d="M8.5 8h7M8.5 11.5h5.5" />
    </svg>
  );
}

function IconChartPulse({ className = "w-5 h-5" }) {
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
      <path d="M4 19.5h16" strokeWidth="1.8" />
      <rect
        x="6"
        y="11"
        width="3"
        height="8.5"
        rx="1"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <rect
        x="11"
        y="7"
        width="3"
        height="12.5"
        rx="1"
        fill="currentColor"
        fillOpacity="0.16"
      />
      <rect
        x="16"
        y="4.5"
        width="3"
        height="15"
        rx="1"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </svg>
  );
}

function IconMilestonePin({ className = "w-5 h-5" }) {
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
      <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.14" />
      <path d="M12 7.5v5l3 2" />
    </svg>
  );
}

function IconCompassStar({ className = "w-5 h-5" }) {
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
        d="m12 3.5 2.5 5.4 5.9.8-4.3 4.1 1 5.9-5.1-2.8-5.1 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
    </svg>
  );
}

function IconPlusAdd({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function IconTrashRemove({ className = "w-4 h-4" }) {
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
      <path d="M4.5 7h15M9.5 7V5h5v2M7.5 7l.8 12.5h7.4L16.5 7" />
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

export default function TabTentangKami({
  form = {},
  uploadingField,
  onChange,
  onBatchChange,
  onUpload,
  onArrayChange,
  onAddArrayItem,
  onRemoveArrayItem,
}) {
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translateStatus, setTranslateStatus] = useState(null);

  const manualEnKeysRef = useRef(new Set());
  const lastAutoSourceRef = useRef(new Map());
  const abortControllerRef = useRef(null);
  const latestFormRef = useRef(form);
  latestFormRef.current = form;

  const statsItems = Array.isArray(form.stats_items) ? form.stats_items : [];
  const timelineItems = Array.isArray(form.timeline) ? form.timeline : [];
  const pilarItems = Array.isArray(form.pilar_misi) ? form.pilar_misi : [];
  const nilaiItems = Array.isArray(form.nilai_items) ? form.nilai_items : [];

  const commitUpdates = useCallback(
    (updates) => {
      if (!updates || Object.keys(updates).length === 0) return;

      if (typeof onBatchChange === "function") {
        onBatchChange(updates);
      } else if (typeof onChange === "function") {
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
      if (liveTranslateCache.has(clean)) {
        results.set(item.enKey, liveTranslateCache.get(clean));
      } else {
        uncached.push({ ...item, text: clean });
      }
    });

    if (uncached.length === 0) {
      return results;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = setTimeout(
      () => controller.abort(),
      TRANSLATE_TIMEOUT_MS
    );

    try {
      const fieldsPayload = {};
      uncached.forEach((entry, idx) => {
        fieldsPayload[`f_${idx}`] = entry.text;
      });

      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          sourceLang: "id",
          targetLang: "en",
          fields: fieldsPayload,
        }),
      });

      const data = await res.json().catch(() => ({}));
      const tr = extractTranslatedMap(data);

      if (!res.ok || data?.success === false || !tr) {
        throw new Error(data?.error || "Gagal menerjemahkan teks.");
      }

      uncached.forEach((entry, idx) => {
        const translatedText = tr[`f_${idx}`];
        if (typeof translatedText === "string" && translatedText !== "") {
          liveTranslateCache.set(entry.text, translatedText);
          results.set(entry.enKey, translatedText);
        }
      });

      return results;
    } finally {
      clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  }, []);

  const buildTranslatedPayload = useCallback(
    (currentForm, translatedMap, { forceAll = false } = {}) => {
      const updates = {};
      const curStats = Array.isArray(currentForm.stats_items)
        ? currentForm.stats_items
        : [];
      const curTimeline = Array.isArray(currentForm.timeline)
        ? currentForm.timeline
        : [];
      const curPilar = Array.isArray(currentForm.pilar_misi)
        ? currentForm.pilar_misi
        : [];
      const curNilai = Array.isArray(currentForm.nilai_items)
        ? currentForm.nilai_items
        : [];

      const topPairs = [
        ["subtitle", "subtitle_en"],
        ["photo_badge", "photo_badge_en"],
        ["title", "title_en"],
        ["description", "description_en"],
        ["vision_text", "vision_text_en"],
        ["photo_quote", "photo_quote_en"],
      ];

      topPairs.forEach(([idKey, enKey]) => {
        if (!translatedMap.has(enKey)) return;
        const canUpdate = forceAll || !manualEnKeysRef.current.has(enKey);
        if (canUpdate) {
          updates[enKey] = translatedMap.get(enKey);
          lastAutoSourceRef.current.set(
            idKey,
            String(currentForm[idKey] || "").trim()
          );
        }
      });

      if (curStats.length > 0) {
        let statsChanged = false;
        const nextStats = curStats.map((stat, idx) => {
          let nextStat = { ...stat };
          [
            ["label", "label_en"],
            ["desc", "desc_en"],
          ].forEach(([fieldId, fieldEn]) => {
            const trackId = `stats_${idx}_${fieldId}`;
            const trackEn = `stats_${idx}_${fieldEn}`;
            if (
              translatedMap.has(trackEn) &&
              (forceAll || !manualEnKeysRef.current.has(trackEn))
            ) {
              nextStat[fieldEn] = translatedMap.get(trackEn);
              lastAutoSourceRef.current.set(
                trackId,
                String(stat?.[fieldId] || "").trim()
              );
              statsChanged = true;
            }
          });
          return nextStat;
        });
        if (statsChanged) updates.stats_items = nextStats;
      }

      if (curTimeline.length > 0) {
        let timelineChanged = false;
        const nextTimeline = curTimeline.map((item, idx) => {
          let nextItem = { ...item };
          [
            ["year", "year_en"],
            ["title", "title_en"],
            ["desc", "desc_en"],
          ].forEach(([fieldId, fieldEn]) => {
            const trackId = `timeline_${idx}_${fieldId}`;
            const trackEn = `timeline_${idx}_${fieldEn}`;
            if (
              translatedMap.has(trackEn) &&
              (forceAll || !manualEnKeysRef.current.has(trackEn))
            ) {
              nextItem[fieldEn] = translatedMap.get(trackEn);
              lastAutoSourceRef.current.set(
                trackId,
                String(item?.[fieldId] || "").trim()
              );
              timelineChanged = true;
            }
          });
          return nextItem;
        });
        if (timelineChanged) updates.timeline = nextTimeline;
      }

      if (curPilar.length > 0) {
        let pilarChanged = false;
        const nextPilar = curPilar.map((pilar, idx) => {
          let nextItem = { ...pilar };
          [
            ["title", "title_en"],
            ["desc", "desc_en"],
          ].forEach(([fieldId, fieldEn]) => {
            const trackId = `pilar_${idx}_${fieldId}`;
            const trackEn = `pilar_${idx}_${fieldEn}`;
            if (
              translatedMap.has(trackEn) &&
              (forceAll || !manualEnKeysRef.current.has(trackEn))
            ) {
              nextItem[fieldEn] = translatedMap.get(trackEn);
              lastAutoSourceRef.current.set(
                trackId,
                String(pilar?.[fieldId] || "").trim()
              );
              pilarChanged = true;
            }
          });
          return nextItem;
        });
        if (pilarChanged) updates.pilar_misi = nextPilar;
      }

      if (curNilai.length > 0) {
        let nilaiChanged = false;
        const nextNilai = curNilai.map((nilai, idx) => {
          let nextItem = { ...nilai };
          [
            ["title", "title_en"],
            ["desc", "desc_en"],
          ].forEach(([fieldId, fieldEn]) => {
            const trackId = `nilai_${idx}_${fieldId}`;
            const trackEn = `nilai_${idx}_${fieldEn}`;
            if (
              translatedMap.has(trackEn) &&
              (forceAll || !manualEnKeysRef.current.has(trackEn))
            ) {
              nextItem[fieldEn] = translatedMap.get(trackEn);
              lastAutoSourceRef.current.set(
                trackId,
                String(nilai?.[fieldId] || "").trim()
              );
              nilaiChanged = true;
            }
          });
          return nextItem;
        });
        if (nilaiChanged) updates.nilai_items = nextNilai;
      }

      return updates;
    },
    []
  );

  // Live auto-translate saat mengetik field Bahasa Indonesia
  useEffect(() => {
    if (!liveEnabled) return;

    const currentForm = latestFormRef.current || {};
    const changedPairs = [];

    const checkPair = (trackId, trackEn, rawIdText) => {
      const cleanId = typeof rawIdText === "string" ? rawIdText.trim() : "";
      const prevId = lastAutoSourceRef.current.get(trackId) ?? "";
      if (cleanId !== prevId && !manualEnKeysRef.current.has(trackEn)) {
        changedPairs.push({
          idKey: trackId,
          enKey: trackEn,
          text: cleanId,
        });
      }
    };

    checkPair("subtitle", "subtitle_en", currentForm.subtitle);
    checkPair("photo_badge", "photo_badge_en", currentForm.photo_badge);
    checkPair("title", "title_en", currentForm.title);
    checkPair("description", "description_en", currentForm.description);
    checkPair("vision_text", "vision_text_en", currentForm.vision_text);
    checkPair("photo_quote", "photo_quote_en", currentForm.photo_quote);

    statsItems.forEach((stat, idx) => {
      checkPair(`stats_${idx}_label`, `stats_${idx}_label_en`, stat?.label);
      checkPair(`stats_${idx}_desc`, `stats_${idx}_desc_en`, stat?.desc);
    });

    timelineItems.forEach((item, idx) => {
      checkPair(
        `timeline_${idx}_year`,
        `timeline_${idx}_year_en`,
        item?.year
      );
      checkPair(
        `timeline_${idx}_title`,
        `timeline_${idx}_title_en`,
        item?.title
      );
      checkPair(`timeline_${idx}_desc`, `timeline_${idx}_desc_en`, item?.desc);
    });

    pilarItems.forEach((pilar, idx) => {
      checkPair(
        `pilar_${idx}_title`,
        `pilar_${idx}_title_en`,
        pilar?.title
      );
      checkPair(`pilar_${idx}_desc`, `pilar_${idx}_desc_en`, pilar?.desc);
    });

    nilaiItems.forEach((nilai, idx) => {
      checkPair(
        `nilai_${idx}_title`,
        `nilai_${idx}_title_en`,
        nilai?.title
      );
      checkPair(`nilai_${idx}_desc`, `nilai_${idx}_desc_en`, nilai?.desc);
    });

    if (changedPairs.length === 0) return;

    const timer = setTimeout(async () => {
      setTranslating(true);
      try {
        const map = await requestTranslations(changedPairs);
        const updates = buildTranslatedPayload(
          latestFormRef.current || {},
          map,
          { forceAll: false }
        );
        commitUpdates(updates);
        setTranslateStatus({
          type: "success",
          text: "Terjemahan Inggris diperbarui otomatis saat mengetik. Klik Simpan Perubahan untuk menyimpan.",
        });
      } catch (err) {
        if (err?.name !== "AbortError") {
          setTranslateStatus({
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
    form.subtitle,
    form.photo_badge,
    form.title,
    form.description,
    form.vision_text,
    form.photo_quote,
    statsItems,
    timelineItems,
    pilarItems,
    nilaiItems,
    requestTranslations,
    buildTranslatedPayload,
    commitUpdates,
  ]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleManualEnChange = (trackEn, e) => {
    manualEnKeysRef.current.add(trackEn);
    if (typeof onChange === "function") {
      onChange(e);
    }
  };

  const handleManualArrayEnChange = (
    arrayName,
    idx,
    fieldEn,
    trackEn,
    value
  ) => {
    manualEnKeysRef.current.add(trackEn);
    if (typeof onArrayChange === "function") {
      onArrayChange(arrayName, idx, fieldEn, value);
    }
  };

  const handleTranslateAll = async () => {
    if (translating) return;
    manualEnKeysRef.current.clear();
    setTranslating(true);
    setTranslateStatus(null);

    try {
      const allPairs = [
        {
          idKey: "subtitle",
          enKey: "subtitle_en",
          text: form.subtitle || "",
        },
        {
          idKey: "photo_badge",
          enKey: "photo_badge_en",
          text: form.photo_badge || "",
        },
        { idKey: "title", enKey: "title_en", text: form.title || "" },
        {
          idKey: "description",
          enKey: "description_en",
          text: form.description || "",
        },
        {
          idKey: "vision_text",
          enKey: "vision_text_en",
          text: form.vision_text || "",
        },
        {
          idKey: "photo_quote",
          enKey: "photo_quote_en",
          text: form.photo_quote || "",
        },
      ];

      statsItems.forEach((stat, idx) => {
        allPairs.push({
          idKey: `stats_${idx}_label`,
          enKey: `stats_${idx}_label_en`,
          text: stat?.label || "",
        });
        allPairs.push({
          idKey: `stats_${idx}_desc`,
          enKey: `stats_${idx}_desc_en`,
          text: stat?.desc || "",
        });
      });

      timelineItems.forEach((item, idx) => {
        allPairs.push({
          idKey: `timeline_${idx}_year`,
          enKey: `timeline_${idx}_year_en`,
          text: item?.year || "",
        });
        allPairs.push({
          idKey: `timeline_${idx}_title`,
          enKey: `timeline_${idx}_title_en`,
          text: item?.title || "",
        });
        allPairs.push({
          idKey: `timeline_${idx}_desc`,
          enKey: `timeline_${idx}_desc_en`,
          text: item?.desc || "",
        });
      });

      pilarItems.forEach((pilar, idx) => {
        allPairs.push({
          idKey: `pilar_${idx}_title`,
          enKey: `pilar_${idx}_title_en`,
          text: pilar?.title || "",
        });
        allPairs.push({
          idKey: `pilar_${idx}_desc`,
          enKey: `pilar_${idx}_desc_en`,
          text: pilar?.desc || "",
        });
      });

      nilaiItems.forEach((nilai, idx) => {
        allPairs.push({
          idKey: `nilai_${idx}_title`,
          enKey: `nilai_${idx}_title_en`,
          text: nilai?.title || "",
        });
        allPairs.push({
          idKey: `nilai_${idx}_desc`,
          enKey: `nilai_${idx}_desc_en`,
          text: nilai?.desc || "",
        });
      });

      const nonEmpty = allPairs.filter((p) => p.text.trim() !== "");
      if (nonEmpty.length === 0) {
        setTranslateStatus({
          type: "error",
          text: "Tidak ada teks bahasa Indonesia yang bisa diterjemahkan.",
        });
        return;
      }

      const map = await requestTranslations(nonEmpty);
      const updates = buildTranslatedPayload(latestFormRef.current || {}, map, {
        forceAll: true,
      });
      commitUpdates(updates);

      setTranslateStatus({
        type: "success",
        text: "Seluruh konten Tentang Kami berhasil diterjemahkan ulang ke bahasa Inggris! Klik Simpan Perubahan untuk menyimpan.",
      });
    } catch (err) {
      if (err?.name === "AbortError") {
        setTranslateStatus({
          type: "error",
          text: "Terjemahan terlalu lama (timeout). Silakan coba lagi.",
        });
      } else {
        setTranslateStatus({
          type: "error",
          text: err?.message || "Terjadi kesalahan saat menerjemahkan.",
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="min-w-0 space-y-8 font-['Plus_Jakarta_Sans',sans-serif] text-[#231914] overflow-x-hidden">
      {/* Toolbar Live Translate Bahasa Inggris */}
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
            onClick={handleTranslateAll}
            disabled={translating}
            className="inline-flex items-center justify-center gap-2 min-h-11 bg-[#4A0810] hover:bg-[#32040A] disabled:opacity-60 text-white font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap transition-colors cursor-pointer flex-1 sm:flex-initial"
          >
            <IconTranslate className="w-4 h-4 text-amber-200 shrink-0" />
            <span>Terjemah Ulang Semua</span>
          </button>
        </div>
      </div>

      {translateStatus && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] ${
            translateStatus.type === "success"
              ? "bg-[#FFFFFF] border-[#B45309] text-[#231914]"
              : "bg-rose-50/95 border-rose-200 text-rose-900"
          }`}
        >
          {translateStatus.text}
        </div>
      )}

      {/* 1. Profil Utama & Foto Usaha */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconStoryBook className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            1. Profil Utama &amp; Foto Usaha
          </h2>
        </div>

        <SettingsImageField
          label="Foto Utama Tentang Kami"
          name="about_image"
          value={form.about_image}
          placeholder="/foto-depan.jpeg atau link gambar Google Drive"
          uploadingField={uploadingField}
          onChange={onChange}
          onUpload={onUpload}
        />

        {/* Subjudul / Badge Atas (ID kiri | EN kanan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>Subjudul / Badge Atas (ID)</label>
            <input
              type="text"
              name="subtitle"
              value={form.subtitle || ""}
              onChange={onChange}
              placeholder="★ EST. 1998 ★ TENTANG SURYA SNACK"
              className={INPUT_ID_CLASS}
            />
          </div>
          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>Subjudul / Badge Atas (EN)</label>
            <input
              type="text"
              name="subtitle_en"
              value={form.subtitle_en || ""}
              onChange={(e) => handleManualEnChange("subtitle_en", e)}
              placeholder="★ EST. 1998 ★ ABOUT SURYA SNACK"
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>

        {/* Badge Pada Foto (ID kiri | EN kanan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>Badge Pada Foto (ID)</label>
            <input
              type="text"
              name="photo_badge"
              value={form.photo_badge || ""}
              onChange={onChange}
              placeholder="SEJAK 1998"
              className={INPUT_ID_CLASS}
            />
          </div>
          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>Badge Pada Foto (EN)</label>
            <input
              type="text"
              name="photo_badge_en"
              value={form.photo_badge_en || ""}
              onChange={(e) => handleManualEnChange("photo_badge_en", e)}
              placeholder="SINCE 1998"
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>

        {/* Judul Utama Tentang Kami (ID kiri | EN kanan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>Judul Utama Tentang Kami (ID)</label>
            <input
              type="text"
              name="title"
              value={form.title || ""}
              onChange={onChange}
              className={INPUT_ID_CLASS}
            />
          </div>
          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>Judul Utama Tentang Kami (EN)</label>
            <input
              type="text"
              name="title_en"
              value={form.title_en || ""}
              onChange={(e) => handleManualEnChange("title_en", e)}
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>

        {/* Deskripsi Cerita Usaha (ID kiri | EN kanan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>Deskripsi Cerita Usaha (ID)</label>
            <textarea
              rows={3}
              name="description"
              value={form.description || ""}
              onChange={onChange}
              className={TEXTAREA_ID_CLASS}
            />
          </div>
          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>Deskripsi Cerita Usaha (EN)</label>
            <textarea
              rows={3}
              name="description_en"
              value={form.description_en || ""}
              onChange={(e) => handleManualEnChange("description_en", e)}
              className={TEXTAREA_EN_CLASS}
            />
          </div>
        </div>

        {/* Visi Usaha (ID kiri | EN kanan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>Visi Usaha (ID)</label>
            <textarea
              rows={3}
              name="vision_text"
              value={form.vision_text || ""}
              onChange={onChange}
              className={TEXTAREA_ID_CLASS}
            />
          </div>
          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>Visi Usaha (EN)</label>
            <textarea
              rows={3}
              name="vision_text_en"
              value={form.vision_text_en || ""}
              onChange={(e) => handleManualEnChange("vision_text_en", e)}
              className={TEXTAREA_EN_CLASS}
            />
          </div>
        </div>

        {/* Kutipan / Caption Foto (ID kiri | EN kanan) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>Kutipan / Caption Foto (ID)</label>
            <input
              type="text"
              name="photo_quote"
              value={form.photo_quote || ""}
              onChange={onChange}
              className={INPUT_ID_CLASS}
            />
          </div>
          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>Kutipan / Caption Foto (EN)</label>
            <input
              type="text"
              name="photo_quote_en"
              value={form.photo_quote_en || ""}
              onChange={(e) => handleManualEnChange("photo_quote_en", e)}
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>
      </div>

      {/* 2. Statistik Singkat */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6D7BE] pb-3">
          <div className="flex items-center gap-2.5">
            <IconChartPulse className="w-5 h-5 text-[#B45309] shrink-0" />
            <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
              2. Statistik Singkat ({statsItems.length})
            </h2>
          </div>

          {typeof onAddArrayItem === "function" && (
            <button
              type="button"
              onClick={() =>
                onAddArrayItem("stats_items", {
                  label: "STATISTIK BARU",
                  label_en: "NEW STATISTIC",
                  value: "100%",
                  desc: "Keterangan singkat statistik.",
                  desc_en: "Short statistic description.",
                  tone: "light",
                })
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap cursor-pointer transition-colors w-full sm:w-auto shrink-0"
            >
              <IconPlusAdd className="w-3.5 h-3.5 text-amber-200" />
              <span>Tambah Statistik</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {statsItems.map((stat, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-3 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0810]">
                  Kartu #{idx + 1}
                </span>
                {typeof onRemoveArrayItem === "function" && (
                  <button
                    type="button"
                    onClick={() => onRemoveArrayItem("stats_items", idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
                  >
                    <IconTrashRemove className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>

              {/* Label (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Label (ID)</label>
                  <input
                    type="text"
                    value={stat.label || ""}
                    onChange={(e) =>
                      onArrayChange("stats_items", idx, "label", e.target.value)
                    }
                    className={CARD_INPUT_ID_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Label (EN)</label>
                  <input
                    type="text"
                    value={stat.label_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "stats_items",
                        idx,
                        "label_en",
                        `stats_${idx}_label_en`,
                        e.target.value
                      )
                    }
                    className={CARD_INPUT_EN_CLASS}
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label className={LABEL_ID_CLASS}>Nilai / Angka</label>
                <input
                  type="text"
                  value={stat.value || ""}
                  onChange={(e) =>
                    onArrayChange("stats_items", idx, "value", e.target.value)
                  }
                  className={CARD_INPUT_EN_CLASS}
                />
              </div>

              {/* Keterangan (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Keterangan (ID)</label>
                  <input
                    type="text"
                    value={stat.desc || ""}
                    onChange={(e) =>
                      onArrayChange("stats_items", idx, "desc", e.target.value)
                    }
                    className={CARD_INPUT_ID_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Keterangan (EN)</label>
                  <input
                    type="text"
                    value={stat.desc_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "stats_items",
                        idx,
                        "desc_en",
                        `stats_${idx}_desc_en`,
                        e.target.value
                      )
                    }
                    className={CARD_INPUT_EN_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Jejak Langkah / Timeline */}
      <div className="min-w-0 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6D7BE] pb-3">
          <div className="flex items-center gap-2.5">
            <IconMilestonePin className="w-5 h-5 text-[#B45309] shrink-0" />
            <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
              3. Jejak Langkah Perjalanan ({timelineItems.length})
            </h2>
          </div>

          {typeof onAddArrayItem === "function" && (
            <button
              type="button"
              onClick={() =>
                onAddArrayItem("timeline", {
                  year: "BARU",
                  year_en: "NEW",
                  title: "Tahap Baru",
                  title_en: "New Milestone",
                  desc: "Deskripsi perjalanan usaha.",
                  desc_en: "Business journey description.",
                })
              }
              className="inline-flex items-center justify-center gap-1.5 min-h-11 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap cursor-pointer transition-colors w-full sm:w-auto shrink-0"
            >
              <IconPlusAdd className="w-3.5 h-3.5 text-amber-200" />
              <span>Tambah Jejak</span>
            </button>
          )}
        </div>

        <div className="space-y-3.5">
          {timelineItems.map((item, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-3 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0810]">
                  Langkah #{idx + 1}
                </span>
                {typeof onRemoveArrayItem === "function" && (
                  <button
                    type="button"
                    onClick={() => onRemoveArrayItem("timeline", idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 hover:text-rose-900 cursor-pointer"
                  >
                    <IconTrashRemove className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>

              {/* Tahun / Periode (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Tahun / Periode (ID)</label>
                  <input
                    type="text"
                    value={item.year || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "year", e.target.value)
                    }
                    className={CARD_INPUT_ID_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Tahun / Periode (EN)</label>
                  <input
                    type="text"
                    value={item.year_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "timeline",
                        idx,
                        "year_en",
                        `timeline_${idx}_year_en`,
                        e.target.value
                      )
                    }
                    className={CARD_INPUT_EN_CLASS}
                  />
                </div>
              </div>

              {/* Judul Tahap (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Judul Tahap (ID)</label>
                  <input
                    type="text"
                    value={item.title || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "title", e.target.value)
                    }
                    className={CARD_INPUT_ID_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Judul Tahap (EN)</label>
                  <input
                    type="text"
                    value={item.title_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "timeline",
                        idx,
                        "title_en",
                        `timeline_${idx}_title_en`,
                        e.target.value
                      )
                    }
                    className={CARD_INPUT_EN_CLASS}
                  />
                </div>
              </div>

              {/* Deskripsi (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Deskripsi (ID)</label>
                  <textarea
                    rows={2}
                    value={item.desc || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "desc", e.target.value)
                    }
                    className={CARD_TEXTAREA_ID_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Deskripsi (EN)</label>
                  <textarea
                    rows={2}
                    value={item.desc_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "timeline",
                        idx,
                        "desc_en",
                        `timeline_${idx}_desc_en`,
                        e.target.value
                      )
                    }
                    className={CARD_TEXTAREA_EN_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Pilar Misi & Nilai Inti */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconCompassStar className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            4. Pilar Misi ({pilarItems.length}) &amp; Nilai Inti (
            {nilaiItems.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pilarItems.map((pilar, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2.5 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0810]">
                Pilar Misi {pilar.num || `#${idx + 1}`}
              </p>

              {/* Judul Pilar (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Judul (ID)</label>
                  <input
                    type="text"
                    value={pilar.title || ""}
                    onChange={(e) =>
                      onArrayChange("pilar_misi", idx, "title", e.target.value)
                    }
                    className={CARD_INPUT_ID_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Judul (EN)</label>
                  <input
                    type="text"
                    value={pilar.title_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "pilar_misi",
                        idx,
                        "title_en",
                        `pilar_${idx}_title_en`,
                        e.target.value
                      )
                    }
                    className={CARD_INPUT_EN_CLASS}
                  />
                </div>
              </div>

              {/* Deskripsi Pilar (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Deskripsi (ID)</label>
                  <textarea
                    rows={2}
                    value={pilar.desc || ""}
                    onChange={(e) =>
                      onArrayChange("pilar_misi", idx, "desc", e.target.value)
                    }
                    className={CARD_TEXTAREA_ID_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Deskripsi (EN)</label>
                  <textarea
                    rows={2}
                    value={pilar.desc_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "pilar_misi",
                        idx,
                        "desc_en",
                        `pilar_${idx}_desc_en`,
                        e.target.value
                      )
                    }
                    className={CARD_TEXTAREA_EN_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {nilaiItems.map((nilai, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2.5 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B45309]">
                Nilai Inti #{idx + 1}
              </p>

              {/* Judul Nilai Inti (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Judul (ID)</label>
                  <input
                    type="text"
                    value={nilai.title || ""}
                    onChange={(e) =>
                      onArrayChange("nilai_items", idx, "title", e.target.value)
                    }
                    className={CARD_INPUT_ID_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Judul (EN)</label>
                  <input
                    type="text"
                    value={nilai.title_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "nilai_items",
                        idx,
                        "title_en",
                        `nilai_${idx}_title_en`,
                        e.target.value
                      )
                    }
                    className={CARD_INPUT_EN_CLASS}
                  />
                </div>
              </div>

              {/* Deskripsi Nilai Inti (ID kiri | EN kanan) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Deskripsi (ID)</label>
                  <textarea
                    rows={2}
                    value={nilai.desc || ""}
                    onChange={(e) =>
                      onArrayChange("nilai_items", idx, "desc", e.target.value)
                    }
                    className={CARD_TEXTAREA_ID_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Deskripsi (EN)</label>
                  <textarea
                    rows={2}
                    value={nilai.desc_en || ""}
                    onChange={(e) =>
                      handleManualArrayEnChange(
                        "nilai_items",
                        idx,
                        "desc_en",
                        `nilai_${idx}_desc_en`,
                        e.target.value
                      )
                    }
                    className={CARD_TEXTAREA_EN_CLASS}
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
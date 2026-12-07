// src/components/admin/pengaturan/TabKontak.jsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFloppyDisk, faSpinner } from "@fortawesome/free-solid-svg-icons";

const LIVE_DEBOUNCE_MS = 650;
const TRANSLATE_TIMEOUT_MS = 6000;
const translateCache = new Map();

const LABEL_ID_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6E5E53] mb-1.5";
const LABEL_EN_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-[#B45309] mb-1.5";
const INPUT_ID_CLASS =
  "w-full min-w-0 min-h-11 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors";
const INPUT_EN_CLASS =
  "w-full min-w-0 min-h-11 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors";
const TEXTAREA_ID_CLASS =
  "w-full min-w-0 bg-[#FAF7F2] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:bg-[#FFFFFF] focus:border-[#4A0810] transition-colors";
const TEXTAREA_EN_CLASS =
  "w-full min-w-0 bg-[#FFFFFF] border border-[#E6D7BE] rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed font-medium text-[#231914] placeholder:text-[#6E5E53]/50 focus:outline-none focus:border-[#4A0810] transition-colors";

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

function IconWhatsappAdmin({ className = "w-5 h-5" }) {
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

function IconMessageTemplate({ className = "w-5 h-5" }) {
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
        d="M4.5 6A2.5 2.5 0 0 1 7 3.5h10A2.5 2.5 0 0 1 19.5 6v8A2.5 2.5 0 0 1 17 16.5H9.5L5 20v-3.5A2.5 2.5 0 0 1 4.5 14V6Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M8 8.5h8M8 12h5.5" />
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

export default function TabKontak({
  form = {},
  onChange,
  onBatchChange,
  saving = false,
  onSave,
}) {
  const [liveEnabled, setLiveEnabled] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [translateMsg, setTranslateMsg] = useState(null);

  const manualEnRef = useRef(false);
  const lastAutoSourceRef = useRef("");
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

  const requestMessageTranslation = useCallback(async (rawText) => {
    const clean = typeof rawText === "string" ? rawText.trim() : "";
    if (!clean) return "";

    if (translateCache.has(clean)) {
      return translateCache.get(clean);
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
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          sourceLang: "id",
          targetLang: "en",
          fields: {
            whatsapp_message_en: clean,
          },
        }),
      });

      const result = await response.json().catch(() => ({}));
      const tr = extractTranslatedMap(result);

      if (!response.ok || result?.success === false || !tr) {
        throw new Error(
          result?.error || "Gagal menerjemahkan template pesan WhatsApp."
        );
      }

      const translatedText =
        tr.whatsapp_message_en ?? Object.values(tr)[0] ?? "";
      if (typeof translatedText === "string" && translatedText !== "") {
        translateCache.set(clean, translatedText);
      }
      return translatedText;
    } finally {
      clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, []);

  // Live auto-translate saat mengetik template pesan Bahasa Indonesia
  useEffect(() => {
    if (!liveEnabled) return;

    const currentMessage =
      typeof latestFormRef.current?.whatsapp_message === "string"
        ? latestFormRef.current.whatsapp_message.trim()
        : "";

    if (
      currentMessage === lastAutoSourceRef.current ||
      manualEnRef.current
    ) {
      return;
    }

    const timer = setTimeout(async () => {
      setTranslating(true);
      try {
        const translatedText = await requestMessageTranslation(currentMessage);
        lastAutoSourceRef.current = currentMessage;
        commitUpdates({ whatsapp_message_en: translatedText });
        setTranslateMsg({
          type: "success",
          text: "Terjemahan Inggris template pesan diperbarui otomatis saat mengetik. Klik Simpan Pengaturan untuk menyimpan.",
        });
      } catch (err) {
        if (err?.name !== "AbortError") {
          setTranslateMsg({
            type: "error",
            text:
              err?.message || "Gagal menerjemahkan otomatis saat mengetik.",
          });
        }
      } finally {
        setTranslating(false);
      }
    }, LIVE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [liveEnabled, form.whatsapp_message, requestMessageTranslation, commitUpdates]);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, []);

  const handleManualEnChange = (e) => {
    manualEnRef.current = true;
    if (typeof onChange === "function") {
      onChange(e);
    }
  };

  const handleRetranslateMessage = async () => {
    if (translating) return;
    manualEnRef.current = false;
    setTranslating(true);
    setTranslateMsg(null);

    try {
      const currentMessage =
        typeof latestFormRef.current?.whatsapp_message === "string"
          ? latestFormRef.current.whatsapp_message
          : "";

      if (!currentMessage.trim()) {
        setTranslateMsg({
          type: "error",
          text: "Isi dulu template pesan Bahasa Indonesia sebelum menerjemahkan.",
        });
        return;
      }

      const translatedText = await requestMessageTranslation(currentMessage);
      lastAutoSourceRef.current = currentMessage.trim();
      commitUpdates({ whatsapp_message_en: translatedText });

      setTranslateMsg({
        type: "success",
        text: "Template pesan WhatsApp berhasil diterjemahkan ulang ke bahasa Inggris! Klik Simpan Pengaturan untuk menyimpan.",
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
          text: err?.message || "Terjadi kesalahan saat menerjemahkan.",
        });
      }
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="min-w-0 space-y-8 font-['Plus_Jakarta_Sans',sans-serif] text-[#231914] overflow-x-hidden">
      {/* Toolbar Live Auto-Translate */}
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
            Setiap kali template pesan Bahasa Indonesia diketik, versi Bahasa Inggris otomatis terisi setelah jeda ketik singkat.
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
            onClick={handleRetranslateMessage}
            disabled={translating}
            className="inline-flex items-center justify-center gap-2 min-h-11 bg-[#4A0810] hover:bg-[#32040A] disabled:opacity-60 text-white font-semibold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] whitespace-nowrap transition-colors cursor-pointer flex-1 sm:flex-initial"
          >
            <IconTranslate className="w-4 h-4 text-amber-200 shrink-0" />
            <span>Terjemah Ulang</span>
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

      {/* 1. Kontak WhatsApp Admin */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconWhatsappAdmin className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            1. Kontak WhatsApp Admin
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]">
            <label className={LABEL_ID_CLASS}>
              Nomor WhatsApp Utama (Admin 1)
            </label>
            <input
              type="text"
              name="whatsapp_number"
              value={form.whatsapp_number || ""}
              onChange={(e) => {
                onChange?.(e);
                onBatchChange?.({ whatsapp1: e.target.value });
              }}
              placeholder="089509604700"
              className={INPUT_EN_CLASS}
            />
          </div>

          <div className="min-w-0 p-4 bg-[#FAF7F2] border border-[#E6D7BE] rounded-[20px] space-y-2 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]">
            <label className={LABEL_ID_CLASS}>
              Nomor WhatsApp Cadangan (Admin 2)
            </label>
            <input
              type="text"
              name="whatsapp_number_2"
              value={form.whatsapp_number_2 || ""}
              onChange={(e) => {
                onChange?.(e);
                onBatchChange?.({ whatsapp2: e.target.value });
              }}
              placeholder="08xxxxxxxxxx"
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>
      </div>

      {/* 2. Template Pesan Otomatis WhatsApp */}
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E6D7BE] pb-3">
          <IconMessageTemplate className="w-5 h-5 text-[#B45309] shrink-0" />
          <h2 className="font-['Cormorant_Garamond',serif] text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#4A0810]">
            2. Template Pesan Otomatis WhatsApp
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label className={LABEL_ID_CLASS}>
              Template Pesan Otomatis (ID)
            </label>
            <textarea
              rows={3}
              name="whatsapp_message"
              value={form.whatsapp_message || ""}
              onChange={onChange}
              placeholder="Halo Admin Surya Snack, saya ingin bertanya tentang produk oleh-oleh."
              className={TEXTAREA_ID_CLASS}
            />
          </div>

          <div className="min-w-0">
            <label className={LABEL_EN_CLASS}>
              Template Pesan Otomatis (EN)
            </label>
            <textarea
              rows={3}
              name="whatsapp_message_en"
              value={form.whatsapp_message_en || ""}
              onChange={handleManualEnChange}
              placeholder="Hello Surya Snack Admin, I would like to ask about traditional snacks and souvenirs."
              className={TEXTAREA_EN_CLASS}
            />
          </div>
        </div>
      </div>

      {typeof onSave === "function" && (
        <div className="pt-2 flex justify-stretch sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={onSave}
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] disabled:opacity-60 text-white font-semibold uppercase tracking-[0.12em] px-6 py-3 rounded-xl text-[11px] transition-colors cursor-pointer"
          >
            {saving ? (
              <FontAwesomeIcon
                icon={faSpinner}
                className="w-3.5 h-3.5 animate-spin text-amber-200"
              />
            ) : (
              <FontAwesomeIcon
                icon={faFloppyDisk}
                className="w-3.5 h-3.5 text-amber-200"
              />
            )}
            <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
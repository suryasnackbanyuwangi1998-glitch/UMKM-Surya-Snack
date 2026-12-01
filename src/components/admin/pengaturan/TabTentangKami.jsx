// src/components/admin/pengaturan/TabTentangKami.jsx
"use client";

import React, { useState } from "react";
import SettingsImageField from "./SettingsImageField";

const LABEL_ID_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5";
const LABEL_EN_CLASS =
  "block text-[11px] font-bold uppercase tracking-[0.12em] text-[#8C5613] mb-1.5";
const INPUT_ID_CLASS =
  "w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition";
const INPUT_EN_CLASS =
  "w-full min-w-0 bg-white border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] focus:outline-none focus:border-[#4A0810] transition";
const TEXTAREA_ID_CLASS =
  "w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231B16] focus:outline-none focus:bg-white focus:border-[#4A0810] transition";
const TEXTAREA_EN_CLASS =
  "w-full min-w-0 bg-white border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231B16] focus:outline-none focus:border-[#4A0810] transition";
const CARD_INPUT_CLASS =
  "w-full min-w-0 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs font-medium text-[#231B16] focus:outline-none focus:border-[#4A0810] transition";
const CARD_TEXTAREA_CLASS =
  "w-full min-w-0 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs leading-relaxed text-[#231B16] focus:outline-none focus:border-[#4A0810] transition resize-none";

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

function IconTranslate({ className = "w-4 h-4" }) {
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
      <path d="m5 8 6 6" />
      <path d="m4 14 6-6 2-3" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="m22 22-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  );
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
  const [translating, setTranslating] = useState(false);
  const [translateStatus, setTranslateStatus] = useState(null);

  const statsItems = Array.isArray(form.stats_items) ? form.stats_items : [];
  const timelineItems = Array.isArray(form.timeline) ? form.timeline : [];
  const pilarItems = Array.isArray(form.pilar_misi) ? form.pilar_misi : [];
  const nilaiItems = Array.isArray(form.nilai_items) ? form.nilai_items : [];

  const handleTranslateAll = async () => {
    if (translating) return;
    setTranslating(true);
    setTranslateStatus(null);

    try {
      const fieldsToSend = {};
      const keyMap = [];

      const pushField = (idKey, text) => {
        if (typeof text === "string" && text.trim() !== "") {
          const slot = `t_${keyMap.length}`;
          fieldsToSend[slot] = text.trim();
          keyMap.push({ idKey, slot });
        }
      };

      pushField("subtitle_en", form.subtitle);
      pushField("photo_badge_en", form.photo_badge);
      pushField("title_en", form.title);
      pushField("description_en", form.description);
      pushField("vision_text_en", form.vision_text);
      pushField("photo_quote_en", form.photo_quote);

      statsItems.forEach((stat, idx) => {
        pushField(`stats_${idx}_label_en`, stat?.label);
        pushField(`stats_${idx}_desc_en`, stat?.desc);
      });

      timelineItems.forEach((item, idx) => {
        pushField(`timeline_${idx}_year_en`, item?.year);
        pushField(`timeline_${idx}_title_en`, item?.title);
        pushField(`timeline_${idx}_desc_en`, item?.desc);
      });

      pilarItems.forEach((pilar, idx) => {
        pushField(`pilar_${idx}_title_en`, pilar?.title);
        pushField(`pilar_${idx}_desc_en`, pilar?.desc);
      });

      nilaiItems.forEach((nilai, idx) => {
        pushField(`nilai_${idx}_title_en`, nilai?.title);
        pushField(`nilai_${idx}_desc_en`, nilai?.desc);
      });

      if (keyMap.length === 0) {
        setTranslateStatus({
          type: "error",
          text: "Tidak ada teks bahasa Indonesia yang bisa diterjemahkan.",
        });
        return;
      }

      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: fieldsToSend,
          sourceLang: "id",
          targetLang: "en",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success || !data?.translated) {
        throw new Error(
          data?.error || data?.message || "Gagal menerjemahkan konten Tentang Kami."
        );
      }

      const tr = data.translated;
      const lookup = {};
      keyMap.forEach(({ idKey, slot }) => {
        if (typeof tr[slot] === "string" && tr[slot].trim() !== "") {
          lookup[idKey] = tr[slot].trim();
        }
      });

      const updates = {
        subtitle_en: lookup.subtitle_en ?? form.subtitle_en ?? "",
        photo_badge_en: lookup.photo_badge_en ?? form.photo_badge_en ?? "",
        title_en: lookup.title_en ?? form.title_en ?? "",
        description_en: lookup.description_en ?? form.description_en ?? "",
        vision_text_en: lookup.vision_text_en ?? form.vision_text_en ?? "",
        photo_quote_en: lookup.photo_quote_en ?? form.photo_quote_en ?? "",
        stats_items: statsItems.map((stat, idx) => ({
          ...stat,
          label_en:
            lookup[`stats_${idx}_label_en`] ?? stat?.label_en ?? stat?.label ?? "",
          desc_en:
            lookup[`stats_${idx}_desc_en`] ?? stat?.desc_en ?? stat?.desc ?? "",
        })),
        timeline: timelineItems.map((item, idx) => ({
          ...item,
          year_en:
            lookup[`timeline_${idx}_year_en`] ?? item?.year_en ?? item?.year ?? "",
          title_en:
            lookup[`timeline_${idx}_title_en`] ??
            item?.title_en ??
            item?.title ??
            "",
          desc_en:
            lookup[`timeline_${idx}_desc_en`] ?? item?.desc_en ?? item?.desc ?? "",
        })),
        pilar_misi: pilarItems.map((pilar, idx) => ({
          ...pilar,
          title_en:
            lookup[`pilar_${idx}_title_en`] ??
            pilar?.title_en ??
            pilar?.title ??
            "",
          desc_en:
            lookup[`pilar_${idx}_desc_en`] ?? pilar?.desc_en ?? pilar?.desc ?? "",
        })),
        nilai_items: nilaiItems.map((nilai, idx) => ({
          ...nilai,
          title_en:
            lookup[`nilai_${idx}_title_en`] ??
            nilai?.title_en ??
            nilai?.title ??
            "",
          desc_en:
            lookup[`nilai_${idx}_desc_en`] ?? nilai?.desc_en ?? nilai?.desc ?? "",
        })),
      };

      if (typeof onBatchChange === "function") {
        onBatchChange(updates);
      } else if (typeof onChange === "function") {
        Object.entries(updates).forEach(([name, value]) => {
          onChange({ target: { name, value } });
        });
      }

      setTranslateStatus({
        type: "success",
        text: "Terjemahan bahasa Inggris berhasil diperbarui! Klik Simpan Perubahan untuk menyimpan ke database.",
      });
    } catch (err) {
      console.error("Gagal menerjemahkan Tentang Kami:", err);
      setTranslateStatus({
        type: "error",
        text: err?.message || "Terjadi kesalahan saat menerjemahkan.",
      });
    } finally {
      setTranslating(false);
    }
  };

  return (
    <div className="space-y-8 font-sans antialiased text-[#231B16]">
      {/* Toolbar Terjemahan Bahasa Inggris */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF8F5] border border-stone-200/90 rounded-2xl p-4">
        <div className="space-y-1">
          <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#8C5613]">
            Terjemahan Bahasa Inggris (EN)
          </span>
          <p className="text-xs leading-relaxed text-[#6B5A4E]">
            Terjemahkan otomatis seluruh field Tentang Kami ke bahasa Inggris atau edit manual di kolom EN.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTranslateAll}
          disabled={translating}
          className="inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] disabled:opacity-60 text-amber-100 font-bold uppercase tracking-[0.12em] px-4 py-2.5 rounded-xl text-[11px] transition cursor-pointer shrink-0 w-full sm:w-auto"
        >
          <IconTranslate className="w-4 h-4 text-amber-300" />
          <span>{translating ? "Menerjemahkan..." : "Terjemah ke Inggris"}</span>
        </button>
      </div>

      {translateStatus && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-semibold ${
            translateStatus.type === "success"
              ? "bg-emerald-50/95 border-emerald-200 text-emerald-900"
              : "bg-rose-50/95 border-rose-200 text-rose-900"
          }`}
        >
          {translateStatus.text}
        </div>
      )}

      {/* 1. Profil Utama & Foto Usaha */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-200/80 pb-3">
          <IconStoryBook className="w-5 h-5 text-[#8C5613] shrink-0" />
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0 space-y-3">
            <div>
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
            <div>
              <label className={LABEL_EN_CLASS}>Subjudul / Badge Atas (EN)</label>
              <input
                type="text"
                name="subtitle_en"
                value={form.subtitle_en || ""}
                onChange={onChange}
                placeholder="★ EST. 1998 ★ ABOUT SURYA SNACK"
                className={INPUT_EN_CLASS}
              />
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            <div>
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
            <div>
              <label className={LABEL_EN_CLASS}>Badge Pada Foto (EN)</label>
              <input
                type="text"
                name="photo_badge_en"
                value={form.photo_badge_en || ""}
                onChange={onChange}
                placeholder="SINCE 1998"
                className={INPUT_EN_CLASS}
              />
            </div>
          </div>
        </div>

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
              onChange={onChange}
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0 space-y-3">
            <div>
              <label className={LABEL_ID_CLASS}>Deskripsi Cerita Usaha (ID)</label>
              <textarea
                rows={3}
                name="description"
                value={form.description || ""}
                onChange={onChange}
                className={TEXTAREA_ID_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_EN_CLASS}>Deskripsi Cerita Usaha (EN)</label>
              <textarea
                rows={3}
                name="description_en"
                value={form.description_en || ""}
                onChange={onChange}
                className={TEXTAREA_EN_CLASS}
              />
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            <div>
              <label className={LABEL_ID_CLASS}>Visi Usaha (ID)</label>
              <textarea
                rows={3}
                name="vision_text"
                value={form.vision_text || ""}
                onChange={onChange}
                className={TEXTAREA_ID_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_EN_CLASS}>Visi Usaha (EN)</label>
              <textarea
                rows={3}
                name="vision_text_en"
                value={form.vision_text_en || ""}
                onChange={onChange}
                className={TEXTAREA_EN_CLASS}
              />
            </div>
          </div>
        </div>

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
              onChange={onChange}
              className={INPUT_EN_CLASS}
            />
          </div>
        </div>
      </div>

      {/* 2. Statistik Singkat */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-3">
          <div className="flex items-center gap-2.5">
            <IconChartPulse className="w-5 h-5 text-[#8C5613] shrink-0" />
            <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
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
              className="inline-flex items-center justify-center gap-1.5 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] px-3.5 py-2 rounded-xl text-[11px] cursor-pointer transition w-full sm:w-auto shrink-0"
            >
              <IconPlusAdd className="w-3.5 h-3.5 text-amber-300" />
              <span>Tambah Statistik</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {statsItems.map((stat, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF8F5]/85 border border-stone-200/90 rounded-2xl space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3b0912]">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Label (ID)</label>
                  <input
                    type="text"
                    value={stat.label || ""}
                    onChange={(e) =>
                      onArrayChange("stats_items", idx, "label", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Label (EN)</label>
                  <input
                    type="text"
                    value={stat.label_en || ""}
                    onChange={(e) =>
                      onArrayChange("stats_items", idx, "label_en", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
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
                  className={CARD_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Keterangan (ID)</label>
                  <input
                    type="text"
                    value={stat.desc || ""}
                    onChange={(e) =>
                      onArrayChange("stats_items", idx, "desc", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Keterangan (EN)</label>
                  <input
                    type="text"
                    value={stat.desc_en || ""}
                    onChange={(e) =>
                      onArrayChange("stats_items", idx, "desc_en", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Jejak Langkah / Timeline */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-3">
          <div className="flex items-center gap-2.5">
            <IconMilestonePin className="w-5 h-5 text-[#8C5613] shrink-0" />
            <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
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
              className="inline-flex items-center justify-center gap-1.5 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] px-3.5 py-2 rounded-xl text-[11px] cursor-pointer transition w-full sm:w-auto shrink-0"
            >
              <IconPlusAdd className="w-3.5 h-3.5 text-amber-300" />
              <span>Tambah Jejak</span>
            </button>
          )}
        </div>

        <div className="space-y-3.5">
          {timelineItems.map((item, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF8F5]/85 border border-stone-200/90 rounded-2xl space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3b0912]">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Tahun / Periode (ID)</label>
                  <input
                    type="text"
                    value={item.year || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "year", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Tahun / Periode (EN)</label>
                  <input
                    type="text"
                    value={item.year_en || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "year_en", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Judul Tahap (ID)</label>
                  <input
                    type="text"
                    value={item.title || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "title", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Judul Tahap (EN)</label>
                  <input
                    type="text"
                    value={item.title_en || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "title_en", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className={LABEL_ID_CLASS}>Deskripsi (ID)</label>
                  <textarea
                    rows={2}
                    value={item.desc || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "desc", e.target.value)
                    }
                    className={CARD_TEXTAREA_CLASS}
                  />
                </div>
                <div className="min-w-0">
                  <label className={LABEL_EN_CLASS}>Deskripsi (EN)</label>
                  <textarea
                    rows={2}
                    value={item.desc_en || ""}
                    onChange={(e) =>
                      onArrayChange("timeline", idx, "desc_en", e.target.value)
                    }
                    className={CARD_TEXTAREA_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Pilar Misi & Nilai Inti */}
      <div className="space-y-4">
        <div className="flex items-center gap-2.5 border-b border-stone-200/80 pb-3">
          <IconCompassStar className="w-5 h-5 text-[#8C5613] shrink-0" />
          <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
            4. Pilar Misi ({pilarItems.length}) &amp; Nilai Inti ({nilaiItems.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pilarItems.map((pilar, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF8F5]/85 border border-stone-200/90 rounded-2xl space-y-2.5"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3b0912]">
                Pilar Misi {pilar.num || `#${idx + 1}`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Judul (ID)</label>
                  <input
                    type="text"
                    value={pilar.title || ""}
                    onChange={(e) =>
                      onArrayChange("pilar_misi", idx, "title", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Judul (EN)</label>
                  <input
                    type="text"
                    value={pilar.title_en || ""}
                    onChange={(e) =>
                      onArrayChange("pilar_misi", idx, "title_en", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Deskripsi (ID)</label>
                  <textarea
                    rows={2}
                    value={pilar.desc || ""}
                    onChange={(e) =>
                      onArrayChange("pilar_misi", idx, "desc", e.target.value)
                    }
                    className={CARD_TEXTAREA_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Deskripsi (EN)</label>
                  <textarea
                    rows={2}
                    value={pilar.desc_en || ""}
                    onChange={(e) =>
                      onArrayChange("pilar_misi", idx, "desc_en", e.target.value)
                    }
                    className={CARD_TEXTAREA_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {nilaiItems.map((nilai, idx) => (
            <div
              key={idx}
              className="min-w-0 p-4 bg-[#FAF8F5]/85 border border-stone-200/90 rounded-2xl space-y-2.5"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8C5613]">
                Nilai Inti #{idx + 1}
              </p>

              <div className="space-y-2.5">
                <div>
                  <label className={LABEL_ID_CLASS}>Judul (ID)</label>
                  <input
                    type="text"
                    value={nilai.title || ""}
                    onChange={(e) =>
                      onArrayChange("nilai_items", idx, "title", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Judul (EN)</label>
                  <input
                    type="text"
                    value={nilai.title_en || ""}
                    onChange={(e) =>
                      onArrayChange("nilai_items", idx, "title_en", e.target.value)
                    }
                    className={CARD_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_ID_CLASS}>Deskripsi (ID)</label>
                  <textarea
                    rows={2}
                    value={nilai.desc || ""}
                    onChange={(e) =>
                      onArrayChange("nilai_items", idx, "desc", e.target.value)
                    }
                    className={CARD_TEXTAREA_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_EN_CLASS}>Deskripsi (EN)</label>
                  <textarea
                    rows={2}
                    value={nilai.desc_en || ""}
                    onChange={(e) =>
                      onArrayChange("nilai_items", idx, "desc_en", e.target.value)
                    }
                    className={CARD_TEXTAREA_CLASS}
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
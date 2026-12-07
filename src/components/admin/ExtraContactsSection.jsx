// src/components/admin/ExtraContactsSection.jsx
"use client";

import React from "react";

function createExtraContactId() {
  return `kanal_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeExtraContacts(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => Boolean(item && typeof item === "object"))
    .map((item, idx) => ({
      id:
        typeof item.id === "string" && item.id
          ? item.id
          : `kanal_${Date.now()}_${idx}`,
      label: typeof item.label === "string" ? item.label : "",
      fieldLabel:
        typeof item.fieldLabel === "string"
          ? item.fieldLabel
          : "Username / Link / Info",
      value: typeof item.value === "string" ? item.value : "",
    }));
}

function IconLinkChannel({ className = "w-5 h-5" }) {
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

function IconPlusElegant({ className = "w-4 h-4" }) {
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

function IconSaveFloppy({ className = "w-4 h-4" }) {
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

function IconTrashSoft({ className = "w-4 h-4" }) {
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

export function ExtraContactCards({
  items = [],
  onChangeItems,
  onSaveExtraContacts,
  savingSection = null,
}) {
  const safeItems = Array.isArray(items) ? items : [];
  if (safeItems.length === 0) return null;

  const handleFieldChange = (id, key, value) => {
    onChangeItems((prev) =>
      (Array.isArray(prev) ? prev : []).map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      )
    );
  };

  const handleSaveCard = async (item) => {
    const nextList = safeItems.map((entry) =>
      entry.id === item.id
        ? {
            ...entry,
            label: (entry.label || "").trim() || "Kontak Tambahan",
            fieldLabel:
              (entry.fieldLabel || "").trim() || "Username / Link / Info",
            value: (entry.value || "").trim(),
          }
        : entry
    );
    onChangeItems(nextList);
    await onSaveExtraContacts(
      nextList,
      `Kontak (${(item.label || "").trim() || "Tambahan"})`
    );
  };

  const handleRemoveCard = async (id) => {
    const nextList = safeItems.filter((item) => item.id !== id);
    onChangeItems(nextList);
    await onSaveExtraContacts(nextList, "Kontak Tambahan");
  };

  return (
    <>
      {safeItems.map((item) => {
        const saveKey = `Kontak (${(item.label || "").trim() || "Tambahan"})`;
        return (
          <div
            key={item.id}
            className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-6 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <IconLinkChannel className="w-5 h-5 text-[#B45309] shrink-0" />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    handleFieldChange(item.id, "label", e.target.value)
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
                      handleFieldChange(item.id, "value", e.target.value)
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
                disabled={savingSection === saveKey}
                onClick={() => handleSaveCard(item)}
                className="flex-1 min-w-0 min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] text-white font-semibold uppercase tracking-[0.12em] py-2.5 px-4 rounded-xl text-[11px] cursor-pointer transition-colors disabled:opacity-50"
              >
                {savingSection === saveKey ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-200 shrink-0" />
                ) : (
                  <IconSaveFloppy className="w-4 h-4 text-amber-200 shrink-0" />
                )}
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus kontak tambahan"
                onClick={() => handleRemoveCard(item.id)}
                className="min-w-11 min-h-11 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}

export default function ExtraContactsSection({ onChangeItems }) {
  const handleAddContactCard = (e) => {
    e?.preventDefault?.();
    onChangeItems((prev) => [
      ...(Array.isArray(prev) ? prev : []),
      {
        id: createExtraContactId(),
        label: "",
        fieldLabel: "Username / Link / Info",
        value: "",
      },
    ]);
  };

  return (
    <div className="bg-[#FFFFFF] rounded-[20px] px-5 py-4 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4A0810]">
          Kanal Kontak &amp; Jam Operasional
        </p>
        <p className="text-xs text-[#6E5E53]">
          Tekan Tambah Kontak untuk langsung memunculkan card kosong di halaman ini tanpa pindah halaman.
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
  );
}
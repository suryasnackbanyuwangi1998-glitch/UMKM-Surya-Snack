// src/app/admin/kontak/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface StatusMessage {
  type: "success" | "error";
  text: string;
}

interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Apakah bisa pesan untuk dikirim ke luar kota?",
    answer:
      "Tentu! Kami melayani pengiriman ke seluruh Indonesia via ekspedisi JNE, J&T, SiCepat, dan Pos Indonesia. Kemasan kami sudah food-grade dan dirancang khusus agar camilan tetap utuh sampai tujuan.",
  },
  {
    question: "Berapa lama waktu produksi pesanan?",
    answer:
      "Pesanan diproses dalam 1x24 jam pada hari kerja. Produk dibuat fresh dari dapur produksi kami di hari yang sama sebelum dikemas dan dikirim.",
  },
  {
    question: "Apakah ada minimum order untuk pengiriman?",
    answer:
      "Tidak ada minimum order khusus untuk pembelian retail. Untuk pembelian grosir atau reseller, silakan chat admin untuk penawaran harga khusus.",
  },
  {
    question: "Bisakah saya mengunjungi toko langsung?",
    answer:
      "Bisa banget! Toko kami buka setiap hari. Silakan datang langsung ke alamat pusat kami. Tersedia area parkir yang luas.",
  },
  {
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "Kami menerima transfer bank (BCA, Mandiri, BRI, BNI), QRIS, serta COD untuk area Banyuwangi.",
  },
];

// Koleksi Ikon Editorial & Duotone Halus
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

function IconCheckCircleSoft({ className = "w-5 h-5" }: { className?: string }) {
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

function IconAlertCircleSoft({ className = "w-5 h-5" }: { className?: string }) {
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

function IconWhatsAppElegant({ className = "w-6 h-6" }: { className?: string }) {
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

function IconInstagramElegant({ className = "w-6 h-6" }: { className?: string }) {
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

function IconFaqDialogueFlat({ className = "w-6 h-6" }: { className?: string }) {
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

export default function AdminKontakPage() {
  const [form, setForm] = useState({
    whatsapp1: "089509604700",
    whatsapp2: "",
    instagram: "suryasnack.banyuwangi",
    tiktok: "suryasnack_",
    jam_operasional_senin_sabtu: "08.00 – 21.30 WIB",
    jam_operasional_minggu: "08.30 – 21.00 WIB",
    alamat: "Jl. Barong No. 110, Bakungan, Kec. Glagah, Banyuwangi 68431",
  });

  const [faqItems, setFaqItems] = useState<FaqItem[]>(DEFAULT_FAQ_ITEMS);
  const [loading, setLoading] = useState<boolean>(true);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<StatusMessage | null>(null);

  useEffect(() => {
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
          setForm({
            whatsapp1: contactRes.whatsapp1 || "",
            whatsapp2: contactRes.whatsapp2 || "",
            instagram: contactRes.instagram || "",
            tiktok: contactRes.tiktok || "",
            jam_operasional_senin_sabtu:
              contactRes.jam_operasional_senin_sabtu || "08.00 – 21.30 WIB",
            jam_operasional_minggu:
              contactRes.jam_operasional_minggu || "08.30 – 21.00 WIB",
            alamat:
              contactRes.alamat ||
              "Jl. Barong No. 110, Bakungan, Kec. Glagah, Banyuwangi 68431",
          });
        }

        if (faqRes && faqRes.length > 0) {
          setFaqItems(
            faqRes.map(
              (item: { id?: string; question: string; answer: string }) => ({
                id: item.id,
                question: item.question || "",
                answer: item.answer || "",
              })
            )
          );
        }
      } catch (err) {
        console.error("Gagal memuat kontak & FAQ:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchKontakAndFaq();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveSection = async (
    sectionName: string,
    payload: Record<string, string>
  ) => {
    setSavingSection(sectionName);
    setStatusMsg(null);

    try {
      const { error } = await supabase.from("contacts").upsert({
        id: "informasi_utama",
        ...payload,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      setStatusMsg({
        type: "success",
        text: `Data ${sectionName} berhasil disimpan!`,
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : `Gagal menyimpan data ${sectionName}.`;
      setStatusMsg({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setSavingSection(null);
    }
  };

  const handleClearSection = async (
    sectionName: string,
    emptyFields: Record<string, string>
  ) => {
    if (!confirm(`Kosongkan data ${sectionName}?`)) return;
    setForm((prev) => ({ ...prev, ...emptyFields }));
    await handleSaveSection(sectionName, emptyFields);
  };

  const handleFaqFieldChange = (
    index: number,
    key: "question" | "answer",
    value: string
  ) => {
    setFaqItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item))
    );
  };

  const handleAddFaq = () => {
    setFaqItems((prev) => [...prev, { question: "", answer: "" }]);
  };

  const handleRemoveFaq = (index: number) => {
    setFaqItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAllFaqs = async () => {
    setSavingSection("FAQ");
    setStatusMsg(null);

    try {
      const cleanedFaqs = faqItems.filter(
        (item) => item.question.trim() !== "" || item.answer.trim() !== ""
      );

      await supabase
        .from("faqs")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");

      if (cleanedFaqs.length > 0) {
        const { error } = await supabase.from("faqs").insert(
          cleanedFaqs.map((item) => ({
            question: item.question.trim(),
            answer: item.answer.trim(),
          }))
        );
        if (error) throw error;
      }

      setStatusMsg({
        type: "success",
        text: "Seluruh perubahan FAQ berhasil disimpan!",
      });
    } catch (err: unknown) {
      setStatusMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan daftar FAQ.",
      });
    } finally {
      setSavingSection(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-[#3b0912] text-xs font-semibold tracking-wide font-sans antialiased">
        Memuat informasi toko...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#231B16] py-8 sm:py-10 px-4 sm:px-8 font-sans antialiased selection:bg-[#4A0810] selection:text-amber-100">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* HEADER */}
        <div className="bg-white border border-stone-200/90 p-5 sm:p-8 rounded-2xl shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] space-y-1.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <IconContactBook className="w-6 h-6 sm:w-7 sm:h-7 text-[#231B16] shrink-0" />
            <h1 className="min-w-0 text-xl sm:text-[28px] leading-tight font-bold tracking-[-0.02em] text-[#231B16]">
              Kelola Kontak &amp; Informasi Toko
            </h1>
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#6B5A4E]">
            Sesuaikan nomor layanan, media sosial, alamat, jam operasional, dan FAQ yang tampil di halaman website utama.
          </p>
        </div>

        {/* NOTIFIKASI */}
        {statusMsg && (
          <div
            className={`p-4 rounded-2xl border flex items-start sm:items-center gap-3 text-xs font-semibold ${
              statusMsg.type === "success"
                ? "bg-emerald-50/95 border-emerald-200 text-emerald-900"
                : "bg-rose-50/95 border-rose-200 text-rose-900"
            }`}
          >
            {statusMsg.type === "success" ? (
              <IconCheckCircleSoft className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <IconAlertCircleSoft className="w-5 h-5 text-rose-700 shrink-0 mt-0.5 sm:mt-0" />
            )}
            <span className="min-w-0">{statusMsg.text}</span>
          </div>
        )}

        {/* GRID 4 KARTU HORIZONTAL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6">
          {/* 1. WHATSAPP */}
          <div className="min-w-0 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] border border-stone-200/90 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconWhatsAppElegant className="w-6 h-6 text-emerald-700 shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
                  WhatsApp
                </h2>
              </div>

              <div className="space-y-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                    Nomor Utama (Admin 1)
                  </label>
                  <input
                    type="text"
                    name="whatsapp1"
                    value={form.whatsapp1}
                    onChange={handleChange}
                    placeholder="089509604700"
                    className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                    Nomor Cadangan (Admin 2)
                  </label>
                  <input
                    type="text"
                    name="whatsapp2"
                    value={form.whatsapp2}
                    onChange={handleChange}
                    placeholder=""
                    className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={savingSection === "WhatsApp"}
                onClick={() =>
                  handleSaveSection("WhatsApp", {
                    whatsapp1: form.whatsapp1,
                    whatsapp2: form.whatsapp2,
                  })
                }
                className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] py-3 px-4 rounded-xl text-[11px] cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "WhatsApp" ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <IconSaveFloppy className="w-4 h-4 text-amber-300 shrink-0" />
                )}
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
                className="w-10 h-10 rounded-xl border border-rose-200/90 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 2. INSTAGRAM */}
          <div className="min-w-0 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] border border-stone-200/90 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconInstagramElegant className="w-6 h-6 text-[#8C5613] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
                  Instagram
                </h2>
              </div>

              <div className="min-w-0">
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                  Username / Link
                </label>
                <input
                  type="text"
                  name="instagram"
                  value={form.instagram}
                  onChange={handleChange}
                  placeholder="suryasnack.banyuwangi"
                  className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={savingSection === "Instagram"}
                onClick={() =>
                  handleSaveSection("Instagram", {
                    instagram: form.instagram,
                  })
                }
                className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] py-3 px-4 rounded-xl text-[11px] cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "Instagram" ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <IconSaveFloppy className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data Instagram"
                onClick={() =>
                  handleClearSection("Instagram", { instagram: "" })
                }
                className="w-10 h-10 rounded-xl border border-rose-200/90 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3. TIKTOK SHOP */}
          <div className="min-w-0 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] border border-stone-200/90 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconTikTokElegant className="w-5 h-5 text-[#3b0912] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
                  TikTok Shop
                </h2>
              </div>

              <div className="min-w-0">
                <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                  Username / Link
                </label>
                <input
                  type="text"
                  name="tiktok"
                  value={form.tiktok}
                  onChange={handleChange}
                  placeholder="suryasnack_"
                  className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={savingSection === "TikTok Shop"}
                onClick={() =>
                  handleSaveSection("TikTok Shop", {
                    tiktok: form.tiktok,
                  })
                }
                className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] py-3 px-4 rounded-xl text-[11px] cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "TikTok Shop" ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <IconSaveFloppy className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data TikTok Shop"
                onClick={() =>
                  handleClearSection("TikTok Shop", { tiktok: "" })
                }
                className="w-10 h-10 rounded-xl border border-rose-200/90 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4. JAM OPERASIONAL */}
          <div className="min-w-0 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] border border-stone-200/90 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <IconClockElegant className="w-5 h-5 text-[#8C5613] shrink-0" />
                <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
                  Jam Operasional
                </h2>
              </div>

              <div className="space-y-3">
                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                    Senin – Sabtu
                  </label>
                  <input
                    type="text"
                    name="jam_operasional_senin_sabtu"
                    value={form.jam_operasional_senin_sabtu}
                    onChange={handleChange}
                    placeholder="08.00 – 21.30 WIB"
                    className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                    Minggu
                  </label>
                  <input
                    type="text"
                    name="jam_operasional_minggu"
                    value={form.jam_operasional_minggu}
                    onChange={handleChange}
                    placeholder="08.30 – 21.00 WIB"
                    className="w-full min-w-0 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={savingSection === "Jam Operasional"}
                onClick={() =>
                  handleSaveSection("Jam Operasional", {
                    jam_operasional_senin_sabtu:
                      form.jam_operasional_senin_sabtu,
                    jam_operasional_minggu: form.jam_operasional_minggu,
                  })
                }
                className="flex-1 min-w-0 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] py-3 px-4 rounded-xl text-[11px] cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "Jam Operasional" ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <IconSaveFloppy className="w-4 h-4 text-amber-300 shrink-0" />
                )}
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
                className="w-10 h-10 rounded-xl border border-rose-200/90 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. ALAMAT LENGKAP TOKO & TITIK MAPS */}
        <div className="min-w-0 bg-white rounded-2xl p-5 sm:p-8 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] border border-stone-200/90 space-y-4">
          <div className="flex items-center gap-2.5">
            <IconPinElegant className="w-6 h-6 text-[#8C5613] shrink-0" />
            <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
              Alamat Lengkap Toko &amp; Titik Maps
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <textarea
              rows={2}
              name="alamat"
              value={form.alamat}
              onChange={handleChange}
              placeholder="Jl. Barong No. 110, Bakungan, Kec. Glagah, Banyuwangi 68431"
              className="min-w-0 flex-1 bg-[#FAF8F5] border border-stone-200 rounded-xl px-3.5 sm:px-4 py-3 text-xs sm:text-sm font-medium text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#4A0810] transition"
            />

            <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                disabled={savingSection === "Alamat"}
                onClick={() =>
                  handleSaveSection("Alamat", {
                    alamat: form.alamat,
                  })
                }
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] px-5 sm:px-6 py-3.5 rounded-xl text-[11px] whitespace-nowrap cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "Alamat" ? (
                  <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <IconSaveFloppy className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>Simpan Alamat</span>
              </button>

              <button
                type="button"
                title="Hapus alamat"
                onClick={() =>
                  handleClearSection("Alamat", { alamat: "" })
                }
                className="w-10 h-10 rounded-xl border border-rose-200/90 bg-rose-50/80 hover:bg-rose-100 text-rose-700 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <IconTrashSoft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 6. KELOLA PERTANYAAN UMUM (FAQ) */}
        <div className="min-w-0 bg-white rounded-2xl p-5 sm:p-8 shadow-[0_8px_28px_-14px_rgba(35,27,22,0.06)] border border-stone-200/90 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-stone-200/80">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <IconFaqDialogueFlat className="w-6 h-6 text-[#8C5613] shrink-0" />
                <h2 className="min-w-0 text-sm font-bold uppercase tracking-[0.12em] text-[#3b0912]">
                  Kelola Pertanyaan Umum (FAQ)
                </h2>
              </div>
              <p className="text-xs text-[#6B5A4E]">
                Tambah, ubah, atau hapus daftar pertanyaan pelanggan di halaman kontak.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddFaq}
              className="bg-[#FAF8F5] hover:bg-stone-100 text-[#231B16] border border-stone-200 text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto shrink-0"
            >
              <IconPlusElegant className="w-4 h-4 text-[#8C5613] shrink-0" />
              <span>Tambah Pertanyaan Baru</span>
            </button>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div
                key={idx}
                className="min-w-0 p-4 sm:p-5 bg-[#FAF8F5]/80 border border-stone-200/80 rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#3b0912] uppercase tracking-[0.14em]">
                    Pertanyaan #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFaq(idx)}
                    className="text-rose-700 hover:text-rose-800 text-xs font-semibold flex items-center gap-1 cursor-pointer bg-rose-50/80 hover:bg-rose-100 px-3 py-1 rounded-lg border border-rose-200/90 transition shrink-0"
                  >
                    <IconTrashSoft className="w-4 h-4" />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                    Pertanyaan
                  </label>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) =>
                      handleFaqFieldChange(idx, "question", e.target.value)
                    }
                    placeholder="Masukkan pertanyaan..."
                    className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:border-[#4A0810] transition"
                  />
                </div>

                <div className="min-w-0">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4E] mb-1.5">
                    Jawaban
                  </label>
                  <textarea
                    rows={3}
                    value={item.answer}
                    onChange={(e) =>
                      handleFaqFieldChange(idx, "answer", e.target.value)
                    }
                    placeholder="Masukkan jawaban..."
                    className="w-full min-w-0 bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-[#231B16] placeholder:text-stone-400 focus:outline-none focus:border-[#4A0810] transition"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-stretch sm:justify-end">
            <button
              type="button"
              disabled={savingSection === "FAQ"}
              onClick={handleSaveAllFaqs}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#36050B] text-amber-100 font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] px-6 py-3.5 rounded-xl text-[11px] cursor-pointer transition disabled:opacity-50"
            >
              {savingSection === "FAQ" ? (
                <IconSpinnerRing className="w-4 h-4 text-amber-300 shrink-0" />
              ) : (
                <IconSaveFloppy className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span>
                {savingSection === "FAQ"
                  ? "Menyimpan..."
                  : "Simpan Seluruh Perubahan FAQ"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
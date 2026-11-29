// src/app/admin/kontak/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAddressBook,
  faFloppyDisk,
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faClock,
  faTrashCan,
  faLocationDot,
  faCircleQuestion,
  faPlus,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import {
  faWhatsapp,
  faInstagram,
  faTiktok,
} from "@fortawesome/free-brands-svg-icons";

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
            faqRes.map((item: { id?: string; question: string; answer: string }) => ({
              id: item.id,
              question: item.question || "",
              answer: item.answer || "",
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
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] text-[#3b0912] font-semibold">
        Memuat informasi toko...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2B211B] py-10 px-4 sm:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex items-start gap-4 border-b border-[#EBE3D5] pb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#3b0912]/10 text-[#3b0912] flex items-center justify-center shrink-0">
            <FontAwesomeIcon icon={faAddressBook} className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#26060C]">
              Kelola Kontak &amp; Informasi Toko
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Sesuaikan nomor layanan, media sosial, alamat, jam operasional, dan FAQ yang tampil di halaman website utama.
            </p>
          </div>
        </div>

        {/* NOTIFIKASI */}
        {statusMsg && (
          <div
            className={`p-4 rounded-2xl border flex items-center gap-3 text-sm font-medium ${
              statusMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <FontAwesomeIcon
              icon={
                statusMsg.type === "success"
                  ? faCheckCircle
                  : faExclamationCircle
              }
              className="w-4 h-4 shrink-0"
            />
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* GRID 4 KARTU HORIZONTAL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {/* 1. WHATSAPP */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#EBE3D5] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faWhatsapp} className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-serif font-bold text-[#26060C]">
                  WhatsApp
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Nomor Utama (Admin 1)
                  </label>
                  <input
                    type="text"
                    name="whatsapp1"
                    value={form.whatsapp1}
                    onChange={handleChange}
                    placeholder="089509604700"
                    className="w-full bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Nomor Cadangan (Admin 2)
                  </label>
                  <input
                    type="text"
                    name="whatsapp2"
                    value={form.whatsapp2}
                    onChange={handleChange}
                    placeholder=""
                    className="w-full bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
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
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-300 font-bold py-3 px-4 rounded-2xl text-xs cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "WhatsApp" ? (
                  <FontAwesomeIcon icon={faSpinner} className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FontAwesomeIcon icon={faFloppyDisk} className="w-3.5 h-3.5" />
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
                className="w-11 h-11 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 2. INSTAGRAM */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#EBE3D5] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faInstagram} className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-serif font-bold text-[#26060C]">
                  Instagram
                </h2>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Username / Link
                </label>
                <input
                  type="text"
                  name="instagram"
                  value={form.instagram}
                  onChange={handleChange}
                  placeholder="suryasnack.banyuwangi"
                  className="w-full bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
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
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-300 font-bold py-3 px-4 rounded-2xl text-xs cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "Instagram" ? (
                  <FontAwesomeIcon icon={faSpinner} className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FontAwesomeIcon icon={faFloppyDisk} className="w-3.5 h-3.5" />
                )}
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data Instagram"
                onClick={() =>
                  handleClearSection("Instagram", { instagram: "" })
                }
                className="w-11 h-11 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 3. TIKTOK SHOP */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#EBE3D5] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 text-neutral-900 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faTiktok} className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-serif font-bold text-[#26060C]">
                  TikTok Shop
                </h2>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Username / Link
                </label>
                <input
                  type="text"
                  name="tiktok"
                  value={form.tiktok}
                  onChange={handleChange}
                  placeholder="suryasnack_"
                  className="w-full bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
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
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-300 font-bold py-3 px-4 rounded-2xl text-xs cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "TikTok Shop" ? (
                  <FontAwesomeIcon icon={faSpinner} className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FontAwesomeIcon icon={faFloppyDisk} className="w-3.5 h-3.5" />
                )}
                <span>Simpan</span>
              </button>

              <button
                type="button"
                title="Hapus data TikTok Shop"
                onClick={() =>
                  handleClearSection("TikTok Shop", { tiktok: "" })
                }
                className="w-11 h-11 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4. JAM OPERASIONAL */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-[#EBE3D5] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={faClock} className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-serif font-bold text-[#26060C]">
                  Jam Operasional
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Senin – Sabtu
                  </label>
                  <input
                    type="text"
                    name="jam_operasional_senin_sabtu"
                    value={form.jam_operasional_senin_sabtu}
                    onChange={handleChange}
                    placeholder="08.00 – 21.30 WIB"
                    className="w-full bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Minggu
                  </label>
                  <input
                    type="text"
                    name="jam_operasional_minggu"
                    value={form.jam_operasional_minggu}
                    onChange={handleChange}
                    placeholder="08.30 – 21.00 WIB"
                    className="w-full bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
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
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-300 font-bold py-3 px-4 rounded-2xl text-xs cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "Jam Operasional" ? (
                  <FontAwesomeIcon icon={faSpinner} className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FontAwesomeIcon icon={faFloppyDisk} className="w-3.5 h-3.5" />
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
                className="w-11 h-11 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. ALAMAT LENGKAP TOKO & TITIK MAPS */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#EBE3D5] space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <FontAwesomeIcon icon={faLocationDot} className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-serif font-bold text-[#26060C]">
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
              className="flex-1 bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl px-4 py-3 text-sm text-[#2B211B] focus:outline-none focus:bg-white focus:border-[#3b0912]"
            />

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={savingSection === "Alamat"}
                onClick={() =>
                  handleSaveSection("Alamat", {
                    alamat: form.alamat,
                  })
                }
                className="inline-flex items-center justify-center gap-2 bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-300 font-bold px-6 py-3.5 rounded-2xl text-xs uppercase tracking-wider cursor-pointer transition disabled:opacity-50"
              >
                {savingSection === "Alamat" ? (
                  <FontAwesomeIcon icon={faSpinner} className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FontAwesomeIcon icon={faFloppyDisk} className="w-3.5 h-3.5" />
                )}
                <span>Simpan Alamat</span>
              </button>

              <button
                type="button"
                title="Hapus alamat"
                onClick={() =>
                  handleClearSection("Alamat", { alamat: "" })
                }
                className="w-11 h-11 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-500 flex items-center justify-center cursor-pointer transition shrink-0"
              >
                <FontAwesomeIcon icon={faTrashCan} className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 6. KELOLA PERTANYAAN UMUM (FAQ) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-[#EBE3D5] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EBE3D5]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <FontAwesomeIcon icon={faCircleQuestion} className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-[#26060C]">
                  Kelola Pertanyaan Umum (FAQ)
                </h2>
                <p className="text-xs text-gray-500">
                  Tambah, ubah, atau hapus daftar pertanyaan pelanggan di halaman kontak.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddFaq}
              className="bg-[#FAF8F5] hover:bg-[#EBE3D5]/60 text-[#26060C] border border-[#EBE3D5] text-xs font-bold px-4 py-2.5 rounded-2xl transition flex items-center gap-2 cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              <span>Tambah Pertanyaan Baru</span>
            </button>
          </div>

          <div className="space-y-4">
            {faqItems.map((item, idx) => (
              <div
                key={idx}
                className="p-5 bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5c0f1c] uppercase tracking-wider">
                    Pertanyaan #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFaq(idx)}
                    className="text-rose-600 hover:text-rose-800 text-xs font-bold flex items-center gap-1 cursor-pointer bg-white px-3 py-1 rounded-lg border border-rose-200"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                    <span>Hapus</span>
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">
                    Pertanyaan
                  </label>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) =>
                      handleFaqFieldChange(idx, "question", e.target.value)
                    }
                    placeholder="Masukkan pertanyaan..."
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-gray-800 focus:outline-none focus:border-[#3b0912]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 mb-1">
                    Jawaban
                  </label>
                  <textarea
                    rows={3}
                    value={item.answer}
                    onChange={(e) =>
                      handleFaqFieldChange(idx, "answer", e.target.value)
                    }
                    placeholder="Masukkan jawaban..."
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-gray-700 focus:outline-none focus:border-[#3b0912]"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              disabled={savingSection === "FAQ"}
              onClick={handleSaveAllFaqs}
              className="inline-flex items-center gap-2 bg-[#3b0912] hover:bg-[#5c0f1c] text-amber-300 font-bold px-6 py-3.5 rounded-2xl text-xs uppercase tracking-wider cursor-pointer transition disabled:opacity-50"
            >
              {savingSection === "FAQ" ? (
                <FontAwesomeIcon icon={faSpinner} className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FontAwesomeIcon icon={faFloppyDisk} className="w-3.5 h-3.5" />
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
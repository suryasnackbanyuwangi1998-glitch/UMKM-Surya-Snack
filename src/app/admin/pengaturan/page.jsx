"use client";

import React, { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFloppyDisk,
  faCheckCircle,
  faExclamationCircle,
} from "@fortawesome/free-solid-svg-icons";
import TabBeranda from "@/components/admin/pengaturan/TabBeranda";
import TabProduk from "@/components/admin/pengaturan/TabProduk";
import TabTentangKami from "@/components/admin/pengaturan/TabTentangKami";
import TabKontak from "@/components/admin/pengaturan/TabKontak";
import TabLogin from "@/components/admin/pengaturan/TabLogin";

const INITIAL_FORM = {
  // Beranda (store_settings)
  store_label: "Oleh-Oleh Khas Banyuwangi",
  store_label_en: "Authentic Banyuwangi Delicacies",
  hero_title: "Cita Rasa Legendaris Khas Banyuwangi",
  hero_title_en: "Timeless Taste of Banyuwangi",
  hero_desc:
    "Mengangkat kelezatan resep pusaka leluhur tanah Blambangan, disajikan khusus dalam balutan kualitas artisan yang renyah dan penuh kenangan.",
  hero_desc_en:
    "Bringing heritage recipes from Blambangan to life with artisan quality that is crispy and full of nostalgia.",
  hero_image_url: "/hero-background.jpg",
  quote_text:
    "Resep boleh diwariskan, namun ketulusan rasa adalah rahasia yang tidak pernah berubah sejak 1998.",
  quote_text_en:
    "Recipes may be passed down, yet sincerity of taste is the secret that has never changed since 1998.",
  quote_author: "— SURYA SNACK",
  quote_author_en: "— SURYA SNACK",
  heritage_subtitle: "✦ Sejarah & Dedikasi ✦",
  heritage_subtitle_en: "✦ Heritage & Dedication ✦",
  heritage_title: "Menjaga Tradisi, Memahat Cita Rasa",
  heritage_title_en: "Honoring Tradition, Crafting Flavor",
  heritage_desc:
    "Berawal dari dapur rumahan di Banyuwangi, Surya Snack tumbuh dengan memegang teguh prinsip keaslian resep leluhur.",
  heritage_desc_en:
    "Starting from a home kitchen in Banyuwangi, Surya Snack grew by holding firmly to the authenticity of ancestral recipes.",
  heritage_image_url: "",

  // Produk & Katalog (store_settings)
  catalog_breadcrumb: "Surya Snack Banyuwangi • Katalog Produk",
  catalog_breadcrumb_en: "Surya Snack Banyuwangi • Product Catalog",
  catalog_subtitle: "✦ Koleksi Lengkap ✦",
  catalog_subtitle_en: "✦ Full Collection ✦",
  catalog_title: "Katalog Produk Surya Snack",
  catalog_title_en: "Surya Snack Product Catalog",
  catalog_desc:
    "Temukan pilihan makanan dan minuman khas Banyuwangi, atau tanya langsung ke admin lewat WhatsApp.",
  catalog_desc_en:
    "Find Banyuwangi food and beverage selections, or ask our admin directly via WhatsApp.",
  catalog_banner_url: "",
  catalog_search_title: "Cari Produk",
  catalog_search_title_en: "Search Product",
  catalog_search_placeholder: "Ketik nama makanan atau minuman...",
  catalog_search_placeholder_en: "Type food or beverage name...",
  catalog_category_title: "Kategori Pilihan",
  catalog_category_title_en: "Categories",
  catalog_all_label: "Semua Produk",
  catalog_all_label_en: "All Products",
  catalog_food_label: "Makanan",
  catalog_food_label_en: "Food",
  catalog_beverage_label: "Minuman",
  catalog_beverage_label_en: "Beverages",
  catalog_detail_btn: "Lihat Detail",
  catalog_detail_btn_en: "View Details",
  catalog_next_btn: "Berikutnya →",
  catalog_next_btn_en: "Next →",
  catalog_cta_label: "Surya Snack Banyuwangi",
  catalog_cta_label_en: "Surya Snack Banyuwangi",
  catalog_cta_title: "Bingung Memilih Oleh-Oleh atau Butuh Info Produk?",
  catalog_cta_title_en: "Unsure What Souvenirs to Pick or Need Product Info?",
  catalog_cta_desc:
    "Hubungi admin Surya Snack langsung lewat WhatsApp untuk tanya detail produk, kemasan, dan ketersediaan.",
  catalog_cta_desc_en:
    "Contact Surya Snack admin directly via WhatsApp for product details, packaging, and availability.",
  catalog_back_home_btn: "Kembali ke Beranda",
  catalog_back_home_btn_en: "Back to Home",
  catalog_wa_btn: "Tanya via WhatsApp",
  catalog_wa_btn_en: "Ask via WhatsApp",
  catalog_empty_title: "Produk Tidak Ditemukan",
  catalog_empty_title_en: "Products Not Found",
  catalog_empty_desc:
    "Maaf, tidak ada produk makanan atau minuman yang cocok dengan pencarian Anda.",
  catalog_empty_desc_en:
    "Sorry, no food or beverage products match your search criteria.",
  catalog_empty_btn: "Tampilkan Semua Produk",
  catalog_empty_btn_en: "Show All Products",

  // Tentang Kami (about_content)
  subtitle: "★ EST. 1998 ★ TENTANG SURYA SNACK",
  subtitle_en: "★ EST. 1998 ★ ABOUT SURYA SNACK",
  title: "Menjaga Resep Leluhur, Menghadirkan Kehangatan Banyuwangi",
  title_en: "Preserving Ancestral Recipes, Bringing the Warmth of Banyuwangi",
  description:
    "Berawal dari dapur sederhana di Banyuwangi pada tahun 1998, kami mendedikasikan diri untuk menghadirkan camilan tradisional berkualitas tinggi dengan resep pusaka leluhur.",
  description_en:
    "Starting from a humble kitchen in Banyuwangi in 1998, we have dedicated ourselves to delivering high-quality traditional snacks crafted from ancestral heritage recipes.",
  vision_text:
    "Menjadi pusat oleh-oleh khas Banyuwangi terdepan dan terpercaya dengan menjunjung tinggi kualitas rasa tradisional serta kearifan lokal.",
  vision_text_en:
    "To become the leading and most trusted Banyuwangi souvenir center by upholding traditional taste quality and local wisdom.",
  about_image: "/api/images/1hae_PtfzFIcbUqYvuBW1BPQ3hEGTH8Zs",
  photo_badge: "SEJAK 1998",
  photo_badge_en: "SINCE 1998",
  photo_quote:
    "Konsistensi rasa otentik adalah resep utama kami bertahan hingga hari ini.",
  photo_quote_en:
    "Consistency of authentic flavor is our main secret to enduring until today.",
  stats_items: [
    {
      label: "BERDIRI SEJAK",
      label_en: "ESTABLISHED SINCE",
      value: "1998",
      desc: "Dari dapur kecil di belakang rumah.",
      desc_en: "From a small kitchen at the back of the house.",
      tone: "dark",
    },
    {
      label: "RESMI & LEGAL",
      label_en: "OFFICIAL & LEGAL",
      value: "2000",
      desc: "Toko depan rumah & sertifikat lengkap.",
      desc_en: "Front-house store & complete certifications.",
      tone: "light",
    },
    {
      label: "TAHUN PENGALAMAN",
      label_en: "YEARS OF EXPERIENCE",
      value: "25+",
      desc: "Resep dijaga lintas generasi.",
      desc_en: "Recipes preserved across generations.",
      tone: "light",
    },
    {
      label: "PELANGGAN PUAS",
      label_en: "HAPPY CUSTOMERS",
      value: "10rb+",
      desc: "Dikirim ke berbagai kota di Indonesia.",
      desc_en: "Shipped to various cities across Indonesia.",
      tone: "amber",
    },
  ],
  timeline: [
    {
      year: "1998",
      year_en: "1998",
      title: "Awal yang Sederhana",
      title_en: "A Humble Beginning",
      desc: "Surya Snack dirintis sebagai usaha rumahan berskala kecil di bagian belakang rumah.",
      desc_en: "Surya Snack started as a small-scale home business at the back of the house.",
      image_url: "",
    },
    {
      year: "2000",
      year_en: "2000",
      title: "Toko Resmi & Perizinan Lengkap",
      title_en: "Official Store & Complete Permits",
      desc: "Langkah besar diambil dengan membuka toko di bagian depan rumah.",
      desc_en: "A major step was taken by opening a shop at the front of the house.",
      image_url: "",
    },
    {
      year: "SEKARANG",
      year_en: "PRESENT",
      title: "Tumbuh di Era Digital",
      title_en: "Growing in the Digital Era",
      desc: "Kini Surya Snack melayani pemesanan online dan pengiriman ke berbagai kota.",
      desc_en: "Today Surya Snack serves online orders and shipping to various cities.",
      image_url: "",
    },
  ],
  pilar_misi: [
    {
      num: "01",
      title: "Kualitas Rasa",
      title_en: "Taste Quality",
      desc: "Mengembangkan resep otentik dengan prinsip produksi tradisional untuk menghadirkan cita rasa terbaik.",
      desc_en: "Developing authentic recipes with traditional production principles to deliver the best flavor.",
    },
    {
      num: "02",
      title: "Mutu & Kualitas",
      title_en: "Quality & Standards",
      desc: "Menggunakan bahan baku alami pilihan tanpa pengawet tambahan agar produk aman dikonsumsi.",
      desc_en: "Using selected natural ingredients with no added preservatives so products are safe to consume.",
    },
    {
      num: "03",
      title: "Pemberdayaan Lokal",
      title_en: "Local Empowerment",
      desc: "Bermitra dengan UMKM dan petani lokal Banyuwangi dalam proses produksi untuk tumbuh bersama.",
      desc_en: "Partnering with local MSMEs and farmers in Banyuwangi during production to grow together.",
    },
    {
      num: "04",
      title: "Kepuasan Pelanggan",
      title_en: "Customer Satisfaction",
      desc: "Menghadirkan pelayanan hangat dan produk segar dengan konsistensi kualitas yang selalu terjaga.",
      desc_en: "Delivering warm service and fresh products with consistently maintained quality.",
    },
  ],
  nilai_items: [
    {
      title: "Integritas & Kejujuran",
      title_en: "Integrity & Honesty",
      desc: "Transparansi penuh dalam setiap bahan baku dan proses pembuatan produk.",
      desc_en: "Full transparency in every raw material and product manufacturing process.",
    },
    {
      title: "Komitmen Mutu",
      title_en: "Commitment to Quality",
      desc: "Konsistensi rasa otentik yang selalu dijaga dari generasi ke generasi.",
      desc_en: "Consistency of authentic taste preserved from generation to generation.",
    },
    {
      title: "Keberlanjutan",
      title_en: "Sustainability",
      desc: "Kepedulian terhadap lingkungan dan kolaborasi erat bersama masyarakat lokal.",
      desc_en: "Care for the environment and close collaboration with the local community.",
    },
  ],

  // Kontak (store_settings & contacts)
  store_name: "Surya Snack Banyuwangi",
  whatsapp_number: "089509604700",
  whatsapp_number_2: "",
  whatsapp_message:
    "Halo Admin Surya Snack, saya ingin bertanya tentang produk oleh-oleh.",
  tiktok_shop_url: "",
  instagram_url: "",
  email_address: "",
  store_address:
    "Jalan Barong, Lingkungan Gaplek, Bakungan, Banyuwangi, Jawa Timur",
  open_hours: "Senin - Minggu: 08.00 - 21.00 WIB",
  google_maps_embed: "",

  // Halaman Login (store_settings)
  login_bg_url: "",
};

function parseTimelineField(fieldName) {
  const match = /^timeline_(\d+)_image_url$/.exec(fieldName);
  if (!match) return null;
  return Number(match[1]);
}

const getFolderNameByField = (fieldName) => {
  if (fieldName === "hero_image_url") return "beranda";
  if (fieldName === "heritage_image_url") return "heritage";
  if (fieldName === "catalog_banner_url") return "produk";
  if (fieldName === "about_image" || parseTimelineField(fieldName) !== null) {
    return "tentang";
  }
  if (fieldName === "login_bg_url") return "login";
  return "pengaturan";
};

function sanitizePayload(obj, { removeEn = false, removeWa2 = false } = {}) {
  const cleaned = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (removeEn && k.endsWith("_en")) return;
    if (removeWa2 && k === "whatsapp_number_2") return;
    cleaned[k] = v;
  });
  return cleaned;
}

async function upsertWithFallback(tableName, payload) {
  const { error } = await supabase.from(tableName).upsert(payload);
  if (!error) return { error: null, strippedEn: false };

  if (
    error.message &&
    error.message.toLowerCase().includes("whatsapp_number_2")
  ) {
    const withoutWa2 = sanitizePayload(payload, { removeWa2: true });
    const { error: retryWa2Err } = await supabase
      .from(tableName)
      .upsert(withoutWa2);
    if (!retryWa2Err) return { error: null, strippedEn: false };
  }

  const fallbackPayload = sanitizePayload(payload, {
    removeEn: true,
    removeWa2: true,
  });
  const { error: retryErr } = await supabase
    .from(tableName)
    .upsert(fallbackPayload);
  if (!retryErr) {
    return { error: null, strippedEn: true };
  }

  return { error: retryErr, strippedEn: false };
}

export default function AdminPengaturanPage() {
  const isAuthorized = useAdminAuth();

  const [activeTab, setActiveTab] = useState("login");
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (!isAuthorized) return;

    let isMounted = true;

    async function fetchAllSettings() {
      try {
        const [
          { data: storeData, error: storeErr },
          { data: aboutData, error: aboutErr },
          { data: contactData, error: contactErr },
        ] = await Promise.all([
          supabase
            .from("store_settings")
            .select("*")
            .eq("id", "main")
            .maybeSingle(),
          supabase
            .from("about_content")
            .select("*")
            .eq("id", "main")
            .maybeSingle(),
          supabase
            .from("contacts")
            .select("whatsapp1, whatsapp2")
            .eq("id", "informasi_utama")
            .maybeSingle(),
        ]);

        if (!isMounted) return;
        if (storeErr) console.warn("Info store_settings:", storeErr);
        if (aboutErr) console.warn("Info about_content:", aboutErr);
        if (contactErr) console.warn("Info contacts:", contactErr);

        setForm((prev) => {
          const merged = { ...prev };

          if (storeData) {
            Object.keys(prev).forEach((key) => {
              if (
                key in storeData &&
                storeData[key] !== null &&
                storeData[key] !== undefined &&
                storeData[key] !== ""
              ) {
                merged[key] = storeData[key];
              }
            });
          }

          if (contactData) {
            if (contactData.whatsapp1) {
              merged.whatsapp_number = contactData.whatsapp1;
            }
            if (
              contactData.whatsapp2 !== null &&
              contactData.whatsapp2 !== undefined
            ) {
              merged.whatsapp_number_2 = contactData.whatsapp2;
            }
          }

          if (aboutData) {
            merged.subtitle = aboutData.subtitle ?? prev.subtitle;
            merged.subtitle_en = aboutData.subtitle_en ?? prev.subtitle_en;
            merged.title = aboutData.title ?? prev.title;
            merged.title_en = aboutData.title_en ?? prev.title_en;
            merged.description = aboutData.description ?? prev.description;
            merged.description_en =
              aboutData.description_en ?? prev.description_en;
            merged.vision_text = aboutData.vision_text ?? prev.vision_text;
            merged.vision_text_en =
              aboutData.vision_text_en ?? prev.vision_text_en;
            merged.about_image = aboutData.about_image ?? prev.about_image;
            merged.photo_badge = aboutData.photo_badge ?? prev.photo_badge;
            merged.photo_badge_en =
              aboutData.photo_badge_en ?? prev.photo_badge_en;
            merged.photo_quote = aboutData.photo_quote ?? prev.photo_quote;
            merged.photo_quote_en =
              aboutData.photo_quote_en ?? prev.photo_quote_en;

            const rawStats =
              Array.isArray(aboutData.stats_items) &&
              aboutData.stats_items.length > 0
                ? aboutData.stats_items
                : Array.isArray(aboutData.stats) && aboutData.stats.length > 0
                ? aboutData.stats
                : null;

            if (rawStats) merged.stats_items = rawStats;
            if (
              Array.isArray(aboutData.timeline) &&
              aboutData.timeline.length > 0
            ) {
              merged.timeline = aboutData.timeline.map((item) => ({
                ...item,
                image_url:
                  typeof item?.image_url === "string"
                    ? item.image_url
                    : typeof item?.certificate_image === "string"
                    ? item.certificate_image
                    : "",
              }));
            }
            if (
              Array.isArray(aboutData.pilar_misi) &&
              aboutData.pilar_misi.length > 0
            ) {
              merged.pilar_misi = aboutData.pilar_misi;
            }
            if (
              Array.isArray(aboutData.nilai_items) &&
              aboutData.nilai_items.length > 0
            ) {
              merged.nilai_items = aboutData.nilai_items;
            }
          }

          return merged;
        });
      } catch (err) {
        console.error("Gagal memuat pengaturan:", err);
        if (isMounted) {
          setStatusMsg({
            type: "error",
            text: "Gagal memuat data pengaturan dari database.",
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchAllSettings();
    return () => {
      isMounted = false;
    };
  }, [isAuthorized]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleBatchChange = useCallback((updates) => {
    if (!updates || typeof updates !== "object") return;
    setForm((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleArrayChange = useCallback((fieldName, index, key, value) => {
    setForm((prev) => {
      const list = Array.isArray(prev[fieldName]) ? [...prev[fieldName]] : [];
      list[index] = { ...(list[index] || {}), [key]: value };
      return { ...prev, [fieldName]: list };
    });
  }, []);

  const handleAddArrayItem = useCallback((fieldName, newItem) => {
    setForm((prev) => {
      const list = Array.isArray(prev[fieldName]) ? [...prev[fieldName]] : [];
      return { ...prev, [fieldName]: [...list, newItem] };
    });
  }, []);

  const handleRemoveArrayItem = useCallback((fieldName, index) => {
    setForm((prev) => {
      const list = Array.isArray(prev[fieldName]) ? [...prev[fieldName]] : [];
      return { ...prev, [fieldName]: list.filter((_, i) => i !== index) };
    });
  }, []);

  const handleImageUpload = useCallback(async (fieldName, file) => {
    if (!file) return;

    setStatusMsg(null);

    try {
      const folderName = getFolderNameByField(fieldName);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folderName);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.imageUrl) {
        throw new Error(
          result.error || "Gagal mengunggah gambar ke Google Drive."
        );
      }

      const timelineIdx = parseTimelineField(fieldName);
      if (timelineIdx !== null) {
        setForm((prev) => {
          const list = Array.isArray(prev.timeline) ? [...prev.timeline] : [];
          if (!list[timelineIdx]) return prev;
          list[timelineIdx] = {
            ...list[timelineIdx],
            image_url: result.imageUrl,
          };
          return { ...prev, timeline: list };
        });
      } else {
        setForm((prev) => ({
          ...prev,
          [fieldName]: result.imageUrl,
        }));
      }

      setStatusMsg({
        type: "success",
        text: `Gambar berhasil diunggah ke folder Google Drive "${folderName}"! Klik Simpan Perubahan untuk menyimpan.`,
      });
    } catch (err) {
      console.error("Upload gambar ke Google Drive gagal:", err);
      setStatusMsg({
        type: "error",
        text: err?.message || "Gagal mengunggah gambar ke Google Drive.",
      });
    }
  }, []);

  const handleSave = useCallback(
    async (e) => {
      e.preventDefault();
      if (saving) return;

      setSaving(true);
      setStatusMsg(null);

      const snapshot = {
        ...form,
        stats_items: Array.isArray(form.stats_items)
          ? form.stats_items.map((item) => ({ ...item }))
          : form.stats_items,
        timeline: Array.isArray(form.timeline)
          ? form.timeline.map((item) => ({ ...item }))
          : form.timeline,
        pilar_misi: Array.isArray(form.pilar_misi)
          ? form.pilar_misi.map((item) => ({ ...item }))
          : form.pilar_misi,
        nilai_items: Array.isArray(form.nilai_items)
          ? form.nilai_items.map((item) => ({ ...item }))
          : form.nilai_items,
      };

      try {
        const nowIso = new Date().toISOString();

        const aboutPayload = {
          id: "main",
          subtitle: snapshot.subtitle,
          subtitle_en: snapshot.subtitle_en,
          title: snapshot.title,
          title_en: snapshot.title_en,
          description: snapshot.description,
          description_en: snapshot.description_en,
          vision_text: snapshot.vision_text,
          vision_text_en: snapshot.vision_text_en,
          about_image: snapshot.about_image,
          photo_badge: snapshot.photo_badge,
          photo_badge_en: snapshot.photo_badge_en,
          photo_quote: snapshot.photo_quote,
          photo_quote_en: snapshot.photo_quote_en,
          stats_items: snapshot.stats_items,
          timeline: snapshot.timeline,
          pilar_misi: snapshot.pilar_misi,
          nilai_items: snapshot.nilai_items,
          updated_at: nowIso,
        };

        const storePayload = {
          id: "main",
          store_label: snapshot.store_label,
          store_label_en: snapshot.store_label_en,
          hero_title: snapshot.hero_title,
          hero_title_en: snapshot.hero_title_en,
          hero_desc: snapshot.hero_desc,
          hero_desc_en: snapshot.hero_desc_en,
          hero_image_url: snapshot.hero_image_url,
          quote_text: snapshot.quote_text,
          quote_text_en: snapshot.quote_text_en,
          quote_author: snapshot.quote_author,
          quote_author_en: snapshot.quote_author_en,
          heritage_subtitle: snapshot.heritage_subtitle,
          heritage_subtitle_en: snapshot.heritage_subtitle_en,
          heritage_title: snapshot.heritage_title,
          heritage_title_en: snapshot.heritage_title_en,
          heritage_desc: snapshot.heritage_desc,
          heritage_desc_en: snapshot.heritage_desc_en,
          heritage_image_url: snapshot.heritage_image_url,
          catalog_breadcrumb: snapshot.catalog_breadcrumb,
          catalog_breadcrumb_en: snapshot.catalog_breadcrumb_en,
          catalog_subtitle: snapshot.catalog_subtitle,
          catalog_subtitle_en: snapshot.catalog_subtitle_en,
          catalog_title: snapshot.catalog_title,
          catalog_title_en: snapshot.catalog_title_en,
          catalog_desc: snapshot.catalog_desc,
          catalog_desc_en: snapshot.catalog_desc_en,
          catalog_banner_url: snapshot.catalog_banner_url,
          catalog_search_title: snapshot.catalog_search_title,
          catalog_search_title_en: snapshot.catalog_search_title_en,
          catalog_search_placeholder: snapshot.catalog_search_placeholder,
          catalog_search_placeholder_en: snapshot.catalog_search_placeholder_en,
          catalog_category_title: snapshot.catalog_category_title,
          catalog_category_title_en: snapshot.catalog_category_title_en,
          catalog_all_label: snapshot.catalog_all_label,
          catalog_all_label_en: snapshot.catalog_all_label_en,
          catalog_food_label: snapshot.catalog_food_label,
          catalog_food_label_en: snapshot.catalog_food_label_en,
          catalog_beverage_label: snapshot.catalog_beverage_label,
          catalog_beverage_label_en: snapshot.catalog_beverage_label_en,
          catalog_detail_btn: snapshot.catalog_detail_btn,
          catalog_detail_btn_en: snapshot.catalog_detail_btn_en,
          catalog_next_btn: snapshot.catalog_next_btn,
          catalog_next_btn_en: snapshot.catalog_next_btn_en,
          catalog_cta_label: snapshot.catalog_cta_label,
          catalog_cta_label_en: snapshot.catalog_cta_label_en,
          catalog_cta_title: snapshot.catalog_cta_title,
          catalog_cta_title_en: snapshot.catalog_cta_title_en,
          catalog_cta_desc: snapshot.catalog_cta_desc,
          catalog_cta_desc_en: snapshot.catalog_cta_desc_en,
          catalog_back_home_btn: snapshot.catalog_back_home_btn,
          catalog_back_home_btn_en: snapshot.catalog_back_home_btn_en,
          catalog_wa_btn: snapshot.catalog_wa_btn,
          catalog_wa_btn_en: snapshot.catalog_wa_btn_en,
          catalog_empty_title: snapshot.catalog_empty_title,
          catalog_empty_title_en: snapshot.catalog_empty_title_en,
          catalog_empty_desc: snapshot.catalog_empty_desc,
          catalog_empty_desc_en: snapshot.catalog_empty_desc_en,
          catalog_empty_btn: snapshot.catalog_empty_btn,
          catalog_empty_btn_en: snapshot.catalog_empty_btn_en,
          store_name: snapshot.store_name,
          whatsapp_number: snapshot.whatsapp_number,
          whatsapp_number_2: snapshot.whatsapp_number_2,
          whatsapp_message: snapshot.whatsapp_message,
          tiktok_shop_url: snapshot.tiktok_shop_url,
          instagram_url: snapshot.instagram_url,
          email_address: snapshot.email_address,
          store_address: snapshot.store_address,
          open_hours: snapshot.open_hours,
          google_maps_embed: snapshot.google_maps_embed,
          login_bg_url: snapshot.login_bg_url,
          updated_at: nowIso,
        };

        const contactPayload = {
          id: "informasi_utama",
          whatsapp1: snapshot.whatsapp_number,
          whatsapp2: snapshot.whatsapp_number_2,
          updated_at: nowIso,
        };

        const [
          { error: aboutErr, strippedEn: aboutStrippedEn },
          { error: storeErr, strippedEn: storeStrippedEn },
          { error: contactErr },
        ] = await Promise.all([
          upsertWithFallback("about_content", aboutPayload),
          upsertWithFallback("store_settings", storePayload),
          supabase.from("contacts").upsert(contactPayload),
        ]);

        if (aboutErr) {
          throw new Error(
            aboutErr.message ||
              aboutErr.details ||
              aboutErr.hint ||
              "Gagal menyimpan about_content"
          );
        }

        if (storeErr) {
          throw new Error(
            storeErr.message ||
              storeErr.details ||
              storeErr.hint ||
              "Gagal menyimpan store_settings"
          );
        }

        if (contactErr) {
          throw new Error(
            contactErr.message ||
              contactErr.details ||
              contactErr.hint ||
              "Gagal menyimpan nomor WhatsApp ke tabel contacts"
          );
        }

        const anyStrippedEn = Boolean(aboutStrippedEn || storeStrippedEn);
        setStatusMsg({
          type: "success",
          text: anyStrippedEn
            ? "Tulisan berhasil disimpan! (Catatan: sebagian kolom *_en belum ada di tabel Supabase, jadi teks bahasa Indonesia sudah tersimpan aman)."
            : "Semua pengaturan berhasil disimpan dan langsung diperbarui!",
        });
      } catch (err) {
        console.error("Gagal menyimpan pengaturan:", err?.message || err);
        setStatusMsg({
          type: "error",
          text: err?.message || "Terjadi kesalahan saat menyimpan pengaturan.",
        });
      } finally {
        setSaving(false);
      }
    },
    [form, saving]
  );

  if (!isAuthorized) {
    return null;
  }

  const tabs = [
    { key: "login", label: "Halaman Login" },
    { key: "beranda", label: "Beranda" },
    { key: "produk", label: "Produk" },
    { key: "tentang", label: "Tentang Kami" },
    { key: "kontak", label: "Kontak" },
  ];

  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center bg-[#FAF7F2] text-[#4A0810] text-xs font-semibold tracking-wide font-['Plus_Jakarta_Sans',sans-serif]">
        Memuat pengaturan tampilan website...
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#FAF7F2] text-[#231914] py-6 sm:py-8 px-3.5 sm:px-6 lg:px-8 font-['Plus_Jakarta_Sans',sans-serif] overflow-x-hidden selection:bg-[#4A0810] selection:text-amber-100">
      <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6">
        <div className="bg-[#FFFFFF] rounded-[20px] p-5 sm:p-7 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <span className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#B45309]">
              Panel Kontrol Tampilan • Surya Snack Banyuwangi
            </span>
            <h1 className="font-['Cormorant_Garamond',serif] text-2xl sm:text-4xl leading-tight font-bold tracking-[-0.02em] text-[#4A0810] wrap-break-word">
              Pengaturan Halaman Website
            </h1>
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#6E5E53]">
              Ubah tulisan, foto banner, cerita usaha, dan kontak untuk setiap halaman Surya Snack.
            </p>
          </div>

          <button
            type="submit"
            form="store-settings-form"
            disabled={saving}
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] disabled:opacity-60 text-white font-semibold uppercase tracking-[0.12em] px-6 py-3 rounded-xl text-[11px] transition-colors cursor-pointer shrink-0"
          >
            <FontAwesomeIcon
              icon={faFloppyDisk}
              className="w-3.5 h-3.5 text-amber-200"
            />
            <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
          </button>
        </div>

        {statusMsg && (
          <div
            className={`p-4 rounded-xl border flex items-start sm:items-center gap-3 text-xs font-semibold shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] ${
              statusMsg.type === "success"
                ? "bg-[#FFFFFF] border-[#B45309] text-[#231914]"
                : "bg-rose-50/95 border-rose-200 text-rose-900"
            }`}
          >
            <FontAwesomeIcon
              icon={
                statusMsg.type === "success"
                  ? faCheckCircle
                  : faExclamationCircle
              }
              className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${
                statusMsg.type === "success" ? "text-[#15803D]" : "text-rose-700"
              }`}
            />
            <span className="min-w-0 wrap-break-word">{statusMsg.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 bg-[#FFFFFF] p-1.5 rounded-2xl border border-[#E6D7BE] shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`min-h-10 px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#4A0810] text-white font-bold"
                    : "text-[#6E5E53] hover:text-[#4A0810] hover:bg-[#FAF7F2]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form
          id="store-settings-form"
          onSubmit={handleSave}
          className="min-w-0 bg-[#FFFFFF] rounded-[20px] p-5 sm:p-7 shadow-[0_12px_32px_-18px_rgba(35,25,20,0.14)] border border-[#E6D7BE] space-y-8"
        >
          {activeTab === "login" && (
            <TabLogin
              form={form}
              uploadingField={null}
              onChange={handleChange}
              onBatchChange={handleBatchChange}
              onUpload={handleImageUpload}
            />
          )}

          {activeTab === "beranda" && (
            <TabBeranda
              form={form}
              uploadingField={null}
              onChange={handleChange}
              onBatchChange={handleBatchChange}
              onUpload={handleImageUpload}
            />
          )}

          {activeTab === "produk" && (
            <TabProduk
              form={form}
              uploadingField={null}
              onChange={handleChange}
              onBatchChange={handleBatchChange}
              onUpload={handleImageUpload}
            />
          )}

          {activeTab === "tentang" && (
            <TabTentangKami
              form={form}
              uploadingField={null}
              onChange={handleChange}
              onBatchChange={handleBatchChange}
              onUpload={handleImageUpload}
              onArrayChange={handleArrayChange}
              onAddArrayItem={handleAddArrayItem}
              onRemoveArrayItem={handleRemoveArrayItem}
            />
          )}

          {activeTab === "kontak" && (
            <TabKontak
              form={form}
              onChange={handleChange}
              onBatchChange={handleBatchChange}
            />
          )}

          <div className="pt-5 border-t border-[#E6D7BE] flex justify-stretch sm:justify-end">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 bg-[#4A0810] hover:bg-[#32040A] disabled:opacity-60 text-white font-semibold uppercase tracking-[0.12em] px-6 py-3 rounded-xl text-[11px] transition-colors cursor-pointer"
            >
              <FontAwesomeIcon
                icon={faFloppyDisk}
                className="w-3.5 h-3.5 text-amber-200"
              />
              <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
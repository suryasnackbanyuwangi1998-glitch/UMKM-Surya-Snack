// src/app/kontak/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMapMarkerAlt,
  faStore,
  faClock,
  faDirections,
  faCopy,
  faCheck,
  faPhone,
  faChevronDown,
  faShieldHalved,
  faCircleQuestion,
  faArrowRight,
  faLink,
  faEnvelope,
  faBagShopping,
  faPlay,
} from '@fortawesome/free-solid-svg-icons';
import {
  faInstagram,
  faWhatsapp,
  faTiktok,
  faTelegram,
  faYoutube,
  faFacebook,
} from '@fortawesome/free-brands-svg-icons';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/context/LanguageContext';

interface FaqItem {
  q: string;
  a: string;
}

interface ExtraContact {
  id: string;
  label: string;
  fieldLabel?: string;
  value: string;
  logoKey?: string;
}

const DEFAULT_EMBED_MAP_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1778.0674498492522!2d114.35055334475906!3d-8.22083597406677!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd1454c95cde09f%3A0x39d4a19b8f537844!2sOleh-oleh%20khas%20Banyuwangi%20Surya%20Snack!5e0!3m2!1sen!2sid!4v1795052457538!5m2!1sen!2sid';

function formatWaNumber(num: string): string {
  let clean = num.replace(/\D/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  }
  return clean;
}

function resolveExtraContactLogo(label: string, value = ''): string {
  const hay = `${label} ${value}`.toLowerCase();

  if (
    hay.includes('whatsapp') ||
    hay.includes('wa') ||
    hay.includes('api.whatsapp.com') ||
    hay.includes('chat.whatsapp.com')
  ) {
    return 'whatsapp';
  }
  if (hay.includes('instagram') || hay.includes('ig') || hay.includes('instagr.am')) {
    return 'instagram';
  }
  if (hay.includes('tiktok') || hay.includes('vt.tiktok.com')) {
    return 'tiktok';
  }
  if (hay.includes('shopee') || hay.includes('shp.ee')) {
    return 'shopee';
  }
  if (hay.includes('tokopedia') || hay.includes('tokped')) {
    return 'tokopedia';
  }
  if (hay.includes('telegram') || hay.includes('t.me')) {
    return 'telegram';
  }
  if (hay.includes('youtube') || hay.includes('youtu.be')) {
    return 'youtube';
  }
  if (hay.includes('facebook') || hay.includes('fb.com') || hay.includes('fb.me')) {
    return 'facebook';
  }
  if (
    hay.includes('email') ||
    hay.includes('mail') ||
    hay.includes('gmail') ||
    (hay.includes('@') && hay.includes('.'))
  ) {
    return 'email';
  }
  if (hay.includes('maps') || hay.includes('lokasi') || hay.includes('alamat')) {
    return 'maps';
  }

  return 'link';
}

function getExtraContactVisual(logoKey: string) {
  switch (logoKey) {
    case 'whatsapp':
      return {
        icon: faWhatsapp,
        badgeClass: 'bg-[#15803D] text-white',
      };
    case 'instagram':
      return {
        icon: faInstagram,
        badgeClass: 'bg-linear-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white',
      };
    case 'tiktok':
      return {
        icon: faTiktok,
        badgeClass: 'bg-[#4A0810] text-white',
      };
    case 'shopee':
      return {
        icon: faBagShopping,
        badgeClass: 'bg-[#EA580C] text-white',
      };
    case 'tokopedia':
      return {
        icon: faStore,
        badgeClass: 'bg-[#15803D] text-white',
      };
    case 'telegram':
      return {
        icon: faTelegram,
        badgeClass: 'bg-[#0284C7] text-white',
      };
    case 'youtube':
      return {
        icon: faYoutube,
        badgeClass: 'bg-[#DC2626] text-white',
      };
    case 'facebook':
      return {
        icon: faFacebook,
        badgeClass: 'bg-[#1D4ED8] text-white',
      };
    case 'email':
      return {
        icon: faEnvelope,
        badgeClass: 'bg-[#4A0810] text-white',
      };
    case 'maps':
      return {
        icon: faMapMarkerAlt,
        badgeClass: 'bg-[#B45309] text-white',
      };
    default:
      return {
        icon: faLink,
        badgeClass: 'bg-amber-100 text-[#B45309]',
      };
  }
}

function resolveEmbedMapUrl(rawMapsUrl: string, fallbackAddress: string): string {
  const trimmed = (rawMapsUrl || '').trim();
  if (
    trimmed &&
    /^https?:\/\//i.test(trimmed) &&
    (trimmed.includes('google.com/maps/embed') ||
      trimmed.includes('output=embed') ||
      trimmed.includes('/maps/embed'))
  ) {
    return trimmed;
  }

  if (fallbackAddress.trim()) {
    return `https://www.google.com/maps?q=${encodeURIComponent(fallbackAddress.trim())}&output=embed`;
  }

  return DEFAULT_EMBED_MAP_URL;
}

function buildExtraContactHref(
  rawValue: string,
  defaultWaMsg: string
): {
  href: string;
  external: boolean;
} {
  const trimmed = (rawValue || '').trim();
  if (!trimmed) {
    return { href: '#hubungi-langsung', external: false };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return { href: trimmed, external: true };
  }

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { href: `mailto:${trimmed}`, external: false };
  }

  const digitsOnly = trimmed.replace(/\D/g, '');
  const looksLikePhone =
    /^[+\d()\s.-]+$/.test(trimmed) && digitsOnly.length >= 8;

  if (looksLikePhone) {
    const waFormatted = formatWaNumber(digitsOnly);
    return {
      href: `https://wa.me/${waFormatted}?text=${encodeURIComponent(defaultWaMsg)}`,
      external: true,
    };
  }

  return { href: '#hubungi-langsung', external: false };
}

export default function KontakPage(): React.ReactElement {
  const { lang } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [contactData, setContactData] = useState({
    whatsapp1: '089509604700',
    whatsapp2: '',
    instagram: 'suryasnack.banyuwangi',
    alamat:
      'Pusat Oleh-Oleh Khas Banyuwangi Surya Snack, Jl. Barong No.110, Lingkungan Watu Ulo R, Bakungan, Kec. Glagah, Kabupaten Banyuwangi, Jawa Timur 68431',
    maps_url: '',
    tiktok: '@suryasnack',
    jam_operasional_senin_sabtu: '08.00 – 21.30 WIB',
    jam_operasional_minggu: '08.30 – 21.00 WIB',
  });

  const [extraContacts, setExtraContacts] = useState<ExtraContact[]>([]);
  const [dbFaqs, setDbFaqs] = useState<FaqItem[]>([]);
  const [dbFaqsEn, setDbFaqsEn] = useState<FaqItem[]>([]);
  const [, setLoadingContact] = useState(true);

  const t = {
    id: {
      heroBadgeTag: 'EST. 1998 • PUSAT OLEH-OLEH KHAS BANYUWANGI',
      heroTitlePart1: 'Mari Berkunjung &',
      heroTitlePart2: 'Terhubung dengan Kami.',
      heroDesc:
        'Berada di lokasi strategis jalur utama Banyuwangi dengan akses mudah dan area parkir luas. Mau belanja langsung di toko atau tanya detail produk oleh-oleh khas Banyuwangi? Tim kami siap membantu Anda.',
      waAdmin1: 'WHATSAPP ADMIN 1',
      waAdmin2: 'WHATSAPP ADMIN 2',
      directCall: 'TELEPON LANGSUNG',
      locationTag: 'Lokasi Strategis Toko Resmi',
      directionsBtn: 'Petunjuk Arah',
      viewMapsBtn: 'Lihat di Maps',
      copyBtn: 'Salin Alamat',
      copiedBtn: 'Tersalin!',
      openMapsBtn: 'Buka di Google Maps',
      tipsTitle: 'Keunggulan Lokasi Strategis Kami',
      tipsDesc:
        'Terletak di lokasi strategis pada jalur utama menuju pusat Kota Banyuwangi dan akses wisata Kawah Ijen dengan area parkir luas. Mudah dijangkau kendaraan pribadi maupun rombongan wisata.',
      quickServiceTag: 'Layanan Cepat',
      contactDirectTitle: 'Hubungi Langsung',
      waAdmin1Card: 'WhatsApp Admin 1',
      waAdmin2Card: 'WhatsApp Admin 2',
      igCard: 'Instagram Resmi',
      tiktokCard: 'TikTok Resmi',
      hoursTitle: 'Jam Operasional Toko',
      hoursSub: 'Buka setiap hari, siap melayani',
      monSat: 'Senin – Sabtu',
      sun: 'Minggu',
      fastReplyNote: 'Respon chat cepat pada jam operasional',
      faqTag: 'Pertanyaan Umum',
      faqTitle: 'Sering Ditanyakan Pelanggan',
      faqSub:
        'Belum menemukan jawabannya? Silakan hubungi admin kami via WhatsApp, kami siap membantu Anda.',
      ctaBadge: 'Cita Rasa Khas Banyuwangi',
      ctaTitle: 'Siap Menikmati Kelezatan Khas Banyuwangi?',
      ctaDesc:
        'Jelajahi katalog lengkap kami atau langsung chat admin untuk tanya produk makanan dan minuman khas Banyuwangi.',
      exploreBtn: 'Jelajahi Katalog',
      chatAdminBtn: 'Chat Admin',
      waDefaultMsg:
        'Halo Surya Snack, saya ingin bertanya tentang produk oleh-oleh khas Banyuwangi.',
      faqs: [
        {
          q: 'Bisakah saya mengunjungi toko langsung?',
          a: 'Bisa banget! Toko kami berada di lokasi strategis dan buka setiap hari. Silakan datang langsung ke alamat pusat kami dengan area parkir yang luas.',
        },
        {
          q: 'Bagaimana cara tanya ketersediaan atau detail produk?',
          a: 'Anda dapat melihat daftar makanan dan minuman di halaman Katalog, lalu klik tombol WhatsApp untuk bertanya langsung ke admin Surya Snack.',
        },
        {
          q: 'Apakah produk Surya Snack menggunakan bahan pilihan?',
          a: 'Ya, kami menjaga cita rasa khas Banyuwangi dengan bahan pilihan, resep turun-temurun, serta kemasan yang rapi dan higienis.',
        },
        {
          q: 'Bagaimana jika ingin membeli dalam jumlah banyak atau bertanya info lebih lanjut?',
          a: 'Silakan hubungi admin Surya Snack melalui WhatsApp Admin 1 atau Admin 2 pada jam operasional untuk informasi lengkap.',
        },
      ],
    },
    en: {
      heroBadgeTag: 'EST. 1998 • BANYUWANGI AUTHENTIC SOUVENIR CENTER',
      heroTitlePart1: 'Visit &',
      heroTitlePart2: 'Connect with Us.',
      heroDesc:
        'Situated in a strategic location along Banyuwangi’s main route with easy access and spacious parking. Want to visit our store in person or ask about Banyuwangi souvenirs? Our team is ready to help.',
      waAdmin1: 'WHATSAPP ADMIN 1',
      waAdmin2: 'WHATSAPP ADMIN 2',
      directCall: 'DIRECT CALL',
      locationTag: 'Strategic Official Store Location',
      directionsBtn: 'Get Directions',
      viewMapsBtn: 'View on Maps',
      copyBtn: 'Copy Address',
      copiedBtn: 'Copied!',
      openMapsBtn: 'Open in Google Maps',
      tipsTitle: 'Strategic Location Advantages',
      tipsDesc:
        'Positioned along the main route toward central Banyuwangi and the Ijen Crater tourism corridor with spacious parking. Easy to reach by private cars or tour groups.',
      quickServiceTag: 'Quick Service',
      contactDirectTitle: 'Contact Directly',
      waAdmin1Card: 'WhatsApp Admin 1',
      waAdmin2Card: 'WhatsApp Admin 2',
      igCard: 'Official Instagram',
      tiktokCard: 'Official TikTok',
      hoursTitle: 'Store Operating Hours',
      hoursSub: 'Open daily, ready to serve',
      monSat: 'Monday – Saturday',
      sun: 'Sunday',
      fastReplyNote: 'Fast chat response during operating hours',
      faqTag: 'Frequently Asked Questions',
      faqTitle: 'Customer FAQ',
      faqSub:
        'Haven’t found your answer? Please reach out to our admin via WhatsApp, we’re happy to help.',
      ctaBadge: 'Authentic Banyuwangi Flavor',
      ctaTitle: 'Ready to Enjoy Authentic Banyuwangi Flavors?',
      ctaDesc:
        'Explore our catalog or chat directly with our admin to ask about Banyuwangi food and beverage products.',
      exploreBtn: 'Explore Catalog',
      chatAdminBtn: 'Chat Admin',
      waDefaultMsg:
        'Hello Surya Snack, I would like to ask about Banyuwangi souvenir products.',
      faqs: [
        {
          q: 'Can I visit the store in person?',
          a: 'Definitely! Our store is in a strategic location and open every day. Feel free to visit our main address with spacious parking available.',
        },
        {
          q: 'How can I ask about product availability or details?',
          a: 'You can browse our food and beverage items in the Catalog page, then tap WhatsApp to chat directly with the Surya Snack admin.',
        },
        {
          q: 'Are Surya Snack products made with selected ingredients?',
          a: 'Yes, we preserve authentic Banyuwangi flavors using selected ingredients, heritage recipes, and neat, hygienic packaging.',
        },
        {
          q: 'What if I want to inquire about larger quantities or more product info?',
          a: 'Please contact our admin via WhatsApp Admin 1 or Admin 2 during operating hours for complete details.',
        },
      ],
    },
  }[lang];

  useEffect(() => {
    async function fetchContactAndFaqs() {
      try {
        const { data: contactRes, error: contactErr } = await supabase
          .from('contacts')
          .select('*')
          .eq('id', 'informasi_utama')
          .maybeSingle();

        if (contactErr) throw contactErr;
        if (contactRes) {
          setContactData({
            whatsapp1: contactRes.whatsapp1 || '089509604700',
            whatsapp2: contactRes.whatsapp2 || '',
            instagram: contactRes.instagram || 'suryasnack.banyuwangi',
            alamat:
              contactRes.alamat ||
              'Pusat Oleh-Oleh Khas Banyuwangi Surya Snack, Jl. Barong No.110, Lingkungan Watu Ulo R, Bakungan, Kec. Glagah, Kabupaten Banyuwangi, Jawa Timur 68431',
            maps_url:
              typeof contactRes.maps_url === 'string'
                ? contactRes.maps_url.trim()
                : '',
            tiktok: contactRes.tiktok || '@suryasnack',
            jam_operasional_senin_sabtu:
              contactRes.jam_operasional_senin_sabtu || '08.00 – 21.30 WIB',
            jam_operasional_minggu:
              contactRes.jam_operasional_minggu || '08.30 – 21.00 WIB',
          });

          if (Array.isArray(contactRes.extra_contacts)) {
            const validExtras: ExtraContact[] = contactRes.extra_contacts
              .filter((item: unknown): item is Record<string, unknown> =>
                Boolean(item && typeof item === 'object')
              )
              .map(
                (item: Record<string, unknown>, idx: number): ExtraContact => {
                  const label =
                    typeof item.label === 'string' && item.label.trim()
                      ? item.label.trim()
                      : 'Kontak Tambahan';
                  const value =
                    typeof item.value === 'string' ? item.value.trim() : '';
                  const savedLogoKey =
                    typeof item.logoKey === 'string' && item.logoKey.trim()
                      ? item.logoKey.trim()
                      : '';

                  return {
                    id:
                      typeof item.id === 'string' && item.id
                        ? item.id
                        : `extra_${idx}`,
                    label,
                    fieldLabel:
                      typeof item.fieldLabel === 'string'
                        ? item.fieldLabel
                        : undefined,
                    value,
                    logoKey:
                      savedLogoKey || resolveExtraContactLogo(label, value),
                  };
                }
              )
              .filter((item: ExtraContact) => item.value !== '');

            setExtraContacts(validExtras);
          } else {
            setExtraContacts([]);
          }
        }

        const { data: faqRes, error: faqErr } = await supabase
          .from('faqs')
          .select('*')
          .order('created_at', { ascending: true });

        if (faqErr) throw faqErr;

        if (faqRes && faqRes.length > 0) {
          setDbFaqs(
            faqRes.map((item: any) => ({
              q: item.question || '',
              a: item.answer || '',
            }))
          );

          const mappedEn = faqRes
            .filter(
              (item: any) =>
                (typeof item.question_en === 'string' &&
                  item.question_en.trim() !== '') ||
                (typeof item.answer_en === 'string' &&
                  item.answer_en.trim() !== '')
            )
            .map((item: any) => ({
              q:
                typeof item.question_en === 'string' && item.question_en.trim()
                  ? item.question_en.trim()
                  : item.question || '',
              a:
                typeof item.answer_en === 'string' && item.answer_en.trim()
                  ? item.answer_en.trim()
                  : item.answer || '',
            }));

          setDbFaqsEn(mappedEn);
        }
      } catch (err) {
        console.error('Gagal memuat informasi kontak dan FAQ:', err);
      } finally {
        setLoadingContact(false);
      }
    }

    fetchContactAndFaqs();
  }, []);

  const faqs =
    lang === 'en'
      ? dbFaqsEn.length > 0
        ? dbFaqsEn
        : t.faqs
      : dbFaqs.length > 0
        ? dbFaqs
        : t.faqs;

  const primaryWa = contactData.whatsapp1 || '089509604700';
  const waNumber = formatWaNumber(primaryWa);
  const waDisplay = primaryWa;

  const secondaryWa = contactData.whatsapp2
    ? formatWaNumber(contactData.whatsapp2)
    : '';

  const igHandle = contactData.instagram.startsWith('@')
    ? contactData.instagram
    : `@${contactData.instagram}`;

  const rawIg = contactData.instagram.replace('@', '').trim();
  const instagramUrl = rawIg.startsWith('http')
    ? rawIg
    : `https://www.instagram.com/${rawIg}`;

  const tiktokHandle = contactData.tiktok.startsWith('@')
    ? contactData.tiktok
    : `@${contactData.tiktok}`;

  const rawTiktok = contactData.tiktok.replace('@', '').trim();
  const tiktokUrl = rawTiktok.startsWith('http')
    ? rawTiktok
    : `https://www.tiktok.com/@${rawTiktok}`;

  const fullAddress = contactData.alamat;

  const mapSearchAddress = encodeURIComponent(fullAddress);
  const customMapsUrl = /^https?:\/\//i.test(contactData.maps_url)
    ? contactData.maps_url
    : '';
  const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapSearchAddress}`;
  const googleMapsViewUrl =
    customMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${mapSearchAddress}`;
  const embedMapSrc = resolveEmbedMapUrl(contactData.maps_url, fullAddress);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(fullAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const quickContacts = [
    {
      icon: faWhatsapp,
      label: t.waAdmin1,
      value: waDisplay,
      href: `https://wa.me/${waNumber}?text=${encodeURIComponent(t.waDefaultMsg)}`,
      iconBg: 'bg-[#15803D]/12 text-[#15803D]',
    },
    ...(contactData.whatsapp2
      ? [
          {
            icon: faWhatsapp,
            label: t.waAdmin2,
            value: contactData.whatsapp2,
            href: `https://wa.me/${secondaryWa}?text=${encodeURIComponent(t.waDefaultMsg)}`,
            iconBg: 'bg-[#15803D]/12 text-[#15803D]',
          },
        ]
      : []),
    {
      icon: faPhone,
      label: t.directCall,
      value: waDisplay,
      href: `tel:+${waNumber}`,
      iconBg: 'bg-stone-100 text-[#4A0810]',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#4A0810] font-['Inter',sans-serif] selection:bg-[#4A0810] selection:text-white antialiased pt-20 sm:pt-24 pb-24 overflow-x-hidden">
      <div className="max-w-280 mx-auto px-4 sm:px-6 space-y-12 sm:space-y-16">
        {/* ===== HERO ===== */}
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl min-w-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#4A0810]/25 shadow-2xs max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#4A0810] shrink-0" />
                <span className="text-xs font-semibold text-[#4A0810] truncate">
                  {t.heroBadgeTag}
                </span>
              </div>

              <h1 className="font-['Plus_Jakarta_Sans',sans-serif] text-[28px] sm:text-[42px] lg:text-[46px] font-extrabold text-[#4A0810] tracking-tight leading-[1.15]">
                {t.heroTitlePart1}{' '}
                <span className="font-bold text-[#4A0810]/80">
                  {t.heroTitlePart2}
                </span>
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-[#4A0810]/80 max-w-md leading-relaxed">
              {t.heroDesc}
            </p>
          </div>

          <div
            className={`grid grid-cols-1 gap-3.5 sm:gap-5 ${
              quickContacts.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
            }`}
          >
            {quickContacts.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={
                  item.href.startsWith('http')
                    ? 'noopener noreferrer'
                    : undefined
                }
                className="group flex items-center gap-3.5 rounded-2xl border border-[#4A0810]/20 bg-white p-4 sm:p-5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#4A0810]/45 hover:shadow-md min-w-0"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                >
                  <FontAwesomeIcon icon={item.icon} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A0810]/70">
                    {item.label}
                  </p>
                  <p className="text-sm sm:text-base font-bold text-[#4A0810] group-hover:text-[#32040A] transition-colors truncate">
                    {item.value}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ===== GRID UTAMA: LOKASI + KONTAK ===== */}
        <section>
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7 min-w-0">
              <div className="flex flex-col space-y-6 rounded-2xl border border-[#4A0810]/25 bg-white p-6 sm:p-8 shadow-xs">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#4A0810]/75">
                    <span className="w-2 h-2 rounded-full bg-[#4A0810]" />
                    {t.locationTag}
                  </span>

                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-[#4A0810]">
                      <FontAwesomeIcon
                        icon={faMapMarkerAlt}
                        className="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl font-bold leading-snug text-[#4A0810] md:text-2xl">
                        Surya Snack
                      </h2>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#4A0810]/80">
                        {fullAddress}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <a
                      href={googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-10.5 rounded-xl bg-[#4A0810] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-2xs transition-all duration-200 hover:bg-[#32040A]"
                    >
                      <FontAwesomeIcon
                        icon={faDirections}
                        className="h-3.5 w-3.5"
                      />
                      <span>{t.directionsBtn}</span>
                    </a>
                    <a
                      href={googleMapsViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 min-h-10.5 rounded-xl border border-[#4A0810]/25 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#4A0810] shadow-2xs transition-all duration-200 hover:border-[#4A0810] hover:bg-stone-50"
                    >
                      <FontAwesomeIcon
                        icon={faMapMarkerAlt}
                        className="h-3.5 w-3.5"
                      />
                      <span>{t.viewMapsBtn}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className={`inline-flex items-center justify-center gap-2 min-h-10.5 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold shadow-2xs transition-all duration-200 cursor-pointer ${
                        copied
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                          : 'border-[#4A0810]/25 bg-white text-[#4A0810] hover:border-[#4A0810] hover:bg-stone-50'
                      }`}
                    >
                      <FontAwesomeIcon
                        icon={copied ? faCheck : faCopy}
                        className="h-3.5 w-3.5"
                      />
                      <span>{copied ? t.copiedBtn : t.copyBtn}</span>
                    </button>
                  </div>
                </div>

                <div className="group relative h-80 sm:h-96 w-full overflow-hidden rounded-xl border border-[#4A0810]/20 bg-stone-100">
                  <iframe
                    title="Pusat Oleh-Oleh Khas Banyuwangi Surya Snack"
                    src={embedMapSrc}
                    width="600"
                    height="450"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="absolute inset-0 h-full w-full"
                  />

                  <a
                    href={googleMapsViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 flex items-center gap-2 min-h-9.5 rounded-xl bg-white border border-[#4A0810]/25 px-3.5 py-2 text-xs font-semibold text-[#4A0810] shadow-md transition-all duration-200 hover:bg-[#4A0810] hover:text-white"
                  >
                    <FontAwesomeIcon
                      icon={faDirections}
                      className="h-3.5 w-3.5"
                    />
                    <span>{t.openMapsBtn}</span>
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-[#4A0810]/20 bg-white p-5 sm:p-6 shadow-2xs">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4A0810] text-white">
                  <FontAwesomeIcon
                    icon={faCircleQuestion}
                    className="h-4 w-4"
                  />
                </div>
                <div className="space-y-1">
                  <h4 className="font-['Plus_Jakarta_Sans',sans-serif] text-sm sm:text-base font-bold text-[#4A0810]">
                    {t.tipsTitle}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#4A0810]/80">
                    {t.tipsDesc}
                  </p>
                </div>
              </div>
            </div>

            <div
              id="hubungi-langsung"
              className="flex flex-col gap-6 lg:col-span-5 lg:sticky lg:top-24 min-w-0"
            >
              <div className="space-y-4 rounded-2xl border border-[#4A0810]/25 bg-white p-6 sm:p-8 shadow-xs">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#4A0810]/75">
                  <span className="w-2 h-2 rounded-full bg-[#4A0810]" />
                  {t.quickServiceTag}
                </span>

                <h3 className="font-['Plus_Jakarta_Sans',sans-serif] text-xl sm:text-2xl font-bold text-[#4A0810]">
                  {t.contactDirectTitle}
                </h3>

                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(t.waDefaultMsg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-xl border border-[#4A0810]/20 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4A0810]/45 hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#15803D] text-white shadow-2xs transition-transform duration-200 group-hover:scale-105">
                    <FontAwesomeIcon icon={faWhatsapp} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                      {t.waAdmin1Card}
                    </p>
                    <p className="truncate text-sm sm:text-base font-bold text-[#4A0810]">
                      {waDisplay}
                    </p>
                  </div>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-4 w-4 shrink-0 text-[#4A0810] transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>

                {contactData.whatsapp2 && (
                  <a
                    href={`https://wa.me/${secondaryWa}?text=${encodeURIComponent(t.waDefaultMsg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-xl border border-[#4A0810]/20 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4A0810]/45 hover:shadow-sm"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#15803D] text-white shadow-2xs transition-transform duration-200 group-hover:scale-105">
                      <FontAwesomeIcon icon={faWhatsapp} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                        {t.waAdmin2Card}
                      </p>
                      <p className="truncate text-sm sm:text-base font-bold text-[#4A0810]">
                        {contactData.whatsapp2}
                      </p>
                    </div>
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="h-4 w-4 shrink-0 text-[#4A0810] transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </a>
                )}

                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-xl border border-[#4A0810]/20 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4A0810]/45 hover:shadow-sm"
                >
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white shadow-2xs transition-transform duration-200 group-hover:scale-105">
                    <FontAwesomeIcon icon={faInstagram} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A0810]/70">
                      {t.igCard}
                    </p>
                    <p className="truncate text-sm sm:text-base font-bold text-[#4A0810]">
                      {igHandle}
                    </p>
                  </div>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-4 w-4 shrink-0 text-[#4A0810] transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>

                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-xl border border-[#4A0810]/20 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4A0810]/45 hover:shadow-sm"
                >
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4A0810] text-white shadow-2xs transition-transform duration-200 group-hover:scale-105">
                    <FontAwesomeIcon icon={faTiktok} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A0810]/70">
                      {t.tiktokCard}
                    </p>
                    <p className="truncate text-sm sm:text-base font-bold text-[#4A0810]">
                      {tiktokHandle}
                    </p>
                  </div>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="h-4 w-4 shrink-0 text-[#4A0810] transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>

                {extraContacts.map((extra) => {
                  const linkInfo = buildExtraContactHref(
                    extra.value,
                    t.waDefaultMsg
                  );
                  const visual = getExtraContactVisual(
                    extra.logoKey ||
                      resolveExtraContactLogo(extra.label, extra.value)
                  );
                  return (
                    <a
                      key={extra.id}
                      href={linkInfo.href}
                      target={linkInfo.external ? '_blank' : undefined}
                      rel={
                        linkInfo.external
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="group flex items-center gap-4 rounded-xl border border-[#4A0810]/20 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4A0810]/45 hover:shadow-sm"
                    >
                      <div
                        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-2xs transition-transform duration-200 group-hover:scale-105 ${visual.badgeClass}`}
                      >
                        <FontAwesomeIcon
                          icon={visual.icon}
                          className="h-5 w-5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A0810]/70 truncate">
                          {extra.label}
                        </p>
                        <p className="truncate text-sm sm:text-base font-bold text-[#4A0810]">
                          {extra.value}
                        </p>
                      </div>
                      <FontAwesomeIcon
                        icon={faArrowRight}
                        className="h-4 w-4 shrink-0 text-[#4A0810] transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </a>
                  );
                })}
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-[#4A0810] p-6 sm:p-8 text-white shadow-xs">
                <div className="relative flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <FontAwesomeIcon icon={faClock} className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-['Plus_Jakarta_Sans',sans-serif] text-lg font-bold text-white">
                      {t.hoursTitle}
                    </h4>
                    <p className="text-xs text-white/80">{t.hoursSub}</p>
                  </div>
                </div>

                <div className="relative mt-5 space-y-3 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs sm:text-sm text-white/90">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                      {t.monSat}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {contactData.jam_operasional_senin_sabtu}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs sm:text-sm text-white/90">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                      {t.sun}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-white">
                      {contactData.jam_operasional_minggu}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl bg-white/15 p-3 text-center text-xs text-white/90">
                    <FontAwesomeIcon
                      icon={faShieldHalved}
                      className="mr-1.5 h-3.5 w-3.5 inline"
                    />
                    {t.fastReplyNote}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== SECTION FAQ ===== */}
        <section className="max-w-4xl mx-auto">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#4A0810]/75">
              <span className="w-2 h-2 rounded-full bg-[#4A0810]" />
              {t.faqTag}
            </span>
            <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-4xl font-bold tracking-tight text-[#4A0810]">
              {t.faqTitle}
            </h2>
            <p className="mx-auto max-w-xl text-xs sm:text-sm text-[#4A0810]/80">
              {t.faqSub}
            </p>
          </div>

          <div className="mt-7 space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? 'border-[#4A0810]/40 bg-white shadow-xs'
                      : 'border-[#4A0810]/20 bg-white hover:border-[#4A0810]/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full min-h-13 items-center justify-between gap-4 px-5 py-4 text-left md:px-6 cursor-pointer"
                  >
                    <span className="font-['Plus_Jakarta_Sans',sans-serif] text-sm font-bold text-[#4A0810] md:text-base">
                      {faq.q}
                    </span>
                    <FontAwesomeIcon
                      icon={faChevronDown}
                      className={`h-3.5 w-3.5 shrink-0 text-[#4A0810] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-xs sm:text-sm leading-relaxed text-[#4A0810]/80 md:px-6">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ===== CTA AKHIR ===== */}
        <section>
          <div className="relative overflow-hidden rounded-2xl bg-[#4A0810] p-8 sm:p-12 text-center shadow-xs">
            <div className="relative z-10 mx-auto max-w-2xl space-y-4">
              <div className="flex justify-center gap-3">
                <FontAwesomeIcon
                  icon={faStore}
                  className="h-5 w-5 text-white/90"
                />
                <FontAwesomeIcon
                  icon={faShieldHalved}
                  className="h-5 w-5 text-white/90"
                />
              </div>

              <h2 className="font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl md:text-4xl font-bold leading-tight tracking-tight text-white">
                {t.ctaTitle}
              </h2>
              <p className="text-xs sm:text-sm md:text-base leading-relaxed text-white/85">
                {t.ctaDesc}
              </p>

              <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
                <Link
                  href="/katalog"
                  className="inline-flex items-center justify-center gap-2 min-h-10.5 rounded-xl bg-white px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#4A0810] transition-all duration-200 hover:bg-stone-100 shadow-2xs"
                >
                  <span>{t.exploreBtn}</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(t.waDefaultMsg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-10.5 rounded-xl bg-[#15803D] hover:bg-[#166534] px-6 py-2.5 text-xs sm:text-sm font-semibold text-white transition-all duration-200 shadow-2xs"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="h-4 w-4" />
                  <span>{t.chatAdminBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
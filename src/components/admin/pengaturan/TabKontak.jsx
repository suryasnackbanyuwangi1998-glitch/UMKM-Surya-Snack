// src/components/admin/pengaturan/TabKontak.jsx
"use client";

import React, { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";

function formatWaPreview(num = "") {
  let clean = String(num || "").replace(/\D/g, "");
  if (clean.startsWith("0")) {
    clean = "62" + clean.slice(1);
  }
  return clean;
}

export default function TabKontak({ form = {}, onChange, onBatchChange }) {
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    async function syncFromContactsTable() {
      try {
        const { data } = await supabase
          .from("contacts")
          .select("whatsapp1, whatsapp2")
          .eq("id", "informasi_utama")
          .maybeSingle();

        const updates = {};
        if (data?.whatsapp1 && !form.whatsapp_number) {
          updates.whatsapp_number = data.whatsapp1;
        } else if (!form.whatsapp_number) {
          updates.whatsapp_number = "089509604700";
        }

        if (data?.whatsapp2 && !form.whatsapp_number_2) {
          updates.whatsapp_number_2 = data.whatsapp2;
        }

        if (Object.keys(updates).length > 0) {
          if (typeof onBatchChange === "function") {
            onBatchChange(updates);
          } else if (typeof onChange === "function") {
            Object.entries(updates).forEach(([name, value]) => {
              onChange({ target: { name, value } });
            });
          }
        }
      } catch (err) {
        console.warn("Info sinkronisasi kontak WA:", err);
      }
    }

    syncFromContactsTable();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wa1Formatted = formatWaPreview(form.whatsapp_number);
  const wa2Formatted = formatWaPreview(form.whatsapp_number_2);
  const defaultMsg = encodeURIComponent(
    form.whatsapp_message ||
      "Halo Admin Surya Snack, saya ingin bertanya tentang produk oleh-oleh."
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-3 border-b border-[#6E1423]/15">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <FontAwesomeIcon icon={faWhatsapp} className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-serif font-bold text-[#3b0912]">
            Pengaturan Nomor WhatsApp (Admin 1 &amp; Admin 2)
          </h2>
          <p className="text-xs text-gray-500">
            Nomor WhatsApp ini akan otomatis terhubung ke tombol pemesanan pada halaman Produk dan halaman Kontak.
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {/* WhatsApp Admin 1 */}
        <div className="p-5 bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#3b0912]">
            Nomor Utama (WhatsApp Admin 1)
          </label>
          <input
            type="text"
            name="whatsapp_number"
            value={form.whatsapp_number || ""}
            onChange={onChange}
            placeholder="089509604700"
            className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:border-[#6E1423]"
          />
          {wa1Formatted && (
            <a
              href={`https://wa.me/${wa1Formatted}?text=${defaultMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>Tes Chat Admin 1 (wa.me/{wa1Formatted})</span>
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-3 h-3"
              />
            </a>
          )}
        </div>

        {/* WhatsApp Admin 2 */}
        <div className="p-5 bg-[#FAF8F5] border border-[#EBE3D5] rounded-2xl space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#3b0912]">
            Nomor Cadangan (WhatsApp Admin 2)
          </label>
          <input
            type="text"
            name="whatsapp_number_2"
            value={form.whatsapp_number_2 || ""}
            onChange={onChange}
            placeholder="0812xxxxxxxx (Kosongkan jika hanya 1 admin)"
            className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-[#2B211B] focus:outline-none focus:border-[#6E1423]"
          />
          {wa2Formatted ? (
            <a
              href={`https://wa.me/${wa2Formatted}?text=${defaultMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>Tes Chat Admin 2 (wa.me/{wa2Formatted})</span>
              <FontAwesomeIcon
                icon={faArrowUpRightFromSquare}
                className="w-3 h-3"
              />
            </a>
          ) : (
            <p className="text-[11px] text-gray-500">
              Jika diisi, pelanggan dapat memilih Admin 1 atau Admin 2 saat klik pesan via WhatsApp.
            </p>
          )}
        </div>
      </div>

      {/* Template Pesan Otomatis */}
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1.5">
          Template Pesan Otomatis WhatsApp
        </label>
        <input
          type="text"
          name="whatsapp_message"
          value={form.whatsapp_message || ""}
          onChange={onChange}
          placeholder="Halo Admin Surya Snack, saya ingin bertanya tentang produk oleh-oleh."
          className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6E1423]"
        />
      </div>
    </div>
  );
}
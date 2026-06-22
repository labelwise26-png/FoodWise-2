import React, { useState } from 'react';
import { Shield, Plus, Edit2, Trash2, Phone, MessageSquare, Save, Users, AlertCircle, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface HelperContact {
  id: string;
  name: string;
  phone: string;
  relationship: string; // e.g. "Grandma", "Nanny", "School Teacher"
  notes?: string;
}

interface HelpersDirectoryProps {
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  triggerToast: (msg: string, type?: 'success' | 'warn' | 'info') => void;
  readOnlyMode?: boolean;
}

const DEFAULT_HELPERS: HelperContact[] = [
  {
    id: "helper_01",
    name: "Pn. Azimah binti Halim",
    phone: "+60123456789",
    relationship: "Primary Babysitter (Nanny)",
    notes: "Shares allergy logs for baby Alisha. Read-only link sent."
  },
  {
    id: "helper_02",
    name: "Dr. Selvamathan (Pediatrician)",
    phone: "+60198884321",
    relationship: "Family Pediatrician",
    notes: "Damansara Medical Centre Clinic"
  },
  {
    id: "helper_03",
    name: "Grandma Rosie",
    phone: "+60172223334",
    relationship: "Maternal Grandmother",
    notes: "Feeds kids on weekends. Needs to watch out for coconut allergens in Santan."
  }
];

export default function HelpersDirectory({
  lang,
  theme,
  triggerToast,
  readOnlyMode
}: HelpersDirectoryProps) {
  const [helpers, setHelpers] = useState<HelperContact[]>(() => {
    const saved = localStorage.getItem("foodwise_helpers");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return DEFAULT_HELPERS;
  });

  // Editor Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formRelationship, setFormRelationship] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const saveToLocalStorage = (newHelpers: HelperContact[]) => {
    setHelpers(newHelpers);
    localStorage.setItem("foodwise_helpers", JSON.stringify(newHelpers));
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormName("");
    setFormPhone("+60");
    setFormRelationship("");
    setFormNotes("");
    setShowModal(true);
  };

  const openEditModal = (h: HelperContact) => {
    setEditingId(h.id);
    setFormName(h.name);
    setFormPhone(h.phone);
    setFormRelationship(h.relationship);
    setFormNotes(h.notes || "");
    setShowModal(true);
  };

  const handleDeleteHelper = (id: string, name: string) => {
    const updated = helpers.filter(h => h.id !== id);
    saveToLocalStorage(updated);
    triggerToast(
      lang === 'en' 
        ? `Removed care coordinator ${name} successfully!` 
        : `Kenalan pembantu ${name} berjaya dibuang!`, 
      "info"
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPhone.trim()) {
      triggerToast(lang === 'en' ? "Please complete required fields!" : "Sila lengkapkan butiran wajib!", "warn");
      return;
    }

    const payload: HelperContact = {
      id: editingId || `helper_${Date.now()}`,
      name: formName.trim(),
      phone: formPhone.trim(),
      relationship: formRelationship.trim() || "Care Coordinator",
      notes: formNotes.trim() || undefined
    };

    if (editingId) {
      const updated = helpers.map(h => h.id === editingId ? payload : h);
      saveToLocalStorage(updated);
      triggerToast(lang === 'en' ? "Care coordinator contact updated!" : "Kenalan pembantu berjaya dikemaskini!", "success");
    } else {
      const updated = [...helpers, payload];
      saveToLocalStorage(updated);
      triggerToast(lang === 'en' ? "New care coordinator added successfully!" : "Pembantu keluarga berjaya ditambah!", "success");
    }

    setShowModal(false);
  };

  // NATIVE SMS TRIGGER FOR MOBILE PHONES
  const handleSmsTrigger = (phone: string, name: string) => {
    let inviteProfileId = "1";
    const savedActive = localStorage.getItem("foodwise_active_account_id");
    if (savedActive) {
      inviteProfileId = savedActive;
    } else {
      const savedAccounts = localStorage.getItem("foodwise_accounts");
      if (savedAccounts) {
        try {
          const parsed = JSON.parse(savedAccounts);
          if (parsed && parsed.length > 0) {
            inviteProfileId = parsed[0].id;
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
    const shareUrl = `${window.location.origin}?read_only_profile=${inviteProfileId}&synced=true`;

    const rawText = lang === 'en' 
      ? `Hello ${name}, I am sharing our live FoodWise allergy logs so you can check safe ingredients for the children. Please view our synced profile logs here: ${shareUrl}`
      : `Salam ${name}, saya berkongsi log alahan FoodWise keluarga untuk semakan ramuan makanan selamat anak-anak. Sila lihat log profil kami yang telah disegerakkan di sini: ${shareUrl}`;

    const defaultText = encodeURIComponent(rawText);
    // standard sms: URL scheme
    window.location.href = `sms:${phone}?body=${defaultText}`;
    triggerToast(lang === 'en' ? "Launching local secure SMS application..." : "Membuka aplikasi SMS peranti...", "success");
  };

  // NATIVE WHATSAPP TRIGGER FOR MOBILE PHONES
  const handleWhatsAppTrigger = (phone: string, name: string) => {
    const cleanPhone = phone.replace(/[^0-9+]/g, ''); // leave only numbers and + sign

    let inviteProfileId = "1";
    const savedActive = localStorage.getItem("foodwise_active_account_id");
    if (savedActive) {
      inviteProfileId = savedActive;
    } else {
      const savedAccounts = localStorage.getItem("foodwise_accounts");
      if (savedAccounts) {
        try {
          const parsed = JSON.parse(savedAccounts);
          if (parsed && parsed.length > 0) {
            inviteProfileId = parsed[0].id;
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
    const shareUrl = `${window.location.origin}?read_only_profile=${inviteProfileId}&synced=true`;

    const rawText = lang === 'en'
      ? `Hello ${name}, sharing our FoodWise Family allergy dashboard so you are fully updated on our culinary restrictions. Please view our synced profile logs here: ${shareUrl}`
      : `Salam ${name}, berkongsi papan pemuka alahan keluarga dari FoodWise untuk maklumat sekatan diet harian. Sila lihat log profil kami yang telah disegerakkan di sini: ${shareUrl}`;

    const text = encodeURIComponent(rawText);
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
    triggerToast(lang === 'en' ? "Launching WhatsApp messaging window..." : "Muka pemesejan WhatsApp sedang dibuka...", "success");
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-rose-100 dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-black text-rose-600 flex items-center gap-2">
            <Shield className="w-6 h-6 shrink-0 text-rose-600" />
            {lang === 'en' ? "Care Coordinators & Helpers" : "Penyelaras Penjagaan & Pembantu"}
          </h2>
          <p className="text-xs text-slate-500 font-bold">
            {lang === 'en' 
              ? "Coordinate safety guidelines, text baby food handlers, and manage read-only caregiver sync logs." 
              : "Urus talian pemesejan pembantu penjaga, hantar SMS/WhatsApp, dan tetapkan had baca sahaja."}
          </p>
        </div>

        {!readOnlyMode && (
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            {lang === 'en' ? "Add Coordinator" : "Tambah Penyelia"}
          </button>
        )}
      </div>

      {/* DISPATCH ROLES NOTE */}
      <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 text-xs text-slate-500 font-medium flex items-start gap-2.5">
        <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
        <p>
          {lang === 'en'
            ? "To coordinate care, go to the 'Family Profiles' tab and generate a synced Read-Only caregiver invite token. This allows assistants to check allergen matches in real-time but locks them out of editing dietary profiles or mutating kitchen content."
            : "Untuk penyelarasan, sila buka tab 'Profil Ahli Keluarga' untuk menjana pautan baca-sahaja Penjaga. Ia membolehkan penyelia menyemak alahan anak secara langsung tanpa menjejaskan simpanan peti makanan dapur."}
        </p>
      </div>

      {/* HELPERS ROSTER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {helpers.map((h) => (
          <div 
            key={h.id}
            className={`p-5 rounded-3xl border flex flex-col justify-between ${
              theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-rose-100 text-zinc-900'
            }`}
          >
            <div className="space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="text-sm font-black text-rose-600">{h.name}</h4>
                  <span className="text-[9px] bg-slate-100 dark:bg-zinc-850 py-0.5 px-2 rounded-full font-bold uppercase text-slate-500 mt-1 inline-block">
                    {h.relationship}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-slate-400">{h.phone}</span>
              </div>

              {h.notes && (
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed italic">
                  "{h.notes}"
                </p>
              )}

              {/* SMS & WHATSAPP LAUNCHERS (NO CALL BUTTONS IN DIRECT CUSTOM APP ACCORDING TO PROMPT) */}
              <div className="grid grid-cols-2 gap-3.5 pt-2">
                <button
                  onClick={() => handleSmsTrigger(h.phone, h.name)}
                  className="py-2.5 px-3 bg-zinc-100 dark:bg-zinc-805 hover:bg-rose-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-slate-200 hover:text-rose-600 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-1.5 cursor-pointer border border-zinc-200/50 dark:border-zinc-800 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  SMS Device
                </button>

                <button
                  onClick={() => handleWhatsAppTrigger(h.phone, h.name)}
                  className="py-2.5 px-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-[10px] font-black uppercase flex items-center justify-center gap-1.5 cursor-pointer border border-emerald-55/10 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                  WhatsApp
                </button>
              </div>
            </div>

            {!readOnlyMode && (
              <div className="flex justify-end gap-1.5 border-t border-rose-100/40 dark:border-zinc-800/40 pt-2.5 mt-4">
                <button
                  onClick={() => openEditModal(h)}
                  className="p-1.5 border border-slate-200/50 dark:border-zinc-800 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-50 cursor-pointer"
                  title={lang === 'en' ? "Edit Contact" : "Ubah Kenalan"}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteHelper(h.id, h.name)}
                  className="p-1.5 border border-slate-200/50 dark:border-zinc-800 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title={lang === 'en' ? "Delete Contact" : "Padam Kenalan"}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}

        {helpers.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400 text-xs font-black uppercase">
            {lang === 'en' ? "No caregivers coordinated yet." : "Tiada kenalan pembantu berdaftar."}
          </div>
        )}
      </div>

      {/* ADD/EDIT COORDINATOR CONFIG MODAL */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-md p-6 rounded-3xl shadow-2xl border ${
                theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-rose-100 text-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b">
                <h3 className="font-black text-xs tracking-tight uppercase text-rose-600">
                  {editingId ? (lang === 'en' ? "Edit Coordinator" : "Ubah Kenalan Pembantu") : (lang === 'en' ? "Add Coordinator" : "Tambah Kenalan Pembantu")}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-rose-600 font-extrabold">✕</button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Coordinator Name" : "Nama Penyelia"}</label>
                  <input 
                    type="text" 
                    value={formName} 
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Grandma Rosie"
                    className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold focus:border-rose-500 ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-rose-100'
                    }`}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Phone Number" : "Talian Telefon"}</label>
                    <input 
                      type="text" 
                      value={formPhone} 
                      onChange={(e) => setFormPhone(e.target.value)}
                      placeholder="+6012345678"
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-mono font-bold focus:border-rose-500 ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-rose-100'
                      }`}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Relationship Tag" : "Hubungan Khas"}</label>
                    <input 
                      type="text" 
                      value={formRelationship} 
                      onChange={(e) => setFormRelationship(e.target.value)}
                      placeholder="e.g. Babysitter, Grandma"
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold focus:border-rose-500 ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-rose-100'
                      }`}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Medical Guidelines Note (optional)" : "Nota Panduan Alahan Khas"}</label>
                  <textarea 
                    value={formNotes} 
                    onChange={(e) => setFormNotes(e.target.value)}
                    placeholder="Requires milk-free alternatives in morning meals"
                    rows={3}
                    className={`w-full p-2.5 text-xs rounded-xl border-2 font-medium focus:border-rose-500 ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-rose-100'
                    }`}
                  />
                </div>

                <div className="flex gap-2 justify-end pt-3 border-t">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 text-xs font-bold text-slate-550 border rounded-xl hover:bg-slate-50 cursor-pointer"
                  >
                    {lang === 'en' ? "Cancel" : "Batal"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase rounded-xl cursor-pointer"
                  >
                    {lang === 'en' ? "Save Contact" : "Simpan Hubungan"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

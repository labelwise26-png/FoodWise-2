import React, { useState, useRef } from 'react';
import { User, Users, Plus, Edit2, Trash2, Upload, Check, ChevronDown, Sparkles, Share2, Shield, Eye, Lock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from './Sidebar';

interface ProfilesDashboardProps {
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  accounts: UserProfile[];
  currentAccountId: string;
  onSelectAccount: (id: string) => void;
  onUpdateAccounts: (updated: UserProfile[]) => void;
  triggerToast: (msg: string, type?: 'success' | 'warn' | 'info') => void;
  readOnlyMode?: boolean;
  tier?: string;
  triggerPaywall?: (reason: string) => void;
  sharedProfileIds?: string[];
  addSharedProfileId?: (id: string) => void;
}

const ALLERGEN_OPTIONS = [
  "Kacang (Peanuts)",
  "Belacan / Udang (Crustaceans)",
  "Santan (Coconut)",
  "Telur (Egg)",
  "Kicap / Soya (Soy)",
  "Tepung Gandum (Wheat Gluten)"
];

const DIETARY_CHOICES = [
  "Halal Verified Only",
  "Halal & Vegetarian",
  "Gluten Free Only",
  "Low Sodium (Darah Tinggi)",
  "Lactose Free",
  "No Sugar / Diabetic-Friendly",
  "No Restrictions"
];

const ACTIVITY_MULTIPLIERS = {
  "Sedentary": 1.2,
  "Lightly Active": 1.375,
  "Moderately Active": 1.55,
  "Very Active": 1.725
};

export default function ProfilesDashboard({
  lang,
  theme,
  accounts,
  currentAccountId,
  onSelectAccount,
  onUpdateAccounts,
  triggerToast,
  readOnlyMode,
  tier = 'free',
  triggerPaywall,
  sharedProfileIds = [],
  addSharedProfileId
}: ProfilesDashboardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Modal for editing/adding
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null); // null means creating

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formRole, setFormRole] = useState("Family Member");
  const [formDietary, setFormDietary] = useState("No Restrictions");
  const [formAllergens, setFormAllergens] = useState<string[]>([]);
  const [formAge, setFormAge] = useState<number>(30);
  const [formGender, setFormGender] = useState<"Male" | "Female">("Male");
  const [formHeight, setFormHeight] = useState<number>(170); // cm
  const [formWeight, setFormWeight] = useState<number>(65); // kg
  const [formActivity, setFormActivity] = useState<keyof typeof ACTIVITY_MULTIPLIERS>("Moderately Active");
  const [formAvatar, setFormAvatar] = useState("");
  const [customAllergenField, setCustomAllergenField] = useState("");

  const [activeUploadId, setActiveUploadId] = useState<string | null>(null);

  // Invitation Link Generator state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteProfileId, setInviteProfileId] = useState<string | null>(null);

  // Modern State-Driven Delete Confirmation dialog
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<{ id: string; name: string } | null>(null);

  const getBmi = (weight: number, height: number) => {
    if (!weight || !height) return 0;
    const heightM = height / 100;
    return Number((weight / (heightM * heightM)).toFixed(1));
  };

  const getBmiCategory = (bmi: number) => {
    if (bmi < 18.5) return { label: lang === 'en' ? "Underweight" : "Kurang Berat", color: "text-sky-500 bg-sky-500/10" };
    if (bmi < 24.9) return { label: lang === 'en' ? "Healthy weight" : "Berat Normal", color: "text-emerald-500 bg-emerald-500/10" };
    if (bmi < 29.9) return { label: lang === 'en' ? "Overweight" : "Lebih Berat", color: "text-amber-500 bg-amber-500/10" };
    return { label: lang === 'en' ? "Obese" : "Obesiti", color: "text-rose-500 bg-rose-500/10" };
  };

  const calculateDailyCalories = (
    weight: number,
    height: number,
    age: number,
    gender: "Male" | "Female",
    activity: keyof typeof ACTIVITY_MULTIPLIERS
  ) => {
    if (!weight || !height || !age) return 0;
    let bmr = 0;
    if (gender === "Male") {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
    const factor = ACTIVITY_MULTIPLIERS[activity] || 1.25;
    return Math.round(bmr * factor);
  };

  const openAddForm = () => {
    if (tier === 'free' && accounts.length >= 5) {
      if (triggerPaywall) {
        triggerPaywall(
          lang === 'en'
            ? "You have reached the limit of 5 family profiles on the Free plan."
            : "Anda telah mencapai had 5 profil keluarga pada pelan Percuma."
        );
      } else {
        triggerToast(
          lang === 'en' 
            ? "Upgrade to Premium to manage more than 5 profiles!" 
            : "Naik taraf ke Premium untuk mengurus lebih daripada 5 profil!", 
          "warn"
        );
      }
      return;
    }

    setEditingProfileId(null);
    setFormName("");
    setFormEmail("");
    setFormRole("Family Member");
    setFormDietary("No Restrictions");
    setFormAllergens([]);
    setFormAge(25);
    setFormGender("Male");
    setFormHeight(165);
    setFormWeight(60);
    setFormActivity("Moderately Active");
    setFormAvatar("");
    setCustomAllergenField("");
    setShowFormModal(true);
  };

  const openEditForm = (prof: UserProfile & any) => {
    setEditingProfileId(prof.id);
    setFormName(prof.name);
    setFormEmail(prof.email || "");
    setFormRole(prof.role || "Family Member");
    setFormDietary(prof.dietaryPreference || "No Restrictions");
    setFormAllergens(prof.allergens || []);
    setFormAge(prof.age || 32);
    setFormGender(prof.gender || "Male");
    setFormHeight(prof.height || 170);
    setFormWeight(prof.weight || 65);
    setFormActivity(prof.activityLevel || "Moderately Active");
    setFormAvatar(prof.avatar || "");
    setCustomAllergenField("");
    setShowFormModal(true);
  };

  const handleDeleteProfile = (id: string, name: string) => {
    if (id === "1") {
      triggerToast(lang === 'en' ? "The primary personal account profile cannot be deleted!" : "Profil akaun peribadi utama tidak boleh dipadam!", "warn");
      return;
    }
    setProfileToDelete({ id, name });
    setShowDeleteModal(true);
  };

  const confirmDeleteProfile = () => {
    if (!profileToDelete) return;
    const { id, name } = profileToDelete;
    const updated = accounts.filter(a => a.id !== id);
    onUpdateAccounts(updated);
    if (currentAccountId === id) {
      onSelectAccount("1");
    }
    triggerToast(lang === 'en' ? `Removed ${name}'s family safety profile successfully.` : `Profil keselamatan ${name} berjaya dipadam.`, "info");
    setShowDeleteModal(false);
    setProfileToDelete(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      triggerToast(lang === 'en' ? "Please enter a valid profile name!" : "Sila masukkan nama profil!", "warn");
      return;
    }

    const calculatedBmi = getBmi(formWeight, formHeight);
    const calculatedKcal = calculateDailyCalories(formWeight, formHeight, formAge, formGender, formActivity);

    const profileData: any = {
      id: editingProfileId || `profile_${Date.now()}`,
      name: formName.trim(),
      email: formEmail.trim(),
      role: formRole,
      dietaryPreference: formDietary,
      allergens: formAllergens,
      age: formAge,
      gender: formGender,
      height: formHeight,
      weight: formWeight,
      activityLevel: formActivity,
      bmi: calculatedBmi,
      dailyCalorieGoal: calculatedKcal,
      avatar: formAvatar
    };

    if (editingProfileId) {
      // Edit existing
      const updated = accounts.map(a => a.id === editingProfileId ? { ...a, ...profileData } : a);
      onUpdateAccounts(updated);
      triggerToast(lang === 'en' ? `${formName}'s profile has been updated.` : `Profil ${formName} telah dikemaskini.`, "success");
    } else {
      // Create new
      const updated = [...accounts, profileData];
      onUpdateAccounts(updated);
      triggerToast(lang === 'en' ? `${formName}'s family profile added.` : `Profil keluarga ${formName} telah ditambah.`, "success");
    }

    setShowFormModal(false);
  };

  const triggerProfilePhotoSelection = (targetId: string | null) => {
    setActiveUploadId(targetId);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = reader.result as string;
        if (showFormModal) {
          setFormAvatar(base64Data);
        } else if (activeUploadId) {
          const updated = accounts.map(a => a.id === activeUploadId ? { ...a, avatar: base64Data } : a);
          onUpdateAccounts(updated);
          triggerToast(lang === 'en' ? "Profile photo successfully updated!" : "Gambar profil berjaya dikemaskini!", "success");
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const toggleFormAllergen = (all: string) => {
    setFormAllergens(prev => 
      prev.includes(all) ? prev.filter(x => x !== all) : [...prev, all]
    );
  };

  const handleGenerateInviteLink = (profId: string) => {
    if (tier === 'free' && !sharedProfileIds.includes(profId) && sharedProfileIds.length >= 1) {
      if (triggerPaywall) {
        triggerPaywall(
          lang === 'en'
            ? "You have reached the limit of 1 shared profile link on the Free plan."
            : "Anda telah mencapai had 1 pautan profil dikongsi pada pelan Percuma."
        );
      } else {
        triggerToast(
          lang === 'en'
            ? "Upgrade to Premium to share more family profiles!"
            : "Naik taraf ke Premium untuk berkongsi lebih profil keluarga!",
          "warn"
        );
      }
      return;
    }

    setInviteProfileId(profId);
    setShowInviteModal(true);
  };

  const handleCopyInviteLink = () => {
    if (!inviteProfileId) return;
    const shareUrl = `${window.location.origin}?read_only_profile=${inviteProfileId}&synced=true`;
    navigator.clipboard.writeText(shareUrl);
    
    if (addSharedProfileId) {
      addSharedProfileId(inviteProfileId);
    }

    triggerToast(lang === 'en' ? "Read-Only Caregiver invite copy verified to clipboard!" : "Pautan jemputan Penjaga Baca-Sahaja disalin pada papan keratan!", "success");
    setShowInviteModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Hidden File Input for high quality base64 processing */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleLogoFileChange}
        accept="image/*" 
        className="hidden" 
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 border-rose-100 dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-black text-rose-600 flex items-center gap-2">
            <Users className="w-6 h-6 shrink-0" />
            {lang === 'en' ? "Family Profiles Hub" : "Hab Profil Ahli Keluarga"}
          </h2>
          <p className="text-xs text-slate-500 font-bold">
            {lang === 'en' 
              ? "Integrate family nutritional logs, check individual BMIs, and evaluate health allergies." 
              : "Urus pemakanan seisi rumah, kira BMI & keperluan kalori secara dinamik."}
          </p>
        </div>

        {!readOnlyMode && (
          <button
            onClick={openAddForm}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            {lang === 'en' ? "Add Family Profile" : "Tambah Profil Keluarga"}
          </button>
        )}
      </div>

      {/* FAMILY PROFILES GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((prof: any) => {
          const profileBmi = prof.bmi || getBmi(prof.weight || 65, prof.height || 170);
          const bmiCat = getBmiCategory(profileBmi);
          const dailyKcal = prof.dailyCalorieGoal || calculateDailyCalories(prof.weight || 65, prof.height || 170, prof.age || 30, prof.gender || 'Male', prof.activityLevel || 'Moderately Active');
          const isCurrentActive = prof.id === currentAccountId;

          return (
            <div 
              key={prof.id}
              className={`p-6 rounded-3xl border transition-all relative flex flex-col justify-between ${
                isCurrentActive 
                  ? 'bg-rose-500/10 border-rose-500/30' 
                  : (theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-rose-100')
              }`}
            >
              {isCurrentActive && (
                <span className="absolute top-4 right-4 bg-rose-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                  {lang === 'en' ? "Active profile" : "Profil utama"}
                </span>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  {/* Clickable Profile photo upload */}
                  <div 
                    onClick={() => {
                      if (readOnlyMode) return;
                      triggerProfilePhotoSelection(prof.id);
                    }}
                    className={`relative group shrink-0 ${readOnlyMode ? 'cursor-default' : 'cursor-pointer'}`}
                    title={readOnlyMode ? undefined : (lang === 'en' ? "Click to edit personal profile photo" : "Klik untuk muat naik gambar peribadi")}
                  >
                    {prof.avatar ? (
                      <img 
                        src={prof.avatar} 
                        alt={prof.name} 
                        className="w-14 h-14 rounded-full object-cover border-2 border-rose-500/80 shadow-md" 
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center font-black text-lg border-2 border-rose-400 shadow-md uppercase">
                        {prof.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/45 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload className="w-4 h-4 text-white" />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] uppercase tracking-wider text-slate-400 font-extrabold">{prof.role}</p>
                    <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 truncate mt-0.5">{prof.name}</h3>
                    <p className="text-[11px] text-slate-400 font-bold truncate leading-none mt-0.5">{prof.email || "family@foodwise.my"}</p>
                  </div>
                </div>

                <hr className="border-rose-100 dark:border-zinc-800" />

                {/* AGE & STATS SUMMARY */}
                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800/40">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block">{lang === 'en' ? "Gender & Age" : "Jantina & Umur"}</span>
                    <strong className="text-xs text-zinc-800 dark:text-zinc-200">
                      {prof.gender === 'Female' ? '👩' : '👨'} {prof.age || 30} yr
                    </strong>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800/40">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider block">{lang === 'en' ? "Height & Weight" : "Tinggi & Berat"}</span>
                    <strong className="text-xs text-zinc-800 dark:text-zinc-200">
                      {prof.height || 170}cm | {prof.weight || 65}kg
                    </strong>
                  </div>
                </div>

                {/* AUTOMATIC FORM BMI & CALORIES TARGET CHECK */}
                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800/40 flex flex-col justify-center">
                    <span className="text-[9px] text-slate-400 uppercase block">{lang === 'en' ? "Auto Calculated BMI" : "BMI Dikira-Auto"}</span>
                    <strong className="text-xs font-black text-rose-600 font-mono mt-0.5">
                      {profileBmi}
                    </strong>
                    <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-full mt-1.5 mx-auto ${bmiCat.color}`}>
                      {bmiCat.label}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800/40 flex flex-col justify-center">
                    <span className="text-[9px] text-slate-400 uppercase block">{lang === 'en' ? "Calorie Target" : "Sasaran Kalori / Day"}</span>
                    <strong className="text-xs font-black text-emerald-600 font-mono mt-0.5">
                      {dailyKcal} kcal
                    </strong>
                    <span className="text-[8.5px] text-slate-400 italic block mt-1.5 font-semibold">
                      {prof.activityLevel || "Moderately Active"}
                    </span>
                  </div>
                </div>

                {/* ALLERGENS AND PREFERENCE TAGS */}
                <div className="space-y-2">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider mb-1">{lang === 'en' ? "Diet Concern" : "Kebimbangan Diet"}</span>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-xs font-black text-zinc-800 dark:text-zinc-200 bg-rose-500/10 py-1 px-2.5 rounded-lg border border-rose-200/50 inline-block">
                        🏷️ {prof.dietaryPreference || "No Restrictions"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block tracking-wider mb-1">{lang === 'en' ? "Active Allergy Rules" : "Ketentuan Alahan Aktif"}</span>
                    <div className="flex flex-wrap gap-1">
                      {prof.allergens && prof.allergens.length > 0 ? (
                        prof.allergens.map((all: string, i: number) => (
                          <span key={i} className="text-[9px] font-extrabold bg-amber-500/10 text-amber-600 dark:text-amber-400 py-0.5 px-2 rounded-md border border-amber-500/15">
                            ⚠️ {all}
                          </span>
                        ))
                      ) : (
                        <span className="text-[9px] text-emerald-600 bg-emerald-500/10 py-0.5 px-2 rounded-md font-bold">
                          ✓ {lang === 'en' ? "No allergy markers set" : "Tiada ketentuan alahan"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* ACTION BUTTONS: SWAP PROFILE / EDIT / DELETE / SHARE INVITE */}
              <div className="flex items-center gap-1.5 mt-5 pt-3 border-t border-rose-100/40 dark:border-zinc-800/40">
                {!isCurrentActive && (
                  <button
                    onClick={() => {
                      onSelectAccount(prof.id);
                      triggerToast(lang === 'en' ? `Active profile switched to ${prof.name}` : `Profil utama ditukar kepada ${prof.name}`, "success");
                    }}
                    className="p-2 bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-rose-600 text-xs font-black uppercase rounded-lg flex-1 cursor-pointer"
                  >
                    {lang === 'en' ? "Activate" : "Aktifkan"}
                  </button>
                )}
                
                {!readOnlyMode && (
                  <button
                    onClick={() => openEditForm(prof)}
                    title={lang === 'en' ? "Edit Profile Settings" : "Ubah Tetapan Profil"}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-850 text-slate-400 hover:text-rose-600 border border-slate-200/50 dark:border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                )}

                {!readOnlyMode && (
                  <button
                    onClick={() => handleGenerateInviteLink(prof.id)}
                    title={lang === 'en' ? "Invite caregiver (Synced Read-Only View of family members details)" : "Jemput Penjaga (Pandangan Baca-Sahaja keluarga)"}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-zinc-850 text-slate-400 hover:text-emerald-600 border border-slate-200/50 dark:border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                )}

                {!readOnlyMode && prof.id !== "1" && (
                  <button
                    onClick={() => handleDeleteProfile(prof.id, prof.name)}
                    title={lang === 'en' ? "Delete Profile" : "Padam Profil"}
                    className="p-2 bg-rose-50 dark:bg-rose-950/25 text-rose-500 hover:text-white hover:bg-rose-600 dark:hover:bg-rose-600 border border-rose-100 dark:border-rose-950/40 dark:hover:border-rose-600 rounded-lg cursor-pointer transition-all duration-250 shadow-3xs hover:scale-105 active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* FORM MODAL: ADD / EDIT DIALOG */}
      <AnimatePresence>
        {showFormModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className={`w-full max-w-lg p-6 rounded-3xl shadow-2xl border flex flex-col max-h-[90vh] overflow-y-auto ${
                theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-rose-100 text-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 mb-4">
                <h3 className="font-black text-sm tracking-tight uppercase text-rose-600">
                  {editingProfileId 
                    ? (lang === 'en' ? "Edit Family Profile" : "Kemaskini Profil Keluarga") 
                    : (lang === 'en' ? "Add Family Member Profile" : "Tambah Profil Keluarga Baharu")}
                </h3>
                <button 
                  onClick={() => setShowFormModal(false)}
                  className="p-1 text-slate-450 hover:text-rose-600 font-extrabold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* PHOTO PREVIEW & TRIGGER */}
                <div className="flex items-center gap-4 bg-rose-500/5 p-3 rounded-2xl border border-rose-500/10">
                  <div 
                    onClick={() => triggerProfilePhotoSelection(null)}
                    className="relative w-16 h-16 rounded-full group cursor-pointer shrink-0"
                    title="Upload picture"
                  >
                    {formAvatar ? (
                      <img src={formAvatar} alt="form avatar" className="w-full h-full rounded-full object-cover border-2 border-rose-500" />
                    ) : (
                      <div className="w-full h-full rounded-full bg-rose-105 text-rose-600 border-2 border-rose-200 flex items-center justify-center font-bold text-[10px] uppercase">
                        TAP PIC
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/45 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-black">{lang === 'en' ? "Profile Photo" : "Gambar Profil"}</h4>
                    <p className="text-[10px] text-slate-400 font-bold">{lang === 'en' ? "Click to load local photo device" : "Klik untuk pilih fail daripada peranti"}</p>
                  </div>
                </div>

                {/* NAME & EMAIL FIELDS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Full Name" : "Nama Penuh"}</label>
                    <input 
                      type="text" 
                      value={formName} 
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Alisha Tan"
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                      }`}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Email Address (optional)" : "Alamat E-mel (pilihan)"}</label>
                    <input 
                      type="email" 
                      value={formEmail} 
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="alisha@family.my"
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                      }`}
                    />
                  </div>
                </div>

                {/* ROLE & GENDER */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Role" : "Kategori"}</label>
                    <select
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value)}
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                      }`}
                    >
                      <option value="Personal Account">Personal Account</option>
                      <option value="Family Member">Family Member</option>
                      <option value="Elderly Care Profile">Elderly Care Profile</option>
                      <option value="Child Profile">Child Profile</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Biological Gender" : "Jantina Biologi"}</label>
                    <select
                      value={formGender}
                      onChange={(e) => setFormGender(e.target.value as any)}
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                      }`}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                {/* STATS: AGE, HEIGHT, WEIGHT */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Age (years)" : "Umur (tahun)"}</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="120"
                      value={formAge} 
                      onChange={(e) => setFormAge(Number(e.target.value))}
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-mono font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100'
                      }`}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Height (cm)" : "Tinggi (cm)"}</label>
                    <input 
                      type="number" 
                      min="40" 
                      max="250"
                      value={formHeight} 
                      onChange={(e) => setFormHeight(Number(e.target.value))}
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-mono font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100'
                      }`}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Weight (kg)" : "Berat (kg)"}</label>
                    <input 
                      type="number" 
                      min="3" 
                      max="300"
                      value={formWeight} 
                      onChange={(e) => setFormWeight(Number(e.target.value))}
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-mono font-bold ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100'
                      }`}
                      required
                    />
                  </div>
                </div>

                {/* ACTIVITY LEVEL */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Physical Activity Level" : "Tahap Aktiviti Fizikal"}</label>
                  <select
                    value={formActivity}
                    onChange={(e) => setFormActivity(e.target.value as any)}
                    className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                    }`}
                  >
                    <option value="Sedentary">Sedentary (No exercise, Desk life)</option>
                    <option value="Lightly Active">Lightly Active (Light exercise 1-3 days/week)</option>
                    <option value="Moderately Active">Moderately Active (Moderate exercise 3-5 days/week)</option>
                    <option value="Very Active">Very Active (Heavy sports 6-7 days/week)</option>
                  </select>
                {/* DIETARY PREFERENCES */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Dietary concern" : "Diet Pilihan"}</label>
                  <select
                    value={DIETARY_CHOICES.includes(formDietary) ? formDietary : "Custom"}
                    onChange={(e) => {
                      if (e.target.value === "Custom") {
                        setFormDietary("Custom");
                      } else {
                        setFormDietary(e.target.value);
                      }
                    }}
                    className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                    }`}
                  >
                    {DIETARY_CHOICES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                    <option value="Custom">{lang === 'en' ? "Custom / Other..." : "Lain-lain / Khas..."}</option>
                  </select>
                  {(formDietary === "Custom" || (formDietary && !DIETARY_CHOICES.includes(formDietary))) && (
                    <div className="space-y-1 mt-1.5 animate-fadeIn">
                      <input 
                        type="text" 
                        value={formDietary === "Custom" ? "" : formDietary}
                        onChange={(e) => setFormDietary(e.target.value)}
                        placeholder={lang === 'en' ? "Enter custom dietary concern..." : "Masukkan kebimbangan diet khas..."}
                        className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold ${
                          theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                        }`}
                      />
                    </div>
                  )}
                </div>

                {/* ALLERGENS CHECKLIST */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block">{lang === 'en' ? "Medical Allergen Restrictions" : "Sekatan Alahan Perubatan"}</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {ALLERGEN_OPTIONS.map((all) => {
                      const isChecked = formAllergens.includes(all);
                      return (
                        <button
                          type="button"
                          key={all}
                          onClick={() => toggleFormAllergen(all)}
                          className={`p-2.5 text-left rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer transition-all ${
                            isChecked 
                              ? 'bg-amber-500/10 border-amber-500/40 text-amber-600' 
                              : 'bg-zinc-50 dark:bg-zinc-800 border-slate-200/50 dark:border-zinc-700 text-slate-400'
                          }`}
                        >
                          <span>{all}</span>
                          {isChecked && <Check className="w-3.5 h-3.5 text-amber-500" />}
                        </button>
                      );
                    })}
                    {formAllergens.filter(alg => !ALLERGEN_OPTIONS.includes(alg)).map((alg) => (
                      <button
                        type="button"
                        key={alg}
                        onClick={() => setFormAllergens(formAllergens.filter(a => a !== alg))}
                        className="p-2.5 text-left rounded-xl border text-[11px] font-bold flex items-center justify-between cursor-pointer transition-all bg-amber-500/10 border-amber-500/40 text-amber-600 animate-fadeIn"
                      >
                        <span className="flex items-center gap-1.5">
                          <span>🚨</span>
                          <span>{alg}</span>
                        </span>
                        <X className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      </button>
                    ))}
                  </div>
                  {/* Custom Allergen Tag addition */}
                  <div className="flex gap-2 mt-1.5">
                    <input 
                      type="text"
                      placeholder={lang === 'en' ? "Add custom allergy restriction..." : "Tambah sekatan alahan..."}
                      value={customAllergenField}
                      onChange={(e) => setCustomAllergenField(e.target.value)}
                      className={`flex-1 p-2 text-xs font-semibold rounded-xl border-2 ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customAllergenField.trim()) {
                          const tag = customAllergenField.trim();
                          if (!formAllergens.includes(tag)) {
                            setFormAllergens([...formAllergens, tag]);
                          }
                          setCustomAllergenField("");
                        }
                      }}
                      className="px-3.5 bg-amber-600 hover:bg-amber-750 text-white text-xs font-black rounded-xl cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

                <div className="flex gap-2 justify-end pt-3 border-t border-rose-100/30">
                  <button
                    type="button"
                    onClick={() => setShowFormModal(false)}
                    className="px-5 py-2.5 text-xs font-bold text-slate-550 border rounded-xl hover:bg-slate-50 cursor-pointer"
                  >
                    {lang === 'en' ? "Cancel" : "Batal"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase rounded-xl cursor-pointer shadow-md"
                  >
                    {lang === 'en' ? "Save Profile" : "Simpan Profil"}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CAREGIVER INVITATION COPIER DIALOG */}
      <AnimatePresence>
        {showInviteModal && inviteProfileId && (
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
                <div className="flex items-center gap-2">
                  <Share2 className="text-emerald-500 w-5 h-5" />
                  <h3 className="font-extrabold text-sm tracking-tight uppercase">
                    {lang === 'en' ? "Caregiver Invite Generator" : "Penjana Jemputan Penjaga"}
                  </h3>
                </div>
                <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-rose-600 font-extrabold">✕</button>
              </div>

              <div className="space-y-4">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 font-bold flex items-start gap-2.5">
                  <Shield className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <p>
                    {lang === 'en' 
                      ? "This link grants synchronised read-only dashboard permissions. Invited caregivers can check safe ingredients but are restricted from editing or accessing kitchen inventory logs."
                      : "Pautan ini memberikan akses pemantauan baca-sahaja. Pembantu dibenarkan melihat alahan tetapi dilarang daripada memadam ramuan dapur."}
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Generated Shared Link:</span>
                  <div className="p-3 bg-slate-55 rounded-xl border border-dashed font-mono text-[10.5px] break-all leading-relaxed text-zinc-500 select-all">
                    {window.location.origin}?read_only_profile={inviteProfileId}&synced=true
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase rounded-xl tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-4 h-4" />
                  {lang === 'en' ? "Copy Link to Clipboard" : "Salin Pautan ke Clipboard"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* STATEFUL DISCRETE DELETE CONFIRMATION DIALOG */}
      <AnimatePresence>
        {showDeleteModal && profileToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 15 }}
              className={`w-full max-w-md p-6 rounded-3xl shadow-2xl border ${
                theme === 'dark' ? 'bg-zinc-950 border-rose-950/40 text-white' : 'bg-white border-rose-100 text-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-rose-500/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-rose-500/10 flex items-center justify-center">
                    <Trash2 className="text-rose-600 w-5 h-5 animate-pulse" />
                  </div>
                  <h3 className="font-black text-sm tracking-tight uppercase text-rose-600">
                    {lang === 'en' ? "Delete Safety Profile?" : "Padam Profil Keselamatan?"}
                  </h3>
                </div>
                <button 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setProfileToDelete(null);
                  }} 
                  className="p-1 text-slate-400 hover:text-rose-600 font-extrabold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-800 dark:text-amber-300 font-bold block leading-relaxed">
                  <p className="mb-2">
                    ⚠️ <strong>{lang === 'en' ? "Warning:" : "Amaran:"}</strong>{' '}
                    {lang === 'en' 
                      ? `Deleting ${profileToDelete.name}'s profile will instantly erase their allergen constraints, BMI history metrics, and custom food concern logs.`
                      : `Memadam profil ${profileToDelete.name} akan memadamkan had alahan, metrik sejarah BMI, dan rekod diet khas rujukan mereka serta-merta.`}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {lang === 'en'
                      ? "This action is irreversible inside your local family vault list."
                      : "Tindakan ini tidak boleh diundurkan semula dari senarai peti simpanan keluarga anda."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    onClick={confirmDeleteProfile}
                    className="py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase rounded-xl tracking-wider cursor-pointer shadow-md transition-all hover:scale-105 active:scale-95 text-center"
                  >
                    {lang === 'en' ? "Yes, Delete" : "Ya, Padam"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteModal(false);
                      setProfileToDelete(null);
                    }}
                    className={`py-3 text-xs font-black uppercase rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer text-center ${
                      theme === 'dark' 
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850' 
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {lang === 'en' ? "No, Keep" : "Tidak, Kekalkan"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

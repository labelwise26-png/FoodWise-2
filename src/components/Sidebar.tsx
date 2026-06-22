import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Users, 
  LogOut, 
  Upload, 
  X, 
  Check, 
  Plus, 
  Trash2,
  Trash,
  Settings,
  Shield,
  HelpCircle,
  AlertTriangle,
  UserCheck,
  MapPin,
  Thermometer,
  Droplets,
  CloudSun,
  Activity,
  Compass,
  Info,
  Sparkles,
  Lightbulb,
  Gauge,
  Zap,
  Flame,
  ShieldAlert,
  ChevronDown,
  RefreshCw,
  Clock,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PantryItem } from './PantryList';
import { useSubscription } from '../SubscriptionContext';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string; // Base64 data URL or empty
  role: string; // "Personal Account" | "Family Member" | "Guest"
  dietaryPreference: string; // e.g. "Halal Verified Only", "No Restrictions", etc.
  allergens: string[]; // sensitive allergens
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: UserProfile[];
  currentAccountId: string;
  onSelectAccount: (id: string) => void;
  onUpdateAccounts: (updated: UserProfile[]) => void;
  onLogOut: () => void;
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  onSetTheme: (theme: 'light' | 'dark') => void;
  autoDark: boolean;
  onSetAutoDark: (val: boolean) => void;
  triggerToast: (message: string, type?: 'success' | 'warn' | 'info') => void;
}

const ALLERGEN_OPTIONS = [
  "Kacang (Peanuts)",
  "Belacan / Udang (Crustaceans)",
  "Santan (Coconut)",
  "Telur (Egg)",
  "Kicap / Soya (Soy)",
  "Tepung Gandum (Wheat Gluten)"
];

const DIETARY_OPTIONS_EN = [
  "Halal Verified Only",
  "Halal & Vegetarian",
  "No Restrictions",
  "Gluten Free"
];

const DIETARY_OPTIONS_MS = [
  "Sahkan Halal Sahaja",
  "Halal & Sayur-sayuran",
  "Tiada Sekatan",
  "Bebas Gluten"
];

export default function Sidebar({
  isOpen,
  onClose,
  accounts,
  currentAccountId,
  onSelectAccount,
  onUpdateAccounts,
  onLogOut,
  lang,
  theme,
  onSetTheme,
  autoDark,
  onSetAutoDark,
  triggerToast
}: SidebarProps) {
  const subscription = useSubscription();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingAvatarUserId, setEditingAvatarUserId] = useState<string | null>(null);

  // Form edit states for the active account
  const activeAccount = accounts.find(a => a.id === currentAccountId) || accounts[0];
  const [editName, setEditName] = useState(activeAccount.name);
  const [editEmail, setEditEmail] = useState(activeAccount.email);
  const [editRole, setEditRole] = useState(activeAccount.role);
  const [editDietary, setEditDietary] = useState(activeAccount.dietaryPreference);
  const [editAllergens, setEditAllergens] = useState<string[]>(activeAccount.allergens);
  const [customAllergenField, setCustomAllergenField] = useState("");

  // FRESHNESS HUB STATES & SIMULATION ENGINE
  const [isFreshnessHubExpanded, setIsFreshnessHubExpanded] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [geoData, setGeoData] = useState<{ lat: number; lng: number; city: string; weather: string } | null>({
    lat: 3.1390,
    lng: 101.6869,
    city: "Kuala Lumpur Central (Local)",
    weather: "Subtropical Afternoon Sun"
  });
  const [sensorPreset, setSensorPreset] = useState<'ambient' | 'pantry' | 'drawer' | 'refrigerated'>('ambient');
  const [temperature, setTemperature] = useState<number>(32.5);
  const [humidity, setHumidity] = useState<number>(79);
  const [co2, setCo2] = useState<number>(415);
  const [lightExposure, setLightExposure] = useState<number>(350);
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);

  // Load latest pantry items when drawer is opened
  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem("foodwise_inventory");
      if (saved) {
        try {
          setPantryItems(JSON.parse(saved));
        } catch (e) {
          console.error("Error reading foodwise_inventory", e);
        }
      }

      // attempt auto geolocate to bring in high-accuracy location right away
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = Number(pos.coords.latitude.toFixed(4));
            const lng = Number(pos.coords.longitude.toFixed(4));
            let city = "Kuala Lumpur Central";
            let weather = "Subtropical Afternoon Sun";
            let defaultTemp = 32.5;
            let defaultHumid = 79;
            
            if (lat < 10 && lat > 0 && lng < 120 && lng > 95) {
              if (lat > 5) {
                city = "Penang Island";
                weather = "Coastal Ocean Breeze";
                defaultTemp = 30.2;
                defaultHumid = 75;
              } else if (lng > 110) {
                city = "Kuching River Lands";
                weather = "Heavy Equator Rain";
                defaultTemp = 28.5;
                defaultHumid = 88;
              } else {
                city = "Kuala Lumpur Central";
                weather = "Subtropical Afternoon Sun";
                defaultTemp = 32.5;
                defaultHumid = 79;
              }
            } else {
              city = `Lat ${lat}, Lng ${lng}`;
              weather = "Tropical Warm Equatorial";
              defaultTemp = 29.8;
              defaultHumid = 80;
            }
            setGeoData({ lat, lng, city, weather });
            setTemperature(defaultTemp);
            setHumidity(defaultHumid);
          },
          () => {
            // ignore error of permission on silent automatic mount load
          },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
    }
  }, [isOpen]);

  // Adjust mock sensors dynamically based on chosen preset (Countertop, Pantry, Fridge, Chiller)
  useEffect(() => {
    switch (sensorPreset) {
      case 'ambient':
        setTemperature(31.5);
        setHumidity(78);
        setCo2(415);
        setLightExposure(350);
        break;
      case 'pantry':
        setTemperature(27.8);
        setHumidity(64);
        setCo2(460);
        setLightExposure(15);
        break;
      case 'drawer':
        setTemperature(11.2);
        setHumidity(86);
        setCo2(390);
        setLightExposure(2);
        break;
      case 'refrigerated':
        setTemperature(3.2);
        setHumidity(45);
        setCo2(405);
        setLightExposure(0);
        break;
    }
  }, [sensorPreset]);

  // Real-time geolocation trigger with high precision mapping
  const handleDetectLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      triggerToast(lang === 'en' ? "Geolocation is not supported by your device browser!" : "Geolokasi tidak disokong oleh pelayar anda!", "warn");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        
        let city = "Kuala Lumpur Hub";
        let weather = "Humid Tropical Air";
        let defaultTemp = 31.8;
        let defaultHumid = 82;
        
        if (lat < 10 && lat > 0 && lng < 120 && lng > 95) {
          if (lat > 5) {
            city = "Penang Island";
            weather = "Coastal Ocean Breeze";
            defaultTemp = 30.2;
            defaultHumid = 75;
          } else if (lng > 110) {
            city = "Kuching River Lands";
            weather = "Heavy Equator Rain";
            defaultTemp = 28.5;
            defaultHumid = 88;
          } else {
            city = "Kuala Lumpur Central";
            weather = "Subtropical Afternoon Sun";
            defaultTemp = 32.5;
            defaultHumid = 79;
          }
        } else {
          city = `Lat ${lat}, Lng ${lng}`;
          if (lat > 50 || lat < -50) {
            weather = "Cool Subpolar Air";
            defaultTemp = 10.2;
            defaultHumid = 50;
          } else if (lat > 20 || lat < -20) {
            weather = "Temperate High-pressure";
            defaultTemp = 21.5;
            defaultHumid = 58;
          } else {
            weather = "Tropical Warm Equatorial";
            defaultTemp = 29.8;
            defaultHumid = 80;
          }
        }

        setGeoData({ lat, lng, city, weather });
        // update the temperature & humidity of ambient preset
        if (sensorPreset === 'ambient') {
          setTemperature(defaultTemp);
          setHumidity(defaultHumid);
        }

        triggerToast(
          lang === 'en' 
            ? `Syncing sensor probe with device location: ${city}!` 
            : `Menyelaras probe penderia dengan lokasi peranti: ${city}!`, 
          "success"
        );
        setIsLocating(false);
      },
      (err) => {
        triggerToast(lang === 'en' ? "Unable to retrieve high precision device position." : "Gagal mendapatkan kedudukan peranti jitu.", "warn");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Math simulation for shelf-life speed reduction
  const getDecayClassProfile = (name: string) => {
    const norm = name.toLowerCase();
    if (norm.includes("milk") || norm.includes("dairy") || norm.includes("cheese") || norm.includes("yogurt") || norm.includes("santan") || norm.includes("cream")) {
      return {
        type: lang === 'en' ? "Dairy" : "Tenusu",
        baseDays: 4,
        tempSensitivity: 0.12, 
        humidSensitivity: 0.05,
        lightSensitivity: 0.50, 
        optimalZone: lang === 'en' ? "Refrigerator (2 - 4°C)" : "Peti Sejuk (2 - 4°C)"
      };
    }
    if (norm.includes("bread") || norm.includes("cake") || norm.includes("bun") || norm.includes("pastry") || norm.includes("roti") || norm.includes("crackers") || norm.includes("biscuit")) {
      return {
        type: lang === 'en' ? "Bakery / Grains" : "Bakeri / Bijirin",
        baseDays: 8,
        tempSensitivity: 0.04,
        humidSensitivity: 0.15, 
        lightSensitivity: 0.10,
        optimalZone: lang === 'en' ? "Dry Closet / Sealed Tin" : "Almari Kering / Bekas Kedap"
      };
    }
    if (norm.includes("chicken") || norm.includes("beef") || norm.includes("meat") || norm.includes("fish") || norm.includes("prawn") || norm.includes("seafood") || norm.includes("daging")) {
      return {
        type: lang === 'en' ? "Protein / Meats" : "Protein / Daging",
        baseDays: 2,
        tempSensitivity: 0.18, 
        humidSensitivity: 0.08,
        lightSensitivity: 0.20,
        optimalZone: lang === 'en' ? "Deep Freezer (< 0°C)" : "Peti Pembeku (< 0°C)"
      };
    }
    if (norm.includes("vegetable") || norm.includes("fruit") || norm.includes("cabbage") || norm.includes("tomato") || norm.includes("apple") || norm.includes("onion") || norm.includes("sayur") || norm.includes("buah")) {
      return {
        type: lang === 'en' ? "Fresh Produce" : "Hasil Segar",
        baseDays: 6,
        tempSensitivity: 0.08,
        humidSensitivity: -0.05, 
        lightSensitivity: 0.15,
        optimalZone: lang === 'en' ? "Crisper Box (5 - 10°C)" : "Laci Sayur (5 - 10°C)"
      };
    }
    return {
      type: lang === 'en' ? "Dry Pantry Asset" : "Barangan Kering",
      baseDays: 30,
      tempSensitivity: 0.02,
      humidSensitivity: 0.03,
      lightSensitivity: 0.05,
      optimalZone: lang === 'en' ? "Cool Dark Cabinet" : "Kabinet Gelap Dingin"
    };
  };

  const calculateDecay = (item: PantryItem) => {
    const profile = getDecayClassProfile(item.name);
    let speed = 1.0;
    
    const tempDiff = temperature - 20;
    if (tempDiff > 0) {
      speed += tempDiff * profile.tempSensitivity;
    } else {
      const preserveStrength = Math.max(0.12, 1.0 + (tempDiff * 0.075)); 
      speed *= preserveStrength;
    }

    const humidDiff = humidity - 55;
    if (profile.type === "Fresh Produce" || profile.type === "Hasil Segar") {
      if (humidity > 70) {
        speed *= 0.72; 
      } else if (humidity < 40) {
        speed *= 1.48; 
      }
    } else {
      if (humidDiff > 0) {
        speed += humidDiff * profile.humidSensitivity;
      }
    }

    if (lightExposure > 100) {
      speed += (lightExposure - 100) * 0.001 * profile.lightSensitivity;
    }

    if (item.opened) {
      speed *= 1.8;
    }

    const today = new Date();
    const expDate = new Date(item.expiryDate);
    const msDiff = expDate.getTime() - today.getTime();
    const daysLeft = Math.max(0.1, Math.ceil(msDiff / (1000 * 3600 * 24)));
    const adjustedDays = Number((daysLeft / speed).toFixed(1));

    let level: 'low' | 'moderate' | 'critical' = 'low';
    let labelEn = "STABLE SHELF STATE";
    let labelMs = "KEADAAN STABIL";
    let color = "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10";
    let border = "border-emerald-500/20";
    
    if (speed > 1.8) {
      level = 'critical';
      labelEn = "CRITICAL ACCELERATION";
      labelMs = "MEREPUT KRITIKAL";
      color = "text-rose-600 dark:text-rose-400 bg-rose-500/10";
      border = "border-rose-500/20";
    } else if (speed > 1.15) {
      level = 'moderate';
      labelEn = "MODERATE DECAY";
      labelMs = "ALIRAN MEREPUT";
      color = "text-amber-600 dark:text-amber-400 bg-amber-500/10";
      border = "border-amber-500/20";
    }

    return {
      profile,
      speed: Number(speed.toFixed(2)),
      adjustedDays,
      level,
      labelEn,
      labelMs,
      color,
      border
    };
  };

  // Track if activeAccount changes to synchronize the edit states
  const [syncAccountId, setSyncAccountId] = useState(currentAccountId);
  if (syncAccountId !== currentAccountId) {
    setSyncAccountId(currentAccountId);
    setEditName(activeAccount.name);
    setEditEmail(activeAccount.email);
    setEditRole(activeAccount.role);
    setEditDietary(activeAccount.dietaryPreference);
    setEditAllergens(activeAccount.allergens);
    setCustomAllergenField("");
  }

  // Create/Add custom guest account state
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [newAccName, setNewAccName] = useState("");
  const [newAccEmail, setNewAccEmail] = useState("");

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const handleProfilePicClick = (userId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAvatarUserId(userId);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingAvatarUserId) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = reader.result as string;
        const updatedAccounts = accounts.map(acc => {
          if (acc.id === editingAvatarUserId) {
            return { ...acc, avatar: base64Data };
          }
          return acc;
        });
        onUpdateAccounts(updatedAccounts);
        triggerToast(
          lang === 'en' ? "Profile photo updated successfully!" : "Gambar profil berjaya dikemaskini!", 
          "success"
        );
      };
      reader.onerror = () => {
        triggerToast("Failed to read image", "warn");
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const handleToggleAllergen = (allergen: string) => {
    if (editAllergens.includes(allergen)) {
      setEditAllergens(prev => prev.filter(a => a !== allergen));
    } else {
      setEditAllergens(prev => [...prev, allergen]);
    }
  };

  const handleSaveAccountChanges = () => {
    const updatedAccounts = accounts.map(acc => {
      if (acc.id === currentAccountId) {
        return {
          ...acc,
          name: editName.trim() || acc.name,
          email: editEmail.trim() || acc.email,
          role: editRole,
          dietaryPreference: editDietary,
          allergens: editAllergens
        };
      }
      return acc;
    });
    onUpdateAccounts(updatedAccounts);
    triggerToast(
      lang === 'en' ? "Account settings saved successfully!" : "Tetapan akaun berjaya disimpan!",
      "success"
    );
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;

    const newProfile: UserProfile = {
      id: `user_${Date.now()}`,
      name: newAccName.trim(),
      email: newAccEmail.trim() || `${newAccName.trim().toLowerCase().replace(/\s+/g, '')}@family.my`,
      avatar: "",
      role: "Family Member",
      dietaryPreference: lang === 'en' ? "No Restrictions" : "Tiada Sekatan",
      allergens: []
    };

    const updated = [...accounts, newProfile];
    onUpdateAccounts(updated);
    setNewAccName("");
    setNewAccEmail("");
    setShowAddAccount(false);
    onSelectAccount(newProfile.id);
    triggerToast(
      lang === 'en' ? `Welcome ${newProfile.name}! Switched profile.` : `Selamat Datang ${newProfile.name}! Profil ditukar.`,
      "success"
    );
  };

  const handleDeleteAccount = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (id === "1") {
      triggerToast(
        lang === 'en' ? "Cannot delete the primary Personal Account." : "Akaun Peribadi utama tidak boleh dipadam.",
        "warn"
      );
      return;
    }
    if (confirm(lang === 'en' ? `Are you sure you want to delete profile for ${name}?` : `Adakah anda pasti mahu memadam profil ${name}?`)) {
      const updated = accounts.filter(acc => acc.id !== id);
      onUpdateAccounts(updated);
      if (currentAccountId === id) {
        onSelectAccount("1");
      }
      triggerToast(
        lang === 'en' ? "Account removed successfully." : "Akaun berjaya dipadam.",
        "info"
      );
    }
  };

  return (
    <>
      {/* Invisible file input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Floating Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm transition-opacity"
      />

      {/* Sliding Sidebar Grid Drawer */}
      <div className={`fixed top-0 left-0 h-full w-[360px] sm:w-[410px] z-50 overflow-y-auto shadow-2xl flex flex-col transition-all ${
        theme === 'dark' ? 'bg-zinc-900 border-r border-zinc-800 text-white' : 'bg-white border-r border-rose-100 text-zinc-900'
      }`}>
        
        {/* Header Block */}
        <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-inherit z-10">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-rose-600 animate-spin-slow" />
            <h2 className="text-sm font-black uppercase tracking-wider">
              {lang === 'en' 
                ? "Personal Settings & Accounts" 
                : "Akaun & Tetapan Peribadi"}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Close Drawer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-5 space-y-6 flex-1">
          
          {/* THEME SELECTION BLOCK (BRIGHT / DARK OPTIONS) */}
          <div className="space-y-3 p-4 rounded-3xl border border-slate-100 dark:border-zinc-800 bg-[#fffcfb]/20 dark:bg-zinc-950/40">
            <span className="text-[10px] uppercase font-black text-rose-600 tracking-wider block">
              {lang === 'en' ? "Choose Theme Mode" : "Pilih Mod Tema"}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onSetTheme('light');
                  triggerToast(lang === 'en' ? "Bright Mode Activated! Text is now highly opaque." : "Mod Terang Diaktifkan!", "success");
                }}
                className={`py-2 px-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
                  theme === 'light'
                    ? 'bg-rose-600 border-rose-600 text-white shadow-md'
                    : 'bg-zinc-150/40 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'
                }`}
              >
                ☀️ {lang === 'en' ? "Bright Mode" : "Mod Terang"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetTheme('dark');
                  triggerToast(lang === 'en' ? "Dark Mode Activated!" : "Mod Gelap Diaktifkan!", "success");
                }}
                className={`py-2 px-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 cursor-pointer border transition-all ${
                  theme === 'dark'
                    ? 'bg-rose-600 border-rose-600 text-white shadow-md'
                    : 'bg-zinc-150/40 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'
                }`}
              >
                🌙 {lang === 'en' ? "Dark Mode" : "Mod Gelap"}
              </button>
            </div>

            {/* Auto Dark Mode Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-805/30">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-100">
                  {lang === 'en' ? "Auto Dark Mode" : "Mod Gelap Auto"}
                </span>
                <span className="text-[9.5px] text-zinc-400 dark:text-zinc-300 font-bold leading-tight">
                  {lang === 'en' ? "Automatically sets dark mode after 7 PM" : "Aktifkan mod gelap secara auto selepas 7 PM"}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
                <input 
                  type="checkbox" 
                  checked={autoDark}
                  onChange={(e) => {
                    onSetAutoDark(e.target.checked);
                    triggerToast(e.target.checked 
                      ? (lang === 'en' ? "Auto Dark Mode enabled (Active after 7 PM)!" : "Mod Gelap Auto diaktifkan (Aktif selepas 7 PM)!")
                      : (lang === 'en' ? "Auto Dark Mode disabled!" : "Mod Gelap Auto dimatikan!")
                    , "info");
                  }}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 dark:bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
            </div>

            {/* Help-eye strain caption */}
            <p className="text-[10px] text-zinc-400 dark:text-zinc-200 leading-normal pl-1.5 border-l-2 border-rose-500/50 font-medium">
              ℹ️ {lang === 'en' ? "Dark Mode helps reduce eye strain at night." : "Mod Gelap membantu mengurangkan ketegangan mata pada waktu malam."}
            </p>
          </div>

          {/* PROFILE CARD: ACTIVE USER */}
          <div className={`p-4 rounded-3xl border ${
            theme === 'dark' ? 'bg-zinc-950 border-zinc-800' : 'bg-[#fffcfb]/60 border-rose-100/60'
          }`}>
            <span className="text-[10px] uppercase font-black text-rose-600 tracking-wider block mb-3">
              {lang === 'en' ? "Active Profile info" : "Profil Aktif Semasa"}
            </span>

            <div className="flex items-center gap-4">
              {/* Clickable Profile Image with upload capability */}
              <div 
                onClick={(e) => handleProfilePicClick(activeAccount.id, e)}
                className="relative group cursor-pointer transition-transform hover:scale-105"
                title={lang === 'en' ? "Click to upload custom picture" : "Klik untuk muat naik gambar profil"}
              >
                {activeAccount.avatar ? (
                  <img 
                    src={activeAccount.avatar} 
                    alt={activeAccount.name} 
                    className="w-16 h-16 rounded-full object-cover border-2 border-rose-600 shadow-md"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-rose-600 to-pink-500 text-white flex items-center justify-center font-black text-lg border-2 border-rose-500 shadow-md">
                    {getInitials(activeAccount.name)}
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Upload className="w-5 h-5 text-white" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <span className="text-[9px] bg-rose-100 dark:bg-rose-950/50 text-rose-600 py-0.5 px-2 rounded-full font-black uppercase">
                  {activeAccount.role}
                </span>
                <h3 className="text-sm font-black tracking-tight text-zinc-800 dark:text-zinc-100 truncate mt-1.5">{activeAccount.name}</h3>
                <p className="text-xs text-slate-400 font-semibold truncate leading-none mt-0.5">{activeAccount.email}</p>
              </div>
            </div>
          </div>

          {/* SUBSCRIPTION STATUS CARD */}
          {subscription.tier === 'free' ? (
            <div 
              id="sidebar-subscription-card"
              className={`p-4 rounded-3xl border transition-all ${
                theme === 'dark' 
                  ? 'bg-zinc-950 border-zinc-800 shadow-md' 
                  : 'bg-white border-rose-100 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[10px] uppercase font-black tracking-wider ${
                  theme === 'dark' ? 'text-zinc-300' : 'text-slate-500'
                }`}>
                  {lang === 'en' ? "Account Plan: Free Starter" : "Pelan Akaun: Permulaan Percuma"}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                  theme === 'dark' ? 'bg-zinc-900 border border-zinc-850 text-rose-400' : 'bg-rose-100 text-rose-700'
                }`}>
                  {lang === 'en' ? "Free Tier" : "Pelan Percuma"}
                </span>
              </div>

              {/* Minimalist Progress Bars */}
              <div className="space-y-2.5 mb-4">
                {/* Profiles Used */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                    <span>{lang === 'en' ? "Profiles Used" : "Profil Digunakan"}</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{accounts.length} / 5</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-teal-500 via-rose-500 to-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (accounts.length / 5) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Total Scans Used */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                    <span>{lang === 'en' ? "Total Scans Used" : "Jumlah Imbasan"}</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{subscription.scanCount} / 30</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-teal-500 via-rose-500 to-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (subscription.scanCount / 30) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Profile Links Shared */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-zinc-200">
                    <span>{lang === 'en' ? "Profile Links Shared" : "Pautan Profil Dikongsi"}</span>
                    <span className="font-extrabold text-slate-900 dark:text-white">{subscription.sharedProfileIds.length} / 1</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-teal-500 via-rose-500 to-amber-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (subscription.sharedProfileIds.length / 1) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* ⭐ Upgrade to Premium Button */}
              <button
                id="sidebar-upgrade-button"
                onClick={() => subscription.triggerPaywall(
                  lang === 'en' 
                    ? "Upgrade to unlock deep Malaysian ingredients checks & unlimited scans." 
                    : "Naik taraf ke Premium untuk membuka analisis ramuan terperinci & imbasan tanpa had."
                )}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:from-amber-600 hover:to-purple-700 text-white text-xs font-black uppercase tracking-wider rounded-2xl cursor-pointer shadow-md hover:shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-1.5 focus:ring-2 focus:ring-amber-500/50"
              >
                <span>⭐ {lang === 'en' ? "Upgrade to Premium" : "Naik Taraf Ke Premium"}</span>
              </button>
            </div>
          ) : (
            <div 
              id="sidebar-premium-active-badge"
              className={`p-4 rounded-3xl border transition-all ${
                theme === 'dark' 
                  ? 'bg-zinc-950 border-purple-500/30' 
                  : 'bg-amber-500/5 border-purple-500/20'
              } font-black uppercase text-xs tracking-wider flex items-center justify-between shadow-xs`}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">👑</span>
                <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-rose-600">
                  {lang === 'en' ? "FoodWise Premium Active" : "FoodWise Premium Aktif"}
                </span>
              </div>
              <span className="text-[9px] font-bold py-0.5 px-2 rounded-full bg-purple-600 text-white animate-pulse">
                {lang === 'en' ? "PRO" : "AKTIF"}
              </span>
            </div>
          )}

          {/* SECTION: ACCOUNTS ROSTER / SWITCH ACCOUNT */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {lang === 'en' ? "Switch Profile / Family Accounts" : "Tukar Profil / Ahli Keluarga"}
              </span>
              <button 
                onClick={() => setShowAddAccount(!showAddAccount)}
                className="text-xs text-rose-600 font-extrabold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === 'en' ? "Add Member" : "Tambah Profil"}
              </button>
            </div>

            {/* FORM TO ADD EXTRA FAMILY PROFILE */}
            {showAddAccount && (
              <form onSubmit={handleAddAccount} className="p-3 border rounded-2xl bg-slate-50 dark:bg-zinc-800/40 space-y-2">
                <input 
                  type="text" 
                  placeholder={lang === 'en' ? "Profile Name (e.g. Alisha)" : "Nama Profil (cth: Alisha)"} 
                  value={newAccName} 
                  onChange={(e) => setNewAccName(e.target.value)}
                  className={`w-full p-2 text-xs rounded-lg border ${
                    theme === 'dark' ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-rose-100'
                  }`}
                  required
                />
                <input 
                  type="email" 
                  placeholder={lang === 'en' ? "Email Address (optional)" : "Alamat E-mel (pilihan)"} 
                  value={newAccEmail} 
                  onChange={(e) => setNewAccEmail(e.target.value)}
                  className={`w-full p-2 text-xs rounded-lg border ${
                    theme === 'dark' ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-rose-100'
                  }`}
                />
                <div className="flex gap-1.5 justify-end pt-1">
                  <button 
                    type="button" 
                    onClick={() => setShowAddAccount(false)}
                    className="py-1 px-2 text-[10px] font-bold text-slate-500 cursor-pointer"
                  >
                    {lang === 'en' ? "Cancel" : "Batal"}
                  </button>
                  <button 
                    type="submit"
                    className="py-1 px-3 bg-rose-600 text-white rounded-lg text-[10px] font-black uppercase cursor-pointer"
                  >
                    {lang === 'en' ? "Create" : "Cipta"}
                  </button>
                </div>
              </form>
            )}

            {/* LIST OF REGISTERED PROFILES */}
            <div className="space-y-1.5">
              {accounts.map((acc) => {
                const isActive = acc.id === currentAccountId;
                return (
                  <div
                    key={acc.id}
                    onClick={() => {
                      onSelectAccount(acc.id);
                      triggerToast(
                        lang === 'en' ? `Switched active account to ${acc.name}!` : `Akaun ditukar kepada ${acc.name}!`,
                        "success"
                      );
                    }}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      isActive 
                        ? 'bg-rose-500/10 border-rose-500/30' 
                        : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Interactive profile pic upload inside list too! */}
                      <div 
                        onClick={(e) => handleProfilePicClick(acc.id, e)}
                        className="relative group"
                        title={lang === 'en' ? "Upload customized photo" : "Muat naik imej khas"}
                      >
                        {acc.avatar ? (
                          <img 
                            src={acc.avatar} 
                            alt={acc.name} 
                            className="w-9 h-9 rounded-full object-cover border" 
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center font-bold text-xs select-none">
                            {getInitials(acc.name)}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Upload className="w-3.5 h-3.5 text-white" />
                        </div>
                      </div>

                      <div className="text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-zinc-800 dark:text-zinc-100">{acc.name}</span>
                          {isActive && (
                            <span className="w-2 h-2 rounded-full bg-rose-600" />
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-semibold">{acc.role} • {acc.dietaryPreference}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      {/* Deletion is managed strictly via the dedicated family safety dashboard */}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION: MANAGE ACCOUNT DETAILS */}
          <div className="space-y-3 pt-2 border-t border-dashed border-slate-100 dark:border-zinc-800">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              {lang === 'en' ? `Manage active Account Settings` : `Urus Tetapan Akaun Aktif`}
            </span>

            <div className="space-y-3 text-left">
              {/* Profile Name Edit */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase">
                  {lang === 'en' ? "Full Name" : "Nama Penuh"}
                </label>
                <input 
                  type="text" 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={`w-full p-2.5 text-xs font-bold rounded-xl border ${
                    theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-rose-100'
                  }`}
                />
              </div>

              {/* Profile Email Edit */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase">
                  {lang === 'en' ? "Email Address" : "Alamat E-mel"}
                </label>
                <input 
                  type="email" 
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className={`w-full p-2.5 text-xs font-bold rounded-xl border ${
                    theme === 'dark' ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-rose-100'
                  }`}
                />
              </div>

              {/* Dietary Preferences Select */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase">
                  {lang === 'en' ? "Dietary & Safety Target" : "Sasaran Khasiat / Diet Halal"}
                </label>
                <select 
                  value={(DIETARY_OPTIONS_EN.includes(editDietary) || DIETARY_OPTIONS_MS.includes(editDietary)) ? editDietary : "Custom"} 
                  onChange={(e) => {
                    if (e.target.value === "Custom") {
                      setEditDietary("Custom");
                    } else {
                      setEditDietary(e.target.value);
                    }
                  }}
                  className={`w-full p-2.5 text-xs font-bold rounded-xl border ${
                    theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-800'
                  }`}
                >
                  {(lang === 'en' ? DIETARY_OPTIONS_EN : DIETARY_OPTIONS_MS).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                  <option value="Custom">{lang === 'en' ? "Custom / Other..." : "Lain-lain / Khas..."}</option>
                </select>
                {(editDietary === "Custom" || (editDietary && !DIETARY_OPTIONS_EN.includes(editDietary) && !DIETARY_OPTIONS_MS.includes(editDietary))) && (
                  <div className="space-y-1 mt-1.5 animate-fadeIn">
                    <input 
                      type="text" 
                      value={editDietary === "Custom" ? "" : editDietary}
                      onChange={(e) => setEditDietary(e.target.value)}
                      placeholder={lang === 'en' ? "Enter custom dietary & safety target..." : "Masukkan sasaran diet khas..."}
                      className={`w-full p-2.5 text-xs font-bold rounded-xl border ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                      }`}
                    />
                  </div>
                )}
              </div>

              {/* Personal Allergen Flags */}
              <div className="space-y-1 pt-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                  {lang === 'en' ? "Personal Allergy Triggers" : "Pembawa Alergen Peribadi"}
                </label>
                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {ALLERGEN_OPTIONS.map((alg) => {
                    const isChecked = editAllergens.includes(alg);
                    return (
                      <button
                        type="button"
                        key={alg}
                        onClick={() => handleToggleAllergen(alg)}
                        className={`p-2 text-left text-xs rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          isChecked 
                            ? 'bg-rose-500/10 border-rose-500/30 font-black text-rose-600' 
                            : 'bg-slate-50/40 dark:bg-zinc-800/40 border-slate-100 dark:border-zinc-800/60 font-semibold text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        <span>{alg}</span>
                        {isChecked && <Check className="w-4 h-4 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                  {editAllergens.filter(alg => !ALLERGEN_OPTIONS.includes(alg)).map((alg) => (
                    <button
                      type="button"
                      key={alg}
                      onClick={() => setEditAllergens(editAllergens.filter(a => a !== alg))}
                      className="p-2 text-left text-xs rounded-xl border flex items-center justify-between cursor-pointer transition-all bg-rose-500/10 border-rose-500/30 font-black text-rose-600 animate-fadeIn"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="text-rose-500">🚨</span>
                        <span>{alg}</span>
                      </span>
                      <X className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    </button>
                  ))}
                </div>
                {/* Custom Allergen Tag Input */}
                <div className="flex gap-2 mt-1.55">
                  <input 
                    type="text"
                    placeholder={lang === 'en' ? "Add custom allergy trigger..." : "Tambah pembawa alergen..."}
                    value={customAllergenField}
                    onChange={(e) => setCustomAllergenField(e.target.value)}
                    className={`flex-1 p-2 text-xs font-semibold rounded-xl border ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100 text-zinc-900'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customAllergenField.trim()) {
                        const tag = customAllergenField.trim();
                        if (!editAllergens.includes(tag)) {
                          setEditAllergens([...editAllergens, tag]);
                        }
                        setCustomAllergenField("");
                      }
                    }}
                    className="px-3.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Save changes button */}
              <button
                type="button"
                onClick={handleSaveAccountChanges}
                className="w-full py-2 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-colors mt-2"
              >
                {lang === 'en' ? "Save Profile Changes" : "Simpan Pindaan Profil"}
              </button>
            </div>
          </div>

        </div>

        {/* LOG OUT FOOTER BLOCK */}
        <div className="p-4 border-t sticky bottom-0 bg-inherit z-10">
          <button
            onClick={() => {
              onLogOut();
              onClose();
            }}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 dark:bg-zinc-800 dark:hover:bg-rose-950/20 dark:text-slate-300 dark:hover:text-rose-400 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogOut className="w-4.5 h-4.5 text-rose-600" />
            {lang === 'en' ? "Log Out Active Account" : "Log Keluar Akaun Semasa"}
          </button>
        </div>

      </div>
    </>
  );
}

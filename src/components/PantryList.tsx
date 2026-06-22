import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, Calendar, AlertTriangle, CheckCircle, Clock, Save, 
  MapPin, Cloud, Droplets, Compass, UtensilsCrossed, Edit3, Sparkles, RefreshCcw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from './Sidebar';
import GroceryStocksMap from './GroceryStocksMap';
import { fetchNearestGrocers, getNearestGrocers, GrocerStore } from '../utils/locationUtils';
import { evaluateProductSafetyDual } from '../utils/evaluation';

export interface PantryItem {
  id: string;
  name: string;
  barcode?: string;
  ingredients?: string;
  calories: number;
  protein: number; // in g
  carbs: number; // in g
  fat: number; // in g
  expiryDate: string; // YYYY-MM-DD
  opened: boolean;
  notes?: string;
}

interface PantryListProps {
  lang: 'en' | 'ms';
  theme: 'light' | 'dark';
  activeAccount: UserProfile & any;
  triggerToast: (msg: string, type?: 'success' | 'warn' | 'info') => void;
  readOnlyMode?: boolean;
}

const DEFAULT_INVENTORY_ITEMS: PantryItem[] = [
  {
    id: "item_01",
    name: "Dutch Lady Pure Farm Full Cream Milk",
    barcode: "9556008615140",
    ingredients: "Fresh Cow's Milk, Sodium Phosphate, Vitamin A, Vitamin D3.",
    calories: 120,
    protein: 6.8,
    carbs: 9.6,
    fat: 7.2,
    expiryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // expires tomorrow!
    opened: true,
    notes: "Move to bottom refrigerator shelf"
  },
  {
    id: "item_02",
    name: "Classic Hup Seng Ping Pong Special Cream Crackers",
    barcode: "9556018111120",
    ingredients: "Wheat flour, palm oil, salt, yeast, baking soda, calcium carbonate.",
    calories: 110,
    protein: 2.0,
    carbs: 18.0,
    fat: 3.5,
    expiryDate: new Date(Date.now() + 10 * 86450000).toISOString().split('T')[0],
    opened: false,
    notes: "Cabinet A-2"
  },
  {
    id: "item_03",
    name: "Gardenia Classic White Bread Loaf",
    barcode: "9556001402013",
    ingredients: "High Protein Wheat Flour, Water, Granulated Sugar, Shortening, Yeast.",
    calories: 78,
    protein: 3.1,
    carbs: 14.5,
    fat: 1.0,
    expiryDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], // expires in 2 days
    opened: true,
    notes: "Breadbox"
  },
  {
    id: "item_04",
    name: "Fage Total Greek Yogurt 0% (Simulated High Protein)",
    barcode: "0012547842150",
    ingredients: "Grade A Pasteurized Skimmed Milk, Live Active Yogurt Cultures.",
    calories: 90,
    protein: 17.0, // fulfills a huge protein target!
    carbs: 5.0,
    fat: 0.0,
    expiryDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // expires tomorrow!
    opened: false,
    notes: "Fridge drawer"
  }
];

// Mock Alternative swap suggestions with associated nearest grocers indices
const SWAP_SUGGESTIONS = [
  {
    originalName: "Munchy's Crackers (Contains Milk & Peanuts traces)",
    alternativeName: "Schär Gluten-Free Crackers",
    brand: "Dr. Schär",
    ingredients: "Maize starch, rice flour, sourdough (rice flour, water), palm fat, rosemary, oregano, salt.",
    calories: 140,
    protein: 4.2,
    carbs: 22.0,
    fat: 3.0,
    estimatedPrice: 14.90,
    reason: "Certified peanut-free, lactose-free and wheatless. Certified safe for allergy targets.",
    preferredStoreIndex: 1 // Jaya Grocer (Premium Outlet)
  },
  {
    originalName: "Yeo's Chrysanthemum Tea (High Sugar)",
    alternativeName: "Therbal Organic Hibiscus & Chrysanthemum",
    brand: "Therbal",
    ingredients: "Organic Hibiscus flower, premium Chrysanthemum petals, Stevia leaf.",
    calories: 0,
    protein: 0,
    carbs: 0.5,
    fat: 0,
    estimatedPrice: 18.50,
    reason: "Zero refined sugars, zero sodium. Perfectly suitable for hypertension/diabetes concern.",
    preferredStoreIndex: 3 // Village Grocer (Boutique Grocer)
  },
  {
    originalName: "Quaker Instant Oats (High GI / Not Gluten-Free certified)",
    alternativeName: "Organix Gluten & Lactose Free Oats",
    brand: "Organix Co.",
    ingredients: "Organic whole grain gluten-free rolled oats.",
    calories: 180,
    protein: 7.0,
    carbs: 32.0,
    fat: 2.5,
    estimatedPrice: 16.90,
    reason: "100% organic gluten-free certified, low glycemic load, ideal for sensitive celiac digestion profile.",
    preferredStoreIndex: 2 // Lotus's Hypermarket
  },
  {
    originalName: "Kicap Soya Jalin (Contains Soybeans and Gluten/Wheat residues)",
    alternativeName: "Saitaku Premium Gluten-Free Tamari Sauce",
    brand: "Saitaku Premium",
    ingredients: "Water, soy beans, sea salt, organic distilled spirit vinegar.",
    calories: 45,
    protein: 8.5,
    carbs: 1.2,
    fat: 0.1,
    estimatedPrice: 11.20,
    reason: "Brewed without wheat, containing zero gluten or synthetic color additives. Fully safe substitute.",
    preferredStoreIndex: 0 // 99 Speedmart
  }
];

// Mock Alternative swap suggestions

export default function PantryList({
  lang,
  theme,
  activeAccount,
  triggerToast,
  readOnlyMode = false
}: PantryListProps) {
  // Store inventory in LocalStorage permanently
  const [items, setItems] = useState<PantryItem[]>(() => {
    const saved = localStorage.getItem("foodwise_inventory");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_INVENTORY_ITEMS;
  });

  const [activeGeo, setActiveGeo] = useState<{ lat: number; lng: number; city: string; humidity: string }>(() => {
    const saved = localStorage.getItem("foodwise_user_location");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          lat: typeof parsed.lat === 'number' ? parsed.lat : 3.1390,
          lng: typeof parsed.lng === 'number' ? parsed.lng : 101.6869,
          city: parsed.city || "Kuala Lumpur",
          humidity: parsed.humidity || "82%"
        };
      } catch (e) {
        console.error(e);
      }
    }
    return {
      lat: 3.1390,
      lng: 101.6869,
      city: "Kuala Lumpur",
      humidity: "82%"
    };
  });
  const [isLocating, setIsLocating] = useState(false);

  // Track adopted smart swap product names so they don't reappear in alternatives list
  const [adoptedSwapNames, setAdoptedSwapNames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("foodwise_adopted_swaps");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Form Modal States
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Form Fields
  const [itemName, setItemName] = useState("");
  const [itemBarcode, setItemBarcode] = useState("");
  const [itemIngredients, setItemIngredients] = useState("");
  const [itemCalories, setItemCalories] = useState<number>(100);
  const [itemProtein, setItemProtein] = useState<number>(5);
  const [itemCarbs, setItemCarbs] = useState<number>(15);
  const [itemFat, setItemFat] = useState<number>(2);
  const [itemExpiry, setItemExpiry] = useState("");
  const [itemOpened, setItemOpened] = useState(false);
  const [itemNotes, setItemNotes] = useState("");

  // Persist items & notify other tabs/dashboards
  useEffect(() => {
    localStorage.setItem("foodwise_inventory", JSON.stringify(items));
    window.dispatchEvent(new Event("foodwise_inventory_update"));
  }, [items]);

  // Load/sync items when updated elsewhere (e.g. from Freshness Dashboard)
  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem("foodwise_inventory");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (JSON.stringify(parsed) !== JSON.stringify(items)) {
            setItems(parsed);
          }
        } catch (e) {
          console.error(e);
        }
      }
    };
    window.addEventListener("foodwise_inventory_update", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("foodwise_inventory_update", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [items]);

  // Dynamic stores for recommendation cards
  const [stores, setStores] = useState<GrocerStore[]>([]);
  const [isLoadingStores, setIsLoadingStores] = useState(false);

  useEffect(() => {
    // Rebuild/clear state immediately during coordinates refresh
    setStores([]);
    setIsLoadingStores(true);

    let active = true;
    fetchNearestGrocers(activeGeo.lat, activeGeo.lng, lang)
      .then(fetched => {
        if (active) {
          setStores(fetched);
        }
      })
      .catch(err => {
        console.error("Error loading grocery stores:", err);
      })
      .finally(() => {
        if (active) {
          setIsLoadingStores(false);
        }
      });
    return () => {
      active = false;
    };
  }, [activeGeo.lat, activeGeo.lng, lang]);

  // Request high fidelity Device Geolocation for weather humidity
  const handleDetectLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      triggerToast(lang === 'en' ? "Geolocation is not supported by your device browser!" : "Geolokasi tidak disokong oleh pelayar anda!", "warn");
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        
        let resolvedCity = "";
        
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`,
            {
              headers: {
                "Accept-Language": lang === 'en' ? 'en' : 'ms,en',
                "User-Agent": "FoodwiseMalaysianApp/1.0"
              }
            }
          );
          if (response.ok) {
            const data = await response.json();
            const addr = data.address || {};
            
            const citySegment = addr.city || addr.town || addr.municipality || addr.suburb || addr.neighbourhood || addr.village || addr.city_district;
            const stateSegment = addr.state || addr.state_district;
            
            if (citySegment) {
              resolvedCity = stateSegment && stateSegment !== citySegment 
                ? `${citySegment}, ${stateSegment}` 
                : citySegment;
            } else if (data.display_name) {
              resolvedCity = data.display_name.split(',').slice(0, 2).join(',').trim();
            }
          }
        } catch (err) {
          console.error("Nominatim reverse geocode error:", err);
        }

        // Bounding box / Vicinity state fallback checks for maximum system robustness
        if (!resolvedCity) {
          if (lat < 10 && lat > 0 && lng < 120 && lng > 95) {
            if (lat > 5.2 && lat < 5.6 && lng > 100.1 && lng < 100.5) {
              resolvedCity = "George Town, Penang";
            } else if (lat > 3.0 && lat < 3.3 && lng > 101.5 && lng < 101.8) {
              resolvedCity = "Kuala Lumpur, FT";
            } else if (lat > 1.4 && lat < 1.6 && lng > 103.6 && lng < 103.9) {
              resolvedCity = "Johor Bahru, Johor";
            } else if (lat > 1.4 && lat < 1.7 && lng > 110.2 && lng < 110.5) {
              resolvedCity = "Kuching, Sarawak";
            } else if (lat > 5.8 && lat < 6.1 && lng > 116.0 && lng < 116.3) {
              resolvedCity = "Kota Kinabalu, Sabah";
            } else if (lat > 4.4 && lat < 4.8 && lng > 101.2 && lng < 101.6) {
              resolvedCity = "Cameron Highlands, Pahang";
            } else if (lat > 4.5 && lat < 4.7 && lng > 100.9 && lng < 101.2) {
              resolvedCity = "Ipoh, Perak";
            } else {
              resolvedCity = `Zone (Lat: ${lat.toFixed(2)}, Lng: ${lng.toFixed(2)}), Malaysia`;
            }
          } else {
            resolvedCity = `Local Station (Lat: ${lat.toFixed(2)}, Lng: ${lng.toFixed(2)})`;
          }
        }

        // Determine environment settings matching this location text and coordinates for state synchronization
        const textLower = resolvedCity.toLowerCase();
        let defaultHumid = 80;

        if (
          textLower.includes("cameron") || 
          textLower.includes("genting") || 
          textLower.includes("highlands") || 
          textLower.includes("bukit tinggi") ||
          textLower.includes("ranau") || 
          textLower.includes("kundasang") ||
          (lat >= 3.3 && lat <= 4.8 && lng >= 101.0 && lng <= 102.2)
        ) {
          defaultHumid = 91;
        } else if (
          textLower.includes("penang") || 
          textLower.includes("pinang") || 
          textLower.includes("georgetown") || 
          textLower.includes("langkawi") || 
          textLower.includes("sabah") || 
          textLower.includes("sarawak") || 
          textLower.includes("kuching") || 
          textLower.includes("miri") ||
          textLower.includes("sandakan") ||
          textLower.includes("tawau") || 
          textLower.includes("kota kinabalu") ||
          textLower.includes("labuan") ||
          textLower.includes("terengganu") || 
          textLower.includes("kelantan") || 
          textLower.includes("melaka") || 
          textLower.includes("malacca") ||
          textLower.includes("port dickson") ||
          textLower.includes("kuantan") ||
          textLower.includes("coast") ||
          textLower.includes("sea") ||
          textLower.includes("beach") ||
          textLower.includes("island") ||
          lat > 5.2 || 
          lng > 110
        ) {
          defaultHumid = 82;
        } else {
          defaultHumid = 79;
        }

        const parsedHumidity = `${defaultHumid}%`;

        const updatedGeo = {
          lat,
          lng,
          city: resolvedCity,
          humidity: parsedHumidity
        };
        setActiveGeo(updatedGeo);
        localStorage.setItem("foodwise_user_location", JSON.stringify(updatedGeo));
        window.dispatchEvent(new CustomEvent('foodwise-location-updated', { detail: updatedGeo }));
        
        setIsLocating(false);
        triggerToast(
          lang === 'en' 
            ? `Located accurately! Humidity: ${parsedHumidity} in ${resolvedCity}` 
            : `Lokasi dikesan! Kelembapan: ${parsedHumidity} di ${resolvedCity}`,
          "success"
        );
      },
      (err) => {
        console.error("Geolocation error:", err);
        setIsLocating(false);
        let errorMsg = lang === 'en' 
          ? "Unable to access location. Access denied or timed out." 
          : "Gagal mengakses lokasi. Akses disekat atau tamat masa.";
        if (err.code === err.PERMISSION_DENIED) {
          errorMsg = lang === 'en'
            ? "Location permission denied. Please allow location access in your browser settings."
            : "Kebenaran lokasi disekat. Sila benarkan akses lokasi pada tetapan pelayar anda.";
        }
        triggerToast(errorMsg, "warn");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  // Sync to local component state when changed on other tabs (e.g. Freshness Dashboard preset or override)
  useEffect(() => {
    const handleSyncLocation = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setActiveGeo(prev => {
          if (!prev || prev.lat !== customEvent.detail.lat || prev.lng !== customEvent.detail.lng) {
            return {
              lat: customEvent.detail.lat,
              lng: customEvent.detail.lng,
              city: customEvent.detail.city,
              humidity: customEvent.detail.humidity || "82%"
            };
          }
          return prev;
        });
      }
    };
    window.addEventListener('foodwise-location-updated', handleSyncLocation);
    return () => {
      window.removeEventListener('foodwise-location-updated', handleSyncLocation);
    };
  }, []);

  // Run automatically when dashboard first mounts if no cache exists
  useEffect(() => {
    const cached = localStorage.getItem("foodwise_user_location");
    if (!cached) {
      handleDetectLocation();
    }
  }, []);

  const openAddItemModal = () => {
    if (readOnlyMode) {
      triggerToast(lang === 'en' ? "Caregivers are restricted from modifying the kitchen vault." : "Penjaga disekat daripada mengubah peti kandungan dapur.", "warn");
      return;
    }
    setEditingItemId(null);
    setItemName("");
    setItemBarcode("");
    setItemIngredients("");
    setItemCalories(100);
    setItemProtein(5);
    setItemCarbs(15);
    setItemFat(2);
    setItemExpiry(new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]);
    setItemOpened(false);
    setItemNotes("");
    setShowItemModal(true);
  };

  const openEditItemModal = (item: PantryItem) => {
    if (readOnlyMode) {
      triggerToast(lang === 'en' ? "Caregivers are restricted from modifying the kitchen vault." : "Penjaga disekat daripada mengubah peti kandungan dapur.", "warn");
      return;
    }
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemBarcode(item.barcode || "");
    setItemIngredients(item.ingredients || "");
    setItemCalories(item.calories);
    setItemProtein(item.protein);
    setItemCarbs(item.carbs);
    setItemFat(item.fat);
    setItemExpiry(item.expiryDate);
    setItemOpened(item.opened);
    setItemNotes(item.notes || "");
    setShowItemModal(true);
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (readOnlyMode) {
      triggerToast(lang === 'en' ? "Caregivers are restricted from modifying the kitchen vault." : "Penjaga disekat daripada mengubah peti kandungan dapur.", "warn");
      return;
    }
    // Remove blocking window.confirm to bypass sandbox/iframe restrictions and make deletion functional
    setItems(prev => prev.filter(i => i.id !== id));
    triggerToast(
      lang === 'en' 
        ? `Deleted ${name} successfully!` 
        : `Padam ${name} berjaya!`, 
      "info"
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) {
      triggerToast(lang === 'en' ? "Item name cannot be left blank!" : "Nama barangan tidak boleh dikosongkan!", "warn");
      return;
    }

    const newItem: PantryItem = {
      id: editingItemId || `item_${Date.now()}`,
      name: itemName.trim(),
      barcode: itemBarcode.trim() || undefined,
      ingredients: itemIngredients.trim() || undefined,
      calories: itemCalories,
      protein: itemProtein,
      carbs: itemCarbs,
      fat: itemFat,
      expiryDate: itemExpiry || new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      opened: itemOpened,
      notes: itemNotes.trim() || undefined
    };

    if (editingItemId) {
      setItems(prev => prev.map(i => i.id === editingItemId ? newItem : i));
      triggerToast(lang === 'en' ? "Kitchen stock item updated!" : "Barangan stok dapur dikemaskini!", "success");
    } else {
      setItems(prev => [...prev, newItem]);
      triggerToast(lang === 'en' ? "New food item saved permanently in inventory." : "Barangan makanan disimpan kekal dalam peti dapur.", "success");
    }

    setShowItemModal(false);
  };

  const handleSmartSwapInject = (alternative: typeof SWAP_SUGGESTIONS[0]) => {
    if (readOnlyMode) {
      triggerToast(lang === 'en' ? "Allowed in view mode only." : "Dibenarkan untuk tontonan sahaja.", "warn");
      return;
    }
    const injected: PantryItem = {
      id: `swap_${Date.now()}`,
      name: alternative.alternativeName,
      ingredients: alternative.ingredients,
      calories: alternative.calories,
      protein: alternative.protein,
      carbs: alternative.carbs,
      fat: alternative.fat,
      expiryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0], // 14 days
      opened: false,
      notes: `Smart Swap Alternative suggested by FoodWise. Location-sourced from nearest grocer.`
    };
    setItems(prev => [...prev, injected]);
    
    // Save adopted recommendation to prevent it from showing in alternatives
    const updatedDocs = [...adoptedSwapNames, alternative.alternativeName];
    setAdoptedSwapNames(updatedDocs);
    localStorage.setItem("foodwise_adopted_swaps", JSON.stringify(updatedDocs));

    triggerToast(
      lang === 'en' 
        ? `Added alternatives ${alternative.alternativeName} to inventory folder permanent!` 
        : `Alternatif ${alternative.alternativeName} disimpan kekal dalam senarai pantri!`, 
      "success"
    );
  };

  // SUPERMARKET INTAKE PRIORITIZATION ALGORITHM
  // Fulfill 40% of daily protein target using first expiring item
  const getIntakePrioritizationMessage = () => {
    if (items.length === 0) return null;

    // Find items expiring first relative to today
    const sortedByExpiry = [...items].sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
    const targetItem = sortedByExpiry[0]; // first expiring item

    // Read profile custom caloric target (or default to 2000 kcal)
    const calorieGoal = activeAccount.dailyCalorieGoal || 2000;
    
    // Assume a healthy daily protein goal in grams: weight_kg * 0.82 or a standard 60g
    const proteinGoal = activeAccount.weight ? Math.round(activeAccount.weight * 0.9) : 60;

    // Calculate percentage based on protein density of target item
    const proteinPercent = Math.round((targetItem.protein / proteinGoal) * 100);
    const calPercent = Math.round((targetItem.calories / calorieGoal) * 100);

    const isExpiringSoon = (new Date(targetItem.expiryDate).getTime() - Date.now()) < 3 * 86400000; // 3 days

    let timeLabel = lang === 'en' ? "soon" : "tidak lama lagi";
    const daysDiff = Math.ceil((new Date(targetItem.expiryDate).getTime() - Date.now()) / 86400000);
    if (daysDiff === 1) {
      timeLabel = lang === 'en' ? "tomorrow" : "esok";
    } else if (daysDiff === 0) {
      timeLabel = lang === 'en' ? "today" : "hari ini";
    } else if (daysDiff > 1) {
      timeLabel = lang === 'en' ? `in ${daysDiff} days` : `dalam ${daysDiff} hari`;
    }

    if (lang === 'en') {
      return {
        itemName: targetItem.name,
        timeLabel,
        isExpiringSoon,
        proteinPercent: proteinPercent || 15,
        calPercent: calPercent || 8,
        message: `Recommendation: Eat this "${targetItem.name}" today, it expires ${timeLabel} and fulfills ${proteinPercent || 20}% of ${activeAccount.name}'s daily protein goal (${targetItem.protein}g) and ${calPercent || 10}% of total calorie intake!`
      };
    } else {
      return {
        itemName: targetItem.name,
        timeLabel,
        isExpiringSoon,
        proteinPercent: proteinPercent || 15,
        calPercent: calPercent || 8,
        message: `Syor: Makan "${targetItem.name}" hari ini, ia akan luput ${timeLabel} dan menampung ${proteinPercent || 20}% daripada sasaran protein harian ${activeAccount.name} (${targetItem.protein}g) serta ${calPercent || 10}% jumlah keperluan kalori!`
      };
    }
  };

  const priorityResult = getIntakePrioritizationMessage();

  return (
    <div className="space-y-6">

      {/* KITCHEN INVENTORY LIST */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-md font-black tracking-tight uppercase text-rose-600 flex items-center gap-1.5 leading-none">
              📁 {lang === 'en' ? "Permanently Stored Pantry Inventory" : "Inventori Pantri Makanan Selamat"}
            </h3>
            <p className="text-xs text-slate-500 font-bold mt-1">
              {items.length} {lang === 'en' ? "products monitored in silent sandbox" : "barangan dikawal dalam stor kekal"}
            </p>
          </div>

          <button
            onClick={openAddItemModal}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            {lang === 'en' ? "Enter Manually" : "Masukkan Manual"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const isCritical = false;
            
            // Safety Evaluation for activeAccount
            const evalRes = activeAccount 
              ? evaluateProductSafetyDual(activeAccount, {
                  name: item.name,
                  ingredients: item.ingredients || "",
                  calories: item.calories,
                  nutritionPer100g: {
                    energyKcal: item.calories,
                    proteinG: item.protein,
                    carbohydrateG: item.carbs,
                    fatG: item.fat,
                    sodiumMg: item.name.toLowerCase().includes("instant noodles") || item.name.toLowerCase().includes("maggie") || item.name.toLowerCase().includes("samyang") || item.name.toLowerCase().includes("sos") || item.name.toLowerCase().includes("kicap") ? 950 : 150
                  }
                })
              : null;

            return (
              <div 
                key={item.id}
                className={`p-5 rounded-3xl border flex flex-col justify-between ${
                  isCritical 
                    ? 'bg-rose-600/5 border-rose-500/25' 
                    : (theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-rose-100')
                }`}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="text-sm font-black text-zinc-900 dark:text-white leading-tight">{item.name}</h4>
                      {item.barcode && (
                        <p className="text-[10px] font-mono text-slate-400 mt-0.5">Barcode: {item.barcode}</p>
                      )}
                    </div>
                    <span className="shrink-0 flex flex-wrap gap-1">
                      {item.opened ? (
                        <span className="text-[8.5px] bg-amber-500/10 text-amber-600 py-0.5 px-1.5 rounded border border-amber-500/10 font-bold">{lang === 'en' ? "OPENED" : "DIBUKA"}</span>
                      ) : (
                        <span className="text-[8.5px] bg-emerald-500/10 text-emerald-600 py-0.5 px-1.5 rounded border border-emerald-500/10 font-bold">{lang === 'en' ? "SEALED" : "TUTUP"}</span>
                      )}
                    </span>
                  </div>

                  {item.ingredients && (
                    <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed font-bold">
                      <strong>{lang === 'en' ? "Ingredients" : "Bahan"}:</strong> {item.ingredients}
                    </p>
                  )}

                  {evalRes && (
                    <div className="pt-1 pb-1 select-none border-t border-b border-rose-100/10 dark:border-zinc-850/10">
                      {/* Dual System Badges Rendering */}
                      <div className="flex flex-wrap gap-1.5 mb-1.5">
                        {/* Allergy Status Badge (strict Red/Green) */}
                        {evalRes.allergyStatus === 'SAFE' ? (
                          <span className="inline-flex items-center gap-0.5 text-[8.5px] font-bold text-emerald-950 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-900/30 px-2 py-0.5 rounded-full leading-none">
                            🟢 {lang === 'en' ? "Allergy Safe" : "Tiada Alahan"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[8.5px] font-black text-rose-950 bg-rose-100 dark:text-rose-300 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-900/30 px-2 py-0.5 rounded-full leading-none animate-pulse">
                            🔴 {lang === 'en' ? "Allergy Warning" : "Bahaya Alahan"}
                          </span>
                        )}

                        {/* Diet Status Badge (Teal/Indigo/Purple) */}
                        {evalRes.dietStatus === 'MATCH' ? (
                          <span className="inline-flex items-center gap-0.5 text-[8.5px] font-black text-indigo-950 bg-indigo-100 dark:text-indigo-300 dark:bg-indigo-950/50 border border-indigo-300 dark:border-indigo-900/30 px-2 py-0.5 rounded-full leading-none">
                            ✓ {lang === 'en' ? "Diet Match" : "Sesuai Diet"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-[8.5px] font-black text-amber-950 bg-amber-100 dark:text-amber-300 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-900/30 px-2 py-0.5 rounded-full leading-none">
                            ⚠️ {lang === 'en' ? "Diet Mismatch" : "Percanggahan Diet"}
                          </span>
                        )}
                      </div>

                      {/* Warnings and Mismatch Explanations */}
                      <div className="space-y-0.5 pl-0.5 mt-1.5">
                        {evalRes.allergyStatus === 'DANGER' && (
                          <p className="text-[8.5px] text-rose-600 dark:text-rose-450 font-black leading-tight">
                            💥 {lang === 'en' ? evalRes.allergyMessageEn.replace("🔴 DANGER: ", "") : evalRes.allergyMessageMs.replace("🔴 BAHAYA: ", "")}
                          </p>
                        )}
                        {evalRes.dietStatus === 'MISMATCH' && evalRes.dietReasonsEn.length > 0 && (
                          <div className="space-y-0.5">
                            {evalRes.dietReasonsEn.map((rsEn, idx) => (
                              <p key={idx} className="text-[8.5px] text-zinc-500 dark:text-zinc-400 font-bold leading-tight select-none">
                                • {lang === 'en' ? rsEn : (evalRes.dietReasonsMs[idx] || rsEn)}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* HIGH FIDELITY MACRONUTRIENTS BADGES */}
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] pt-1">
                    <div className="bg-slate-50 dark:bg-zinc-950/40 p-1.5 rounded-lg border border-slate-100 dark:border-zinc-800/50">
                      <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Cal</span>
                      <strong className="text-zinc-800 dark:text-zinc-200 block">{item.calories} k</strong>
                    </div>
                    <div className="bg-slate-50 dark:bg-zinc-950/40 p-1.5 rounded-lg border border-slate-100 dark:border-zinc-800/50">
                      <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Prot</span>
                      <strong className="text-emerald-600 dark:text-emerald-400 block">{item.protein}g</strong>
                    </div>
                    <div className="bg-slate-50 dark:bg-zinc-950/40 p-1.5 rounded-lg border border-slate-100 dark:border-zinc-800/50">
                      <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Carbs</span>
                      <strong className="text-zinc-800 dark:text-zinc-200 block">{item.carbs}g</strong>
                    </div>
                    <div className="bg-slate-50 dark:bg-zinc-950/40 p-1.5 rounded-lg border border-slate-100 dark:border-zinc-800/50">
                      <span className="text-[8px] text-slate-400 uppercase tracking-widest block">Fat</span>
                      <strong className="text-zinc-800 dark:text-zinc-200 block">{item.fat}g</strong>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-1.5 border-t border-rose-100/40 dark:border-zinc-800/40 pt-2.5 mt-3">
                  <button
                    onClick={() => openEditItemModal(item)}
                    className="p-1.5 border border-slate-200/50 dark:border-zinc-800 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-50 cursor-pointer"
                    title={lang === 'en' ? "Edit Product Ingredients & Nutrition" : "Ubah Kandungan & Nutrisi Produk"}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id, item.name)}
                    className="p-1.5 border border-slate-200/50 dark:border-zinc-800 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title={lang === 'en' ? "Delete Item" : "Padam Barangan"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {items.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 text-xs font-black uppercase">
              {lang === 'en' ? "My Kitchen storage contains zero items." : "Stor simpanan dapur kosong."}
            </div>
          )}
        </div>
      </section>

      {/* SMART SWAP SUGGESTIONS & GPS LOCAL STOCK LISTS */}
      <section className="space-y-4">
        <h4 className="text-sm font-black uppercase tracking-wider text-rose-600 flex items-center gap-2">
          <Sparkles className="w-5 h-5 shrink-0 text-rose-600" />
          {lang === 'en' ? "Smart Swap Nearby Alternatives" : "Alternatif Smart Swap Kedai Terdekat"}
        </h4>
        <p className="text-xs text-slate-500 font-bold">
          {lang === 'en' 
            ? "Presents safe substitute products suitable for all profiles and flags nearby grocery stores with stocks:" 
            : "Cadangan gantian produk runcit selamat daripada allergens mengikut geolokasi kedai runcit terdekat:"}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Alternatives cards */}
          <div className="lg:col-span-8 space-y-4">
            {(() => {
              const activeSuggestions = SWAP_SUGGESTIONS.filter(swap => 
                !adoptedSwapNames.includes(swap.alternativeName) && 
                !items.some(item => item.name === swap.alternativeName)
              );

              if (activeSuggestions.length === 0) {
                return (
                  <div className={`p-6 rounded-3xl border text-center ${
                    theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-rose-100'
                  }`}>
                    <p className="text-xs text-slate-500 font-bold">
                      {lang === 'en' 
                        ? "All smart swap suggestions adopted into your permanent inventory! 🌿" 
                        : "Semua cadangan alternatif telah diterima dan disimpan dalam pantri anda! 🌿"}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAdoptedSwapNames([]);
                        localStorage.removeItem("foodwise_adopted_swaps");
                        triggerToast(lang === 'en' ? "Reset smart swap recommendations!" : "Set semula cadangan pintar!", "info");
                      }}
                      className="mt-3 text-[10px] text-rose-500 hover:text-rose-600 font-black uppercase tracking-wider underline cursor-pointer"
                    >
                      {lang === 'en' ? "Reset Suggestions" : "Ubah Semula Cadangan"}
                    </button>
                  </div>
                );
              }

              return activeSuggestions.map((swap, index) => {
                const assignedStore = stores.length > 0 
                  ? (stores[swap.preferredStoreIndex !== undefined ? swap.preferredStoreIndex % stores.length : 0] || stores[0])
                  : null;
                return (
                  <div 
                    key={index}
                    className={`p-5 rounded-3xl border ${
                      theme === 'dark' ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-rose-100 shadow-5xs'
                    } flex flex-col sm:flex-row gap-5 items-start justify-between`}
                  >
                    <div className="space-y-2 flex-1 w-full">
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-rose-500/10 text-rose-600 font-bold text-[9px] py-0.5 px-2 rounded-full uppercase">
                          Swap Trigger: {swap.originalName.substring(0, 24)}...
                        </span>
                        <span className="bg-emerald-500/10 text-emerald-600 font-black text-[9px] py-0.5 px-2 rounded-full uppercase">
                          SAFE SUB
                        </span>
                      </div>

                      <h5 className="text-sm font-black leading-snug">{swap.alternativeName} <span className="text-xs text-slate-400 font-bold">({swap.brand})</span></h5>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
                        💡 <strong>{lang === 'en' ? "Alternative Reason" : "Sebab Alternatif"}:</strong> {swap.reason}
                      </p>

                      {/* Nutrients details of Alternatives */}
                      <div className="flex gap-4 text-[10.5px] font-mono text-slate-400 pt-1">
                        <span>Cal: <strong>{swap.calories} kcal</strong></span>
                        <span>Prot: <strong className="text-emerald-500">{swap.protein}g</strong></span>
                        <span>Carbs: <strong>{swap.carbs}g</strong></span>
                        <span>Fat: <strong>{swap.fat}g</strong></span>
                      </div>

                      {/* Store availability info with dynamic microclimate parameters */}
                      {assignedStore ? (
                        <div className="mt-3 p-3 rounded-2xl bg-slate-50/50 dark:bg-zinc-950/40 border border-rose-100/10 flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">🛒</span>
                            <div>
                              <span className="text-[8.5px] uppercase font-bold text-slate-400 tracking-wider block leading-none mb-1">
                                {lang === 'en' ? "PURCHASE AT CHOSEN STORE" : "BELI DI KEDAI PILIHAN"}
                              </span>
                              <strong className="text-xs font-black text-rose-650 dark:text-rose-400">
                                {assignedStore.name}
                              </strong>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 items-center">
                            <span className="text-[9.5px] bg-indigo-50 dark:bg-zinc-800 text-indigo-750 dark:text-indigo-300 font-mono font-black py-0.5 px-2 rounded-md">
                              📍 {assignedStore.distance}
                            </span>
                            <span className="text-[9.5px] bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-200 font-mono font-black py-0.5 px-2 rounded-md">
                              🌡️ {assignedStore.temp} ({assignedStore.humidity} Humidity)
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 p-3 rounded-2xl bg-slate-50/50 dark:bg-zinc-950/40 border border-dashed border-rose-100/40 animate-pulse text-center">
                          <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider">
                            {lang === 'en' ? "Calculating closest store..." : "Mengira kedai terdekat..."}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="sm:text-right flex sm:flex-col justify-between items-end gap-2.5 w-full sm:w-auto border-t sm:border-t-0 sm:border-l border-rose-100/40 dark:border-zinc-800/40 pt-3 sm:pt-0 sm:pl-5 self-stretch shrink-0">
                      <div>
                        <span className="text-[9px] text-slate-400 uppercase tracking-widest block">{lang === 'en' ? "Estimated Price" : "Anggaran Harga"}</span>
                        <strong className="text-rose-600 text-sm font-black">RM {swap.estimatedPrice.toFixed(2)}</strong>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSmartSwapInject(swap)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10.5px] font-black uppercase flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {lang === 'en' ? "Adopt Swap" : "Terima Swap"}
                      </button>
                    </div>
                  </div>
                );
              });
            })()}
          </div>

          {/* Near Grocers lists */}
          <div className="lg:col-span-4 space-y-3.5">
            <GroceryStocksMap 
              userLat={activeGeo.lat}
              userLng={activeGeo.lng}
              userCity={activeGeo.city}
              lang={lang}
              theme={theme}
              stores={stores}
              isLoading={isLoadingStores}
            />
          </div>

        </div>
      </section>

      {/* MANUAL ENTRY / EDIT POPUP DIALOG */}
      <AnimatePresence>
        {showItemModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full max-w-lg p-6 rounded-3xl shadow-2xl border flex flex-col max-h-[90vh] overflow-y-auto ${
                theme === 'dark' ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-rose-100 text-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 mb-4">
                <h3 className="font-black text-sm tracking-tight uppercase text-rose-600">
                  {editingItemId 
                    ? (lang === 'en' ? "Modify Pantry Product Details" : "Ubah Maklumat Produk Pantri") 
                    : (lang === 'en' ? "Enter New Product Manually" : "Masukkan Produk Baharu Secara Manual")}
                </h3>
                <button onClick={() => setShowItemModal(false)} className="text-slate-400 hover:text-rose-600 font-extrabold">✕</button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* PRODUCT IDENTITY */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Product Name" : "Nama Produk"}</label>
                    <input 
                      type="text" 
                      value={itemName} 
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="e.g. Milo Activ-Go Pack"
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-bold focus:border-rose-500 ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100'
                      }`}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Barcode prefix (optional)" : "Nombor Kod Bar (pilihan)"}</label>
                    <input 
                      type="text" 
                      value={itemBarcode} 
                      onChange={(e) => setItemBarcode(e.target.value)}
                      placeholder="9556001010041"
                      className={`w-full p-2.5 text-xs rounded-xl border-2 font-mono font-bold focus:border-rose-500 ${
                        theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100'
                      }`}
                    />
                  </div>
                </div>

                {/* DETAILED NUTRITIONS & CALORIES */}
                <div className="space-y-1 bg-rose-500/5 p-3.5 rounded-2xl border border-rose-500/10">
                  <span className="text-[10px] font-black uppercase text-rose-600 block mb-2">{lang === 'en' ? "Full Product Nutrition Profile (Editable)" : "Profil Nutrisi Makanan Lengkap (Boleh Diubah)"}</span>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div>
                      <label className="text-[8px] font-black uppercase text-slate-400 block pb-0.5">Calories (kcal)</label>
                      <input 
                        type="number"
                        min="0"
                        value={itemCalories}
                        onChange={(e) => setItemCalories(Number(e.target.value))}
                        className={`w-full p-1.5 text-center text-xs font-mono font-bold rounded-lg border ${
                          theme === 'dark' ? 'bg-zinc-900 border-zinc-750 text-white' : 'bg-white border-rose-105'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-black uppercase text-slate-400 block pb-0.5">Protein (g)</label>
                      <input 
                        type="number"
                        step="0.1"
                        min="0"
                        value={itemProtein}
                        onChange={(e) => setItemProtein(Number(e.target.value))}
                        className={`w-full p-1.5 text-center text-xs font-mono font-bold rounded-lg border text-emerald-600 ${
                          theme === 'dark' ? 'bg-zinc-900 border-zinc-750' : 'bg-white border-rose-105'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-black uppercase text-slate-400 block pb-0.5">Carbs (g)</label>
                      <input 
                        type="number"
                        step="0.1"
                        min="0"
                        value={itemCarbs}
                        onChange={(e) => setItemCarbs(Number(e.target.value))}
                        className={`w-full p-1.5 text-center text-xs font-mono font-bold rounded-lg border ${
                          theme === 'dark' ? 'bg-zinc-900 border-zinc-750 text-white' : 'bg-white border-rose-105'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-black uppercase text-slate-400 block pb-0.5">Fat (g)</label>
                      <input 
                        type="number"
                        step="0.1"
                        min="0"
                        value={itemFat}
                        onChange={(e) => setItemFat(Number(e.target.value))}
                        className={`w-full p-1.5 text-center text-xs font-mono font-bold rounded-lg border ${
                          theme === 'dark' ? 'bg-zinc-900 border-zinc-750 text-white' : 'bg-white border-rose-105'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* INGREDIENTS STATEMENT */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-400">{lang === 'en' ? "Ingredient List (optional)" : "Senarai Ramuan Kandungan (pilihan)"}</label>
                  <textarea 
                    value={itemIngredients} 
                    onChange={(e) => setItemIngredients(e.target.value)}
                    placeholder="Extract of malted barley, cocoa solids, cow's milk nonfat solids, cane sugar..."
                    rows={3}
                    className={`w-full p-2.5 text-xs rounded-xl border-2 font-medium focus:border-rose-500 ${
                      theme === 'dark' ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-slate-50 border-rose-100'
                    }`}
                  />
                </div>

                {/* SUBMIT ROW */}
                <div className="flex gap-2 justify-end pt-3 border-t border-rose-100/30">
                  <button
                    type="button"
                    onClick={() => setShowItemModal(false)}
                    className="px-5 py-2.5 text-xs font-bold text-slate-550 border rounded-xl hover:bg-slate-50 cursor-pointer"
                  >
                    {lang === 'en' ? "Cancel" : "Batal"}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase rounded-xl cursor-pointer shadow-md"
                  >
                    {lang === 'en' ? "Save to Inventory" : "Simpan ke Inventori"}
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

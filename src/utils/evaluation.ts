import { UserProfile } from '../components/Sidebar';

export interface EvaluationResult {
  allergyStatus: 'SAFE' | 'DANGER';
  allergyMessageEn: string;
  allergyMessageMs: string;
  dietStatus: 'MATCH' | 'MISMATCH';
  dietMessageEn: string;
  dietMessageMs: string;
  dietReasonsEn: string[];
  dietReasonsMs: string[];
}

export function evaluateProductSafetyDual(
  member: UserProfile,
  product: {
    name?: string;
    ingredients?: string;
    allergens?: string[];
    halalStatus?: string;
    nutritionPer100g?: {
      energyKcal?: number;
      proteinG?: number;
      carbohydrateG?: number;
      fatG?: number;
      sodiumMg?: number;
    };
    calories?: number;
  }
): EvaluationResult {
  const nameLower = (product.name || "").toLowerCase();
  const ingLower = (product.ingredients || "").toLowerCase();
  const mName = (member.name || "").toLowerCase();
  const mPref = (member.dietaryPreference || "").toLowerCase();

  const sodium = product.nutritionPer100g?.sodiumMg ?? 0;
  const carbs = product.nutritionPer100g?.carbohydrateG ?? 0;
  const halalStatus = product.halalStatus || "Halal Verified";

  // Check for high sugar / high fat indicators
  const isSweet = nameLower.includes("milo") || nameLower.includes("chrysanthemum") || nameLower.includes("sugar") || nameLower.includes("gula") || nameLower.includes("sweet") || nameLower.includes("pocky");
  const hasHighSugarValue = isSweet || ingLower.includes("sucrose") || ingLower.includes("fructose") || ingLower.includes("maltose") || ingLower.includes("dextrose") || ingLower.includes("sugar") || ingLower.includes("gula");
  const hasCarbsWarning = carbs > 50;

  let allergyStatus: 'SAFE' | 'DANGER' = 'SAFE';
  let allergyMessageEn = "🟢 No severe biological allergens detected.";
  let allergyMessageMs = "🟢 Tiada alahan biologi yang dikesan.";

  const dietReasonsEn: string[] = [];
  const dietReasonsMs: string[] = [];

  // ================= 1. BIOLOGICAL ALLERGENS CHECK =================
  const allergensCheckList = [
    { key: "peanut", labelEn: "Peanuts", labelMs: "Kacang Tanah" },
    { key: "kacang tanah", labelEn: "Peanuts", labelMs: "Kacang Tanah" },
    { key: "kacang landuk", labelEn: "Kacang Landuk", labelMs: "Kacang Landuk" },
    { key: "landuk", labelEn: "Kacang Landuk", labelMs: "Kacang Landuk" },
    { key: "udang", labelEn: "Shrimp / Prawn", labelMs: "Udang" },
    { key: "shrimp", labelEn: "Shrimp", labelMs: "Udang" },
    { key: "prawn", labelEn: "Prawn", labelMs: "Udang" },
    { key: "ketam", labelEn: "Crab", labelMs: "Ketam" },
    { key: "crab", labelEn: "Crab", labelMs: "Ketam" },
    { key: "belacan", labelEn: "Belacan / Shrimp Paste", labelMs: "Belacan" },
    { key: "shrimp paste", labelEn: "Shrimp Paste", labelMs: "Pes Udang" },
    { key: "crustacean", labelEn: "Shellfish", labelMs: "Haiwan Bercangkerang" },
    { key: "shellfish", labelEn: "Shellfish", labelMs: "Kerang-kerangan" }
  ];

  // Specific check for Zara (highly allergic) or general profile allergens
  const isZara = mName.includes("zara") || mName.includes("chong");
  const hasMemberAllergens = member.allergens && member.allergens.length > 0;

  if (isZara || hasMemberAllergens) {
    const listToCheck = isZara
      ? ["peanuts", "peanut", "kacang tanah", "belacan", "udang", "landuk", "kacang landuk", "shellfish"]
      : member.allergens.map(a => a.toLowerCase().split("(")[0].trim());

    const matchedAllergen = allergensCheckList.find(item => {
      return (
        listToCheck.some(allKey => item.key.includes(allKey) || allKey.includes(item.key)) &&
        (ingLower.includes(item.key) || nameLower.includes(item.key))
      );
    });

    if (matchedAllergen) {
      allergyStatus = 'DANGER';
      allergyMessageEn = `🔴 DANGER: Severe Allergy - Contains ${matchedAllergen.labelEn}!`;
      allergyMessageMs = `🔴 BAHAYA: Alahan Teruk - Mengandungi ${matchedAllergen.labelMs}!`;
    } else {
      // General match fallback
      const directMatchingAllergen = (member.allergens || []).find(all => {
        const cleanArg = all.toLowerCase().split("(")[0].trim();
        return cleanArg && (ingLower.includes(cleanArg) || nameLower.includes(cleanArg));
      });

      if (directMatchingAllergen) {
        allergyStatus = 'DANGER';
        allergyMessageEn = `🔴 DANGER: Severe Allergy - Contains ${directMatchingAllergen}!`;
        allergyMessageMs = `🔴 BAHAYA: Alahan Teruk - Mengandungi ${directMatchingAllergen}!`;
      }
    }
  }

  // ================= 2. LIFESTYLE DIET CHECK (Unified Evaluation Engine) =================
  const LOCAL_DIETARY_CONCERNS_DATABASE = {
    "no_sugar_diabetic_friendly": {
      "restricted_ingredients": [
        "sugar", "gula", "sucrose", "glucose", "fructose", "corn syrup", 
        "high fructose corn syrup", "maltodextrin", "dextrose", "honey", 
        "madu", "maple syrup", "molasses", "agave nectar", "gula melaka"
      ],
      "acceptable_alternatives": ["stevia", "ekstrak stevia", "sucralose", "aspartame", "monk fruit"]
    },
    "low_sodium_darah_tinggi": {
      "restricted_ingredients": [
        "salt", "garam", "sodium", "natrium", "monosodium glutamate", 
        "msg", "sodium benzoate", "sodium chloride", "kicap", "soy sauce"
      ],
      "acceptable_alternatives": ["potassium chloride", "klorida kalium"]
    },
    "lactose_free": {
      "restricted_ingredients": [
        "milk", "susu", "lactose", "whey", "butter", "mentega", "cream", 
        "krim", "skimmed milk powder", "susu tepung skim", "cheese", "keju"
      ],
      "acceptable_alternatives": ["almond milk", "soy milk", "susu soya", "oat milk"]
    }
  };

  const LOCAL_COMPLIANCE_DATABASE = {
    "halal_verified_only": {
      "forbidden_ingredients": [
        "pork", "lard", "babi", "minyak babi", "gelatin (pork)", "bacon", 
        "ham", "alcohol", "khamr", "wine", "beer", "rum", "mirin", "sake",
        "non-halal meat", "daging tidak disembelih"
      ]
    },
    "halal_and_vegetarian": {
      "forbidden_ingredients": [
        "pork", "lard", "babi", "minyak babi", "gelatin (pork)", "bacon", "ham", 
        "alcohol", "khamr", "wine", "beer", "mirin", "sake",
        "chicken", "ayam", "beef", "daging", "lembu", "meat", "mutton", "kambing", 
        "fish", "ikan", "seafood", "shrimp", "udang", "crab", "ketam", "shellfish",
        "gelatin", "animal fat", "minyak haiwan", "rennet", "tallow", "lard oil",
        "milk protein", "protein susu", "skimmed milk powder", "susu tepung skim", 
        "whey", "lactose", "cheese", "keju", "egg", "telur", "albumin"
      ],
      "acceptable_plant_proteins": [
        "soy protein", "protein soya", "pea protein", "protein kacang", 
        "wheat gluten", "gluten gandum", "tofu", "tauhu", "tempeh"
      ]
    }
  };

  // Determine active profile flags
  const isDiabetic = mName.includes("papa") || mName.includes("father") || mName.includes("ahmad") || mPref.includes("diabetic") || mPref.includes("no sugar") || mPref.includes("sugar");
  const isHypertension = mName.includes("mama") || mName.includes("mother") || mName.includes("alisha") || mPref.includes("sodium") || mPref.includes("darah tinggi") || mPref.includes("hypertension") || mPref.includes("salt") || mPref.includes("sodium");
  const isLactose = mPref.includes("lactose") || mPref.includes("dairy") || mName.includes("lactose") || mName.includes("alisha") || mName.includes("mama");
  const isAmir = mName.includes("amir") || mName.includes("rizwan");

  // Determine active religious/lifestyle compliance tier
  const isHalalOnly = mPref.includes("halal verified only") || mPref.includes("sahkan halal sahaja") || isAmir || mPref.includes("halal");
  const isHalalVeg = mPref.includes("halal & vegetarian") || mPref.includes("halal & sayur") || mPref.includes("sayur");

  // A. Dietary Concern Evaluation Loop
  if (isDiabetic) {
    const concern = LOCAL_DIETARY_CONCERNS_DATABASE.no_sugar_diabetic_friendly;
    const foundRestricted = concern.restricted_ingredients.find(item => ingLower.includes(item) || nameLower.includes(item));
    if (foundRestricted) {
      dietReasonsEn.push(`Restricted: Contains '${foundRestricted}' (No Sugar / Diabetic Concern)`);
      dietReasonsMs.push(`Disekat: Mengandungi '${foundRestricted}' (Had Gula / Kawalan Diabetes)`);
    }
  }

  if (isHypertension) {
    const concern = LOCAL_DIETARY_CONCERNS_DATABASE.low_sodium_darah_tinggi;
    const foundRestricted = concern.restricted_ingredients.find(item => ingLower.includes(item) || nameLower.includes(item));
    if (foundRestricted) {
      dietReasonsEn.push(`Restricted: Contains '${foundRestricted}' (Low Sodium / Blood Pressure Control)`);
      dietReasonsMs.push(`Disekat: Mengandungi '${foundRestricted}' (Had Natrium / Tekanan Darah Tinggi)`);
    } else if (sodium > 400) {
      dietReasonsEn.push(`Restricted: High Sodium content (${sodium}mg/100g)`);
      dietReasonsMs.push(`Disekat: Tinggi kandungan Natrium (${sodium}mg/100g)`);
    }
  }

  if (isLactose) {
    const concern = LOCAL_DIETARY_CONCERNS_DATABASE.lactose_free;
    const foundRestricted = concern.restricted_ingredients.find(item => ingLower.includes(item));
    if (foundRestricted) {
      dietReasonsEn.push(`Restricted: Contains '${foundRestricted}' (Lactose Disapproved)`);
      dietReasonsMs.push(`Disekat: Mengandungi '${foundRestricted}' (Sensitif Laktosa)`);
    }
  }

  // B. Compliance Tier Evaluation Loop
  if (isHalalVeg) {
    const tier = LOCAL_COMPLIANCE_DATABASE.halal_and_vegetarian;
    const foundForbidden = tier.forbidden_ingredients.find(item => ingLower.includes(item) || nameLower.includes(item));
    if (foundForbidden) {
      dietReasonsEn.push(`Forbidden: Contains animal or non-halal ingredient '${foundForbidden}' (Halal & Vegetarian Tier)`);
      dietReasonsMs.push(`Dilarang: Mengandungi ramuan haiwan atau bukan halal '${foundForbidden}' (Gaya Halal & Sayuran)`);
    }
  } else if (isHalalOnly) {
    const tier = LOCAL_COMPLIANCE_DATABASE.halal_verified_only;
    const foundForbidden = tier.forbidden_ingredients.find(item => ingLower.includes(item) || nameLower.includes(item));
    if (foundForbidden || halalStatus === "Non-Halal") {
      const label = foundForbidden || "Non-Halal Status";
      dietReasonsEn.push(`Forbidden: Contains '${label}' (Halal Verified Only Tier)`);
      dietReasonsMs.push(`Dilarang: Mengandungi '${label}' (Gaya Sukat Halal Sahaja)`);
    }
  }

  // LOCAL ALLERGEN DATABASE DYNAMIC CHECK (Diet Mismatch toggle)
  const LOCAL_ALLERGEN_DATABASE = {
    "wheat": {
      "avoid_ingredients": [
        "bread crumbs", "farina", "bulgur", "farro", "cereal extract", "club wheat", 
        "couscous", "cracker meal", "flour", "durum", "einkorn", "emmer", 
        "hydrolyzed wheat protein", "kamut", "matzoh", "matzoh meal", "matzo", 
        "matzah", "matza", "pasta", "seitan", "semolina", "spelt", "sprouted wheat", 
        "triticale", "vital wheat gluten", "wheat bran", "wheat germ", "wheat gluten", 
        "wheat grass", "wheat malt", "wheat sprouts", "wheat starch", 
        "wheat bran hydrolysate", "wheat germ oil", "wheat protein isolate"
      ],
      "sometimes_found_in": [
        "glucose syrup", "oats", "soy sauce", "starch", "gelatinized starch", 
        "modified starch", "modified food starch", "vegetable starch", "surimi"
      ]
    },
    "egg": {
      "avoid_ingredients": [
        "albumin", "albumen", "egg", "egg white", "egg yolk", "dried egg", 
        "powdered egg", "egg solids", "eggnog", "globulin", "livetin", 
        "lysozyme", "vitellin"
      ],
      "sometimes_found_in": [
        "baked goods", "egg substitutes", "lecithin", "meatloaf", "meatballs", 
        "breaded items", "fried rice", "marzipan", "nougat", "drink foam", 
        "ice cream", "marshmallows", "pasta", "surimi", "mayonnaise", "meringue"
      ]
    },
    "sesame": {
      "avoid_ingredients": [
        "sesame", "benne", "benne seed", "benniseed", "gingelly", "gingelly oil", 
        "gomasio", "sesame salt", "sesame flour", "sesame oil", "sesame paste", 
        "sesame seed", "sesamol", "sesamum indicum", "sesemolina", "halvah", 
        "sim sim", "tahini", "tahina", "tehina", "til"
      ],
      "sometimes_found_in": []
    },
    "soy": {
      "avoid_ingredients": [
        "edamame", "soy", "soy albumin", "soy cheese", "soy fiber", "soy flour", 
        "soy grits", "soy ice cream", "soy milk", "soy nuts", "soy sprouts", 
        "soy yogurt", "soya", "soybean", "soybean curd", "soybean granules", 
        "tamari", "natto", "soy protein", "soy protein concentrate", 
        "soy protein hydrolyzed", "soy protein isolate", "tempeh", 
        "textured vegetable protein", "tvp", "shoyu", "tofu"
      ],
      "sometimes_found_in": [
        "soy sauce", "vegetable broth", "vegetable gum", "vegetable starch"
      ]
    },
    "crustacean": {
      "avoid_ingredients": [
        "shellfish", "barnacle", "crab", "crawfish", "crawdad", "crayfish", 
        "ecrevisse", "krill", "lobster", "langouste", "langoustine", 
        "moreton bay bugs", "scampi", "tomalley", "prawns", "蝦", "shrimp", "crevette"
      ],
      "sometimes_found_in": [
        "bouillabaisse", "cuttlefish ink", "glucosamine", "fish stock", 
        "seafood flavoring", "crab extract", "clam extract", "surimi"
      ]
    }
  };

  const textToScanNormalized = `${nameLower} ${ingLower}`.replace(/[\r\n]+/g, " ");

  const memberAllergenKeys = (member.allergens || []).map(a => a.toLowerCase());

  memberAllergenKeys.forEach((allergenRaw) => {
    let matchedKey: "wheat" | "egg" | "sesame" | "soy" | "crustacean" | null = null;
    if (allergenRaw.includes("wheat") || allergenRaw.includes("gandum")) {
      matchedKey = "wheat";
    } else if (allergenRaw.includes("egg") || allergenRaw.includes("telur")) {
      matchedKey = "egg";
    } else if (allergenRaw.includes("sesame") || allergenRaw.includes("bijan")) {
      matchedKey = "sesame";
    } else if (allergenRaw.includes("soy") || allergenRaw.includes("soya") || allergenRaw.includes("kicap")) {
      matchedKey = "soy";
    } else if (allergenRaw.includes("crustacean") || allergenRaw.includes("shrimp") || allergenRaw.includes("prawn") || allergenRaw.includes("crab") || allergenRaw.includes("udang") || allergenRaw.includes("ketam") || allergenRaw.includes("belacan") || allergenRaw.includes("shellfish")) {
      matchedKey = "crustacean";
    }

    if (matchedKey) {
      const dbEntry = LOCAL_ALLERGEN_DATABASE[matchedKey];
      
      dbEntry.avoid_ingredients.forEach((avoidIng) => {
        if (textToScanNormalized.includes(avoidIng)) {
          dietReasonsEn.push(`Avoid: Contains '${avoidIng}' matching active ${matchedKey} allergen risk`);
          dietReasonsMs.push(`Elakkan: Mengandungi '${avoidIng}' sepadan dengan risiko alahan ${matchedKey}`);
        }
      });

      dbEntry.sometimes_found_in.forEach((someIng) => {
        if (textToScanNormalized.includes(someIng)) {
          dietReasonsEn.push(`Caution: May contain '${someIng}' (sometimes found in items containing ${matchedKey})`);
          dietReasonsMs.push(`Paswaspada: Mungkin mengandungi '${someIng}' (kadangkala dikesan pada produk yang mempunyai ${matchedKey})`);
        }
      });
    }
  });

  const dietStatus = dietReasonsEn.length > 0 ? 'MISMATCH' : 'MATCH';
  const dietMessageEn = dietStatus === 'MATCH'
    ? "✓ Lifestyle Diet Compatible"
    : "⚠️ Diet Mismatch";
  const dietMessageMs = dietStatus === 'MATCH'
    ? "✓ Sesuai Gaya Hidup"
    : "⚠️ Percanggahan Diet";

  return {
    allergyStatus,
    allergyMessageEn,
    allergyMessageMs,
    dietStatus,
    dietMessageEn,
    dietMessageMs,
    dietReasonsEn,
    dietReasonsMs
  };
}

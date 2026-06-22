/**
 * High-Precision OCR Text Reconstruction Utility
 * Specialized for noisy, reflective, and distorted Malaysian product packaging.
 */

// Replacement dictionary for structural context repairs (glare & shadow compensation)
const OCR_REPAIR_MAP: { [key: string]: string | RegExp } = {
  // Ingredient indicators
  "ingredi_n_s": "ingredients",
  "ingred_ents": "ingredients",
  "ingredlents": "ingredients",
  "1ngredients": "ingredients",
  "ingredents": "ingredients",
  "lngredients": "ingredients",
  "r_muan": "ramuan",
  "ram_an": "ramuan",
  "rnauan": "ramuan",
  "rmuan": "ramuan",

  // Staples (English)
  "w_eat": "wheat",
  "whe_t": "wheat",
  "wh3at": "wheat",
  "fl_ur": "flour",
  "flo_r": "flour",
  "f1our": "flour",
  "co_oa": "cocoa",
  "c0coa": "cocoa",
  "s_gar": "sugar",
  "su_ar": "sugar",
  "sug_r": "sugar",
  "mil_": "milk",
  "b_rley": "barley",

  // Staples & Allergens (Bahasa Malaysia)
  "tepu_g": "tepung",
  "tep_ng": "tepung",
  "g_ndum": "gandum",
  "gan_um": "gandum",
  "b_lacan": "belacan",
  "bela_an": "belacan",
  "u_ang": "udang",
  "uda_g": "udang",
  "kac_ng": "kacang",
  "kaca_g": "kacang",
  "s_ntan": "santan",
  "san_an": "santan",
  "k_cap": "kicap",
  "ki_ap": "kicap",
  "t_lur": "telur",
  "te_ur": "telur",

  // Additives / Regulators (Halal/Syubhah)
  "c_rmine": "carmine",
  "car_ine": "carmine",
  "g_latin": "gelatin",
  "gel_tin": "gelatin",
  "m_rin": "mirin",
  "mi_in": "mirin",
  "al_ohol": "alcohol",
  "alc_hol": "alcohol",
};

/**
 * Normalizes INS / E numbers which are commonly distorted by glare, reflections, or curves
 */
function correctFoodAdditives(text: string): string {
  let cleaned = text;

  // Pattern: distortion of "ins" followed by digits (e.g. 1ns476, lns322, in5500, ims322)
  cleaned = cleaned.replace(/(1ns|lns|in5|lms|ims|1n5|ln5|1ms)(\s*)(\d{3,4})([a-z]?)/gi, (match, prefix, space, digits, suffix) => {
    return `ins ${digits}${suffix || ""}`.toLowerCase();
  });

  // Pattern: distortion of "e" prefix followed by digits (e.g. e-476, e 322, e500)
  cleaned = cleaned.replace(/\be[- ]?(\d{3,4})([a-z]?)\b/gi, (match, digits, suffix) => {
    return `e${digits}${suffix || ""}`.toLowerCase();
  });

  return cleaned;
}

/**
 * Removes non-ingredient noise (Net weight, storage instructions, etc.)
 */
function stripPackagingMetadata(text: string): string {
  let cleaned = text;

  // Noise list to remove
  const metadataPatterns = [
    /net\s*weight\s*(?:[\d.]+\s*[a-z]+)?/gi,
    /berat\s*bersih\s*(?:[\d.]+\s*[a-z]+)?/gi,
    /best\s*before\s*.*$/gi,
    /baik\s*sebelum\s*.*$/gi,
    /keep\s*in\s*a?\s*cool\s*(?:and)?\s*dry\s*place/gi,
    /simpan\s*di\s*tempat\s*(?:yang)?\s*(?:dingin|kering)/gi,
    /manufactured\s*by\s*.*$/gi,
    /dikilang\s*oleh\s*.*$/gi,
    /barcode\s*.*$/gi,
    /contains\s*permitted\s*.*(?:color|flavour|preservative)/gi,
    /mengandungi\s*.*(?:pewarna|perisa|pengawet)\s*yang\s*dibenarkan/gi
  ];

  metadataPatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, " ");
  });

  return cleaned;
}

/**
 * Reconstructs messy and glare-distorted Malaysian packaging text cleanly
 */
export function reconstructOcrText(rawText: string): string {
  if (!rawText) return "";

  // 1. Initial lowercasing and line break flattening
  let cleaned = rawText.toLowerCase().replace(/[\r\n]+/g, " ");

  // 2. Glare and Shadow exact token replacements
  // Split into tokens to replace specific damaged words
  let words = cleaned.split(/[\s,]+/);
  words = words.map(word => {
    // Check direct match in repair library
    if (OCR_REPAIR_MAP[word]) {
      return OCR_REPAIR_MAP[word] as string;
    }
    // Check fuzzy match (e.g. replacing wildcards/underscores/strange symbols)
    for (const [key, replacement] of Object.entries(OCR_REPAIR_MAP)) {
      if (typeof replacement === 'string') {
        // If word differs by only a tiny edit distance, or contains a regex-like pattern
        const escapeReg = key.replace(/_/g, ".");
        const rx = new RegExp(`^${escapeReg}$`, "i");
        if (rx.test(word)) {
          return replacement;
        }
      }
    }
    return word;
  });
  cleaned = words.join(" ");

  // 3. INS Additive corrections
  cleaned = correctFoodAdditives(cleaned);

  // 4. Strip industrial packaging non-ingredient metadata
  cleaned = stripPackagingMetadata(cleaned);

  // 5. Clean boundary segmentation & formatting
  // Extract only the ingredients block if it has headers like "ingredients:" or "ramuan:"
  const ingredientsHeaderPatterns = [
    /\bingredients\b\s*[:;-]?/i,
    /\bramuan\b\s*[:;-]?/i
  ];

  let ingredientBlock = cleaned;
  for (const headerPattern of ingredientsHeaderPatterns) {
    const match = cleaned.match(headerPattern);
    if (match && match.index !== undefined) {
      // Isolate everything after the ingredients header
      ingredientBlock = cleaned.substring(match.index + match[0].length);
      break;
    }
  }

  // Segment cleanly into a standardized comma-separated list
  const segmentedItems = ingredientBlock
    .split(/[,.;()]+/g)
    .map(item => item.trim())
    .filter(item => {
      // Keep only items that have letters/numbers and are longer than 1 character (removes lens artifacts or crease residue)
      return item.length > 1 && /[a-z0-9]/i.test(item);
    });

  // Re-join with standardized capitalization of first letters or keep standard
  return segmentedItems.join(", ");
}

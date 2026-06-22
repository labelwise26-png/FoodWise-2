// Type definitions for the high-accuracy Malaysian Smart Camera Scanner (FoodWise Edition)

export interface NutritionalInfo {
  energyKcal: number;
  proteinG: number;
  carbohydrateG: number;
  fatG: number;
  sodiumMg: number;
}

export interface ScanResult {
  barcode?: string;
  name?: string;
  brand?: string;
  category?: string;
  ingredients?: string;
  image_url?: string;
  allergens?: string[];
  halalStatus?: 'Halal Certified' | 'Doubtful' | 'Non-Halal' | 'Halal Verified' | 'Questionable';
  halalNotes?: string;
  estimatedPrice?: number; // in RM
  calories?: number;
  malaysianAvailability?: string; // e.g. "Widely available in Lotus's, Giant, Aeon"
  source?: 'API' | 'Local Database' | 'OpenAI Vision' | 'Local OCR';
  
  // High-accuracy Malaysian Product features
  isBuatanMalaysia?: boolean;
  halalCertifier?: string;
  jakimHalalLogoVisible?: boolean;
  localAllergenTags?: string[];
  ingredientsText?: string;
  nutritionPer100g?: NutritionalInfo;
  estimatedPriceRM?: number;
}

export interface ReceiptScanItem {
  id: string;
  name: string;
  price: number; // in RM
}

export interface ReceiptScanResult {
  merchantName?: string;
  items: ReceiptScanItem[];
  subtotal: number;
  sst: number;
  total: number;
  paymentMethod?: string; // Tunai / Kad / DuitNow / E-Wallet
  currency: string; // RM
}

import { ScanResult, ReceiptScanResult } from './types';

export interface NutritionalInfo {
  energyKcal: number;
  proteinG: number;
  carbohydrateG: number;
  fatG: number;
  sodiumMg: number;
}

export interface MalaysianProduct {
  barcode: string;
  productName: string;
  brand: string;
  isBuatanMalaysia: boolean;
  halalStatus: 'Halal Certified' | 'Doubtful' | 'Non-Halal';
  halalCertifier: string;
  jakimHalalLogoVisible: boolean;
  allergens: string[];
  localAllergenTags: string[];
  ingredientsText: string;
  nutritionPer100g: NutritionalInfo;
  estimatedPriceRM: number;
}

// Exact dictionary/record format requested by user
export const MALAYSIAN_STAPLES_DATABASE_RECORD: Record<string, MalaysianProduct> = {
  "9556001129741": {
    barcode: "9556001129741",
    productName: "Mi 2 Minit Perisa Kari (Instant Noodles)",
    brand: "Maggi",
    isBuatanMalaysia: true,
    halalStatus: "Halal Certified",
    halalCertifier: "JAKIM (Malaysia)",
    jakimHalalLogoVisible: true,
    allergens: ["Wheat", "Soy"],
    localAllergenTags: ["Gluten / Gandum", "Soya / Soya"],
    ingredientsText: "Noodle Cake: Wheat Flour (70%), Palm Oil, Salt, Mineral (Potassium Chloride). Contains Stabilisers As Permitted Food Conditioner. Soup Mix: Salt, Palm Fat And Olein, Tapioca Starch, Mineral (Potassium Chloride), Sugar, Chilli, Wheat Flour, Maltodextrin, Garlic, Coriander, Spices, Onion, Cumin. Contains Monosodium Glutamate, Yeast Extract, Sodium Inosinate And Sodium Guanylate As Permitted Flavour Enhancer. Contains Acidity Regulator, Stabiliser and Anticaking Agent As Permitted Food Conditioner. Contains Permitted Flavouring (Contains Soya) And Colouring.",
    nutritionPer100g: {
      energyKcal: 442,
      proteinG: 9.3,
      carbohydrateG: 62.4,
      fatG: 17.3,
      sodiumMg: 1580
    },
    estimatedPriceRM: 5.80
  },
  "9556001217233": {
    barcode: "9556001217233",
    productName: "Milo 3-in-1 Original (Activ-Go)",
    brand: "Nestlé",
    isBuatanMalaysia: true,
    halalStatus: "Halal Certified",
    halalCertifier: "JAKIM (Malaysia)",
    jakimHalalLogoVisible: true,
    allergens: ["Milk", "Malt", "Gluten"],
    localAllergenTags: ["Susu / Tenusu", "Malt Barli", "Gluten"],
    ingredientsText: "Sugar, Malt Extract (contains Barley), Skimmed Milk Powder (Cow's Milk), Cocoa, Palm Oil, Soluble Corn Fibre, Minerals, Vitamins. Contains Permitted Flavouring Substance.",
    nutritionPer100g: {
      energyKcal: 418,
      proteinG: 11.2,
      carbohydrateG: 67.0,
      fatG: 10.1,
      sodiumMg: 170
    },
    estimatedPriceRM: 16.50
  },
  "9556135000014": {
    barcode: "9556135000014",
    productName: "Original Classic Enriched White Bread",
    brand: "Gardenia",
    isBuatanMalaysia: true,
    halalStatus: "Halal Certified",
    halalCertifier: "JAKIM (Malaysia)",
    jakimHalalLogoVisible: true,
    allergens: ["Wheat", "Gluten"],
    localAllergenTags: ["Gandum", "Gluten"],
    ingredientsText: "Unbleached High Protein Wheat Flour, Purified Water, Granulated Sugar, Vegetable Shortening (Palm Based), Baker's Yeast, Salt, Dough Conditioner (Permitted Food Conditioner), Calcium Propionate (Permitted Preservative), Nutrinegy (Vitamin A, E, Iron).",
    nutritionPer100g: {
      energyKcal: 262,
      proteinG: 8.8,
      carbohydrateG: 51.2,
      fatG: 2.5,
      sodiumMg: 490
    },
    estimatedPriceRM: 3.00
  },
  "9556108100141": {
    barcode: "9556108100141",
    productName: "Ping Pong Special Cream Crackers",
    brand: "Hup Seng",
    isBuatanMalaysia: true,
    halalStatus: "Halal Certified",
    halalCertifier: "JAKIM (Malaysia)",
    jakimHalalLogoVisible: true,
    allergens: ["Wheat", "Gluten"],
    localAllergenTags: ["Gandum", "Gluten"],
    ingredientsText: "Wheat Flour, Vegetable Oil (Palm Oil), Corn Starch, Glucose Syrup, Leavening Agent (Ammonium Bicarbonate), Salt, Full Cream Milk Powder, Yeast, Permitted Food Conditioner.",
    nutritionPer100g: {
      energyKcal: 511,
      proteinG: 7.6,
      carbohydrateG: 68.2,
      fatG: 23.1,
      sodiumMg: 520
    },
    estimatedPriceRM: 5.50
  },
  "9555022300057": {
    barcode: "9555022300057",
    productName: "Monster Noodle Snack (Chicken Flavour)",
    brand: "Mamee",
    isBuatanMalaysia: true,
    halalStatus: "Halal Certified",
    halalCertifier: "JAKIM (Malaysia)",
    jakimHalalLogoVisible: true,
    allergens: ["Wheat", "Gluten", "Soy"],
    localAllergenTags: ["Gandum", "Gluten", "Soya"],
    ingredientsText: "Wheat Flour, Vegetable Oil (Palm Oil contains Antioxidant E321), Salt, Sugar, Contains Monosodium Glutamate (E621), Disodium 5'-Guanylate (E627) and Disodium 5'-Inosinate (E631) as Permitted Flavour Enhancers, Flavouring Substances (Contains Soya), Spices, Garlic Powder, Contains Acidity Regulator (E500, E452) and Stabiliser (E412) as Permitted Food Conditioners.",
    nutritionPer100g: {
      energyKcal: 498,
      proteinG: 9.0,
      carbohydrateG: 64.0,
      fatG: 22.0,
      sodiumMg: 960
    },
    estimatedPriceRM: 4.20
  }
};

// Array-based mapped version of the products for quick list renders
export const MALAYSIAN_STAPLES_DATABASE: ScanResult[] = Object.values(MALAYSIAN_STAPLES_DATABASE_RECORD).map((prod) => ({
  barcode: prod.barcode,
  name: prod.productName,
  brand: prod.brand,
  category: prod.barcode === "9556001129741" ? "Instant Noodles" :
            prod.barcode === "9556001217233" ? "Malted Cocoa Beverage" :
            prod.barcode === "9556135000014" ? "Enriched Sliced Bread" :
            prod.barcode === "9556108100141" ? "Cream Crackers" : "Savory Noodle Snack",
  ingredients: prod.ingredientsText,
  allergens: prod.allergens,
  halalStatus: "Halal Verified", // Matches the internal app logic check for Halal Verified badge color code. But wait, in types.ts it can be 'Halal Certified' or 'Halal Verified'. Let's keep this as 'Halal Verified' or 'Halal Certified' as requested. We will support both in App.tsx!
  halalNotes: `Certified Halal by ${prod.halalCertifier}. Compliance status: 100% compliant. JAKIM Approved.`,
  estimatedPrice: prod.estimatedPriceRM,
  calories: prod.nutritionPer100g.energyKcal,
  malaysianAvailability: "100% Domestic Product of Malaysia. Available in major retail stores like Lotus's, Giant, Aeon Big, Mydin & 99 Speedmart.",
  
  // Custom rich properties
  isBuatanMalaysia: prod.isBuatanMalaysia,
  halalCertifier: prod.halalCertifier,
  jakimHalalLogoVisible: prod.jakimHalalLogoVisible,
  localAllergenTags: prod.localAllergenTags,
  ingredientsText: prod.ingredientsText,
  nutritionPer100g: prod.nutritionPer100g,
  estimatedPriceRM: prod.estimatedPriceRM
}));

// Include one non-halal item in the general list for dietary warning illustration
MALAYSIAN_STAPLES_DATABASE.push({
  barcode: "4902501053158",
  name: "Pocky Almond Crush (Import)",
  brand: "Glico Japan",
  category: "Chocolate Biscuit Sticks",
  ingredients: "Wheat flour, sugar, whole milk powder, almond pieces, cacao mass, cocoa butter, vegetable oil, shortening, whey powder, condensed milk, salt, yeast, emulsifier (soybean), gelatin (porcine source), flavor.",
  allergens: ["Wheat", "Milk", "Soy", "Tree Nuts (Almond)"],
  halalStatus: "Non-Halal",
  halalNotes: "Contains Porcine-sourced Gelatin (Babi/Pig origin) in imported formulation. No JAKIM certification.",
  estimatedPrice: 8.90,
  calories: 220,
  malaysianAvailability: "Imported specialty item. Found in imported snacks aisles of premium grocers.",
  isBuatanMalaysia: false,
  halalCertifier: "None (Contains Porcine Gelatin)",
  jakimHalalLogoVisible: false,
  localAllergenTags: ["Gandum", "Susu", "Soya", "Kekacang"],
  ingredientsText: "Wheat flour, sugar, whole milk powder, almond pieces, cacao mass, cocoa butter, vegetable oil, shortening, whey powder, condensed milk, salt, yeast, emulsifier (soybean), gelatin (porcine source), flavor.",
  nutritionPer100g: {
    energyKcal: 495,
    proteinG: 8.4,
    carbohydrateG: 58.6,
    fatG: 25.4,
    sodiumMg: 190
  },
  estimatedPriceRM: 8.90
});

// Presets for the 4 Scanning Modes (to allow quick demonstration/testing inside sandbox)
export const SCAN_PRESETS = {
  barcode: [
    {
      label: "Maggi Curry Instant Noodles (Barcode: 9556001129741)",
      barcode: "9556001129741"
    },
    {
      label: "Milo 3-in-1 Activ-Go Pack (Barcode: 9556001217233)",
      barcode: "9556001217233"
    },
    {
      label: "Gardenia Classic White Bread (Barcode: 9556135000014)",
      barcode: "9556135000014"
    },
    {
      label: "Classic Hup Seng Ping Pong Crackers (Barcode: 9556108100141)",
      barcode: "9556108100141"
    },
    {
      label: "Mamee Monster Noodle Snack (Barcode: 9555022300057)",
      barcode: "9555022300057"
    },
    {
      label: "Imported Snack with Gelatin (Barcode: 4902501053158)",
      barcode: "4902501053158"
    }
  ],
  ingredients: [
    {
      label: "Maggi Kari Noodles Ingredients (Verifiable Halal & Soy Allergen)",
      title: "Maggi Kari Cup Ingredients",
      text: "Tepung gandum, minyak sawit, garam, serbuk rempah kari (cili, kunyit, ketumbar, halia, jintan manis), msg, ekstrak soya, kepingan bawang kering, agen kondisioner makanan.",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&q=80&w=400",
      notes: "Contains JAKIM Halal logo on front packaging."
    },
    {
      label: "Non-Halal Imported Japanese Ramen Soup Pack",
      title: "Premium Tonkotsu Ramen Soup Powder",
      text: "Wheat flour, lard (oil from pork), dried pork broth, salt, monosodium glutamate spices, ginger oil, dried spring onion, soy sauce powder, mirin sake, emulsifying stabilizer.",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&q=80&w=400",
      notes: "Contains Lard (Minyak Babi) and Mirin (Alcohol compound). Questionable ingredients flagged."
    },
    {
      label: "Nasi Lemak Sambal Paste (Allergens: Belacan, Udang, Santan)",
      title: "Saji Sambal Nasi Lemak Paste",
      text: "Cili kering, bawang merah, minyak sawit, gula melaka, belacan kering asli (mengandungi udang kering & sotong), ekstrak santan kelapa, garam halus, mononatrium glutamat.",
      image: "https://images.unsplash.com/photo-1632223812856-3b60fb1db30c?auto=format&fit=crop&q=80&w=400",
      notes: "Contains Belacan (Shrimp Paste) and Santan (Coconut Milk). Highly allergenic for sensitive profiles."
    }
  ],
  product: [
    {
      label: "Yeo's Chrysanthemum Tea (Sinar Hiasan)",
      brand: "Yeo's Malaysia",
      productName: "Chrysanthemum Tea Less Sugar (Teh Bunga Yeo's)",
      category: "Canned Beverage / Teh",
      image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=400",
      mockResult: {
        name: "Yeo's Chrysanthemum Tea (Less Sugar)",
        brand: "Yeo's",
        category: "Asian Drinks",
        ingredients: "Water, Aqueous Extract of Chrysanthemum, Cane Sugar, Licorice Flavor.",
        allergens: [],
        halalStatus: "Halal Verified",
        halalNotes: "Official JAKIM HALAL logo present. Very popular refreshing beverage during hot days.",
        estimatedPrice: 2.20,
        malaysianAvailability: "Omnipresent in Malaysian food stalls, mamaks, petrol stations, and convenience chains."
      }
    },
    {
      label: "Dutch Lady Fresh Pure Milk Carton",
      brand: "Dutch Lady Malaysia",
      productName: "Dutch Lady Pure Farm Milk (Susu Segar)",
      category: "Dairy Product",
      image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=400",
      mockResult: {
        name: "Dutch Lady Pure Farm Full Cream Milk",
        brand: "Dutch Lady",
        category: "Pasteurized Dairy",
        ingredients: "Fresh Cow's Milk, Milk Solids Non-Fat, Vitamins (A, D3, B2).",
        allergens: ["Milk"],
        halalStatus: "Halal Verified",
        halalNotes: "JAKIM Halal certified. Sourced from local dairy farms in Nilai/Johor and imported pasteurizations.",
        estimatedPrice: 7.50,
        malaysianAvailability: "Widely stocked in refrigerated sections of Mydin, Aeon, Giant, Lotus's, and Speedmart."
      }
    }
  ],
  receipt: [
    {
      label: "Lotus's Supermarket Receipt (Bilingual Malay/English Retail - Standard)",
      rawText: `
      LOTUS'S MALAYSIA (LOTUSS STORES (M) SDN BHD)
      LOTUS'S CHERAS, KUALA LUMPUR
      TEL: 03-91302522
      
      ITEM                          PRICE (RM)
      MILO ACTIV-GO 1KG BG          19.90
      GARDENIA CLASSIC 400G          3.20
      MAGGI KARI 5X79G PK            5.50
      AYAM BRAND TUNA CHUNKS         7.20
      YEO CHRYSANTHEMUM 6S           7.80
      SAJI COCONUT OIL 5KG          32.50
      
      SUBTOTAL                      76.10
      CUKAI SST 6%                   4.56
      JUMLAH BESAR                  80.66
      
      BAYARAN: KAD KREDIT           80.66
      
      TERIMA KASIH DI ATAS KUNJUNGAN ANDA!
      `,
      merchant: "Lotus's Cheras",
      items: [
        { id: "1", name: "MILO ACTIV-GO 1KG BG", price: 19.90 },
        { id: "2", name: "GARDENIA CLASSIC 400G", price: 3.20 },
        { id: "3", name: "MAGGI KARI 5X79G PK", price: 5.50 },
        { id: "4", name: "AYAM BRAND TUNA CHUNKS", price: 7.20 },
        { id: "5", name: "YEO CHRYSANTHEMUM 6S", price: 7.80 },
        { id: "6", name: "SAJI COCONUT OIL 5KG", price: 32.50 }
      ],
      subtotal: 76.10,
      sst: 4.56,
      total: 80.66,
      paymentMethod: "Kad Kredit"
    },
    {
      label: "99 Speedmart Receipt (Compact Retail Run)",
      rawText: `
      99 SPEED MART SDN BHD (CO. NO. 519535-M)
      CAWANGAN SRI PETALING, KL
      
      KOD / BARANG                  HARGA (RM)
      MILO 3IN1 ACTIV 10S           11.20
      HUP SENG PP CRACKER 428G       4.80
      DUTCH LADY SUSU UHT 1L         5.90
      EGGS GRADE B 10S               4.20
      NESTLE ICE CREAM CUP           1.80
      
      JUMLAH SEBENTAR               27.90
      CUKAI (SST 0%)                 0.00
      JUMLAH                        27.90
      
      TUNAI                         30.00
      BAKI                           2.10
      `,
      merchant: "99 Speedmart Sri Petaling",
      items: [
        { id: "r1", name: "MILO 3IN1 ACTIV 10S", price: 11.20 },
        { id: "r2", name: "HUP SENG PP CRACKER 428G", price: 4.80 },
        { id: "r3", name: "DUTCH LADY SUSU UHT 1L", price: 5.90 },
        { id: "r4", name: "EGGS GRADE B 10S", price: 4.20 },
        { id: "r5", name: "NESTLE ICE CREAM CUP", price: 1.80 }
      ],
      subtotal: 27.90,
      sst: 0.00,
      total: 27.90,
      paymentMethod: "Tunai"
    }
  ]
};

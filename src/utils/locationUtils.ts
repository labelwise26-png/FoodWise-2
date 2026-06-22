export interface GrocerStock {
  productName: string;
  qty: number;
  freshScore: number;
}

export interface GrocerStore {
  name: string;
  lat: number;
  lng: number;
  distance: string;
  humidity: string;
  temp: string;
  stocks: GrocerStock[];
}

/**
 * Calculates standard Haversine distance between two coordinates in kilometers.
 */
export function calculateHaversineDistance(
  lat1: number, 
  lon1: number, 
  lat2: number, 
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

function pseudoRandom(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function generateDynamicStocksForStore(seed: number): GrocerStock[] {
  const possibleProducts = [
    "Milo 3-in-1 Original",
    "Mi 2 Minit Kari (Maggi)",
    "Original Classic Bread",
    "Ping Pong Special Crackers",
    "Monster Noodle Snack",
    "Schär Gluten-Free Crackers",
    "Therbal Organic Hibiscus",
    "Saitaku Premium Gluten-Free Tamari"
  ];
  
  const items: GrocerStock[] = [];
  const count = 3;
  for (let i = 0; i < count; i++) {
    const prodIdx = (seed + i * 7) % possibleProducts.length;
    const prodName = possibleProducts[prodIdx];
    
    if (items.some(item => item.productName === prodName)) continue;
    
    const qty = 5 + ((seed * (i + 1)) % 115);
    const freshScore = 85 + ((seed * (i + 2)) % 15);
    items.push({ productName: prodName, qty, freshScore });
  }
  return items;
}

/**
 * Calculates dynamic nearest grocers to user coordinates using standard Haversine formula.
 * Generates relative offsets around user physical GPS or manual overrides.
 * Programmatically adapts store names for Borneo or Peninsula Malaysia.
 */
export function getNearestGrocers(userLat: number, userLng: number, lang: 'en' | 'ms'): GrocerStore[] {
  // Let's determine regional prefixes based on coordinates
  // Sabah & Sarawak coordinates generally have longitude in range of Borneo (> 110)
  const isBorneo = userLng > 110;
  
  // Create completely programmatic dynamic store templates
  const templates = [
    {
      enName: isBorneo ? "Bataras Hypermarket" : "Symphony Agro-Fresh Mart",
      msName: isBorneo ? "Bataras Hypermarket" : "Pasar Segar Symphony",
      latOffset: -0.0019,
      lngOffset: -0.0022,
      baseTemp: 28
    },
    {
      enName: isBorneo ? "Servay Premier Grocery" : "Summit Family Store",
      msName: isBorneo ? "Servay Premier Grocery" : "Kedai Keluarga Summit",
      latOffset: 0.0035,
      lngOffset: -0.0042,
      baseTemp: 29
    },
    {
      enName: isBorneo ? "1Borneo Central Retail" : "Horizon Superstore",
      msName: isBorneo ? "Sektor Runcit 1Borneo" : "Horizon Superstore",
      latOffset: 0.0112,
      lngOffset: 0.0094,
      baseTemp: 30
    },
    {
      enName: isBorneo ? "Everrise Heritage Grocer" : "Presint Green Boutique Grocer",
      msName: isBorneo ? "Everrise Heritage Grocer" : "Runcit Rapi Presint Green",
      latOffset: -0.0081,
      lngOffset: 0.0076,
      baseTemp: 29
    }
  ];

  return templates.map((item, index) => {
    const sLat = userLat + item.latOffset;
    const sLng = userLng + item.lngOffset;
    
    // Calculates mathematical Haversine distance exactly
    const distKm = calculateHaversineDistance(userLat, userLng, sLat, sLng);
    
    const storeName = lang === 'en' ? item.enName : item.msName;

    const seed = Math.abs(Math.floor(sLat * 1000 + sLng * 1000));
    const humidity = `${78 + (seed % 12)}%`;
    const temp = `${item.baseTemp + (seed % 3) - 1}°C`;
    
    // Programmatic dynamic stock generator matching the dynamic store
    const stocks = [
      { productName: "Milo 3-in-1 Original", qty: 15 + (seed % 35), freshScore: 92 + (seed % 8) },
      { productName: "Original Classic Bread", qty: 2 + (seed % 10), freshScore: 85 + (seed % 15) }
    ];

    if (index % 2 === 0) {
      stocks.push({ productName: "Mi 2 Minit Kari (Maggi)", qty: 30 + (seed % 80), freshScore: 90 + (seed % 10) });
    } else {
      stocks.push({ productName: "Ping Pong Special Crackers", qty: 10 + (seed % 25), freshScore: 94 + (seed % 6) });
    }

    return {
      name: storeName,
      lat: Number(sLat.toFixed(5)),
      lng: Number(sLng.toFixed(5)),
      distance: `${distKm.toFixed(2)} km`,
      humidity,
      temp,
      stocks
    };
  });
}

/**
 * Fetches real supermarkets, hypermarkets, and grocery shops from OpenStreetMap Overpass API
 * matching user's real live latitude and longitude. Automatically falls back to local mathematical generator.
 */
export async function fetchNearestGrocers(
  userLat: number, 
  userLng: number, 
  lang: 'en' | 'ms'
): Promise<GrocerStore[]> {
  // Query 5km radius to ensure finding coordinates
  const radius = 5000;
  // Overpass Interpreter endpoint
  const url = `https://overpass-api.de/api/interpreter?data=[out:json][timeout:15];(node["shop"~"supermarket|grocery|convenience|department_store|mall"](around:${radius},${userLat},${userLng});way["shop"~"supermarket|grocery|convenience|department_store|mall"](around:${radius},${userLat},${userLng}););out center;`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Overpass API error code: ${response.status}`);
    }
    const data = await response.json();

    if (data && data.elements && data.elements.length > 0) {
      const parsed: (GrocerStore & { rawDist: number })[] = data.elements
        .map((el: any) => {
          const lat = el.lat !== undefined ? el.lat : (el.center ? el.center.lat : null);
          const lng = el.lon !== undefined ? el.lon : (el.center ? el.center.lon : null);

          if (lat === null || lng === null) return null;

          const distKm = calculateHaversineDistance(userLat, userLng, lat, lng);
          
          let rawName = el.tags?.name || el.tags?.brand || el.tags?.operator || "";
          if (!rawName) {
            const shopType = el.tags?.shop || "grocer";
            rawName = `${shopType.charAt(0).toUpperCase() + shopType.slice(1)} Shop`;
          }

          const seed = pseudoRandom(rawName + lat + lng);
          const humidity = `${74 + (seed % 15)}%`;
          const temp = `${22 + (seed % 7)}°C`;
          const stocks = generateDynamicStocksForStore(seed);

          return {
            name: rawName,
            lat: Number(lat.toFixed(5)),
            lng: Number(lng.toFixed(5)),
            distance: `${distKm.toFixed(2)} km`,
            rawDist: distKm,
            humidity,
            temp,
            stocks
          };
        })
        .filter((item): item is (GrocerStore & { rawDist: number }) => item !== null);

      // Sort by mathematical distance
      const sorted = parsed.sort((a, b) => a.rawDist - b.rawDist).slice(0, 5);
      
      if (sorted.length > 0) {
        return sorted.map(({ rawDist, ...rest }) => rest);
      }
    }
  } catch (error) {
    console.warn("Overpass API failed or timed out. Falling back to dynamically calculated staples:", error);
  }

  // Fallback to local array with true Haversine distance
  return getNearestGrocers(userLat, userLng, lang);
}

export type CategoryId = "food" | "shop" | "car" | "night" | "fun" | "money" | "health" | "law" | "services" | "travel";

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
  glyphColor: string;
}

export interface Blip {
  id: string;
  name: string;
  category: CategoryId;
  layer: "poi" | "aerodrome_label";
  subclasses: string[];
  classes?: string[];
  dense?: boolean;
  glyph: string;
}

export const CATEGORIES: Category[] = [
  { id: "food", label: "Food and drink", color: "#ff8a3d", glyphColor: "#ffffff" },
  { id: "shop", label: "Shops", color: "#3fa9f5", glyphColor: "#ffffff" },
  { id: "car", label: "Cars", color: "#ffc93d", glyphColor: "#1a1530" },
  { id: "night", label: "Nightlife", color: "#ff4fb8", glyphColor: "#ffffff" },
  { id: "fun", label: "Fun and sights", color: "#a76bff", glyphColor: "#ffffff" },
  { id: "money", label: "Money", color: "#2ed47a", glyphColor: "#ffffff" },
  { id: "health", label: "Health", color: "#ff4d5e", glyphColor: "#ffffff" },
  { id: "law", label: "Police and fire", color: "#2f5bff", glyphColor: "#ffffff" },
  { id: "services", label: "Services", color: "#7f8da6", glyphColor: "#ffffff" },
  { id: "travel", label: "Travel and stay", color: "#f2f2f7", glyphColor: "#141022" },
];

const CUT = "%CUT%";

type Extra = Partial<Pick<Blip, "classes" | "dense" | "layer">>;

const blip = (id: string, name: string, category: CategoryId, subclasses: string[], glyph: string, extra: Extra = {}): Blip => ({
  id,
  name,
  category,
  layer: "poi",
  subclasses,
  glyph,
  ...extra,
});

export const BLIPS: Blip[] = [
  blip("burger", "Fast food", "food", ["fast_food", "food_court"], `<path d="M4 11a8 6 0 0 1 16 0z"/><rect x="3" y="12.5" width="18" height="3" rx="1.5"/><rect x="4" y="17" width="16" height="3.5" rx="1.75"/>`),
  blip("restaurant", "Restaurant", "food", ["restaurant"], `<rect x="5.6" y="3" width="1.4" height="6.5"/><rect x="8.3" y="3" width="1.4" height="6.5"/><rect x="11" y="3" width="1.4" height="6.5"/><path d="M5.6 9h6.8v1.5a3.4 3.4 0 0 1-2.4 3.2V21H8v-7.3a3.4 3.4 0 0 1-2.4-3.2z"/><path d="M15 3c2.6 1 3.6 4 3.6 7.6V13h-1.4v8H15z"/>`, { dense: true }),
  blip("cafe", "Café", "food", ["cafe"], `<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c-1 1 1 2 0 3.5M12 3.5c-1 1 1 2 0 3.5" fill="none" stroke-width="1.8" stroke-linecap="round"/>`, { dense: true }),
  blip("bakery", "Bakery", "food", ["bakery"], `<path d="M3 15a9 6.5 0 0 1 18 0v4H3z"/><path d="M8 10.5l1.5 3.5M12 9.5v4M16 10.5l-1.5 3.5" fill="none" stroke="${CUT}" stroke-width="1.6" stroke-linecap="round"/>`, { dense: true }),
  blip("icecream", "Ice cream", "food", ["ice_cream"], `<path d="M7.5 11h9L12 21.5z"/><circle cx="12" cy="8" r="4.8"/>`, { dense: true }),
  blip("store", "Supermarket", "food", ["supermarket"], `<path d="M4.5 8h15l-1.3 13H5.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke-width="2"/>`),
  blip("liquor", "Liquor store", "food", ["wine", "alcohol", "beverages"], `<path d="M10 2.5h4v4l1.6 2.6V21.5H8.4V9.1L10 6.5z"/><rect x="9.6" y="12" width="4.8" height="4.5" fill="${CUT}"/>`),

  blip("clothes", "Clothing", "shop", ["clothes"], `<path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-.5 1.6-2 2.5-4 2.5S8.5 5.6 8 4z"/>`),
  blip("barber", "Barber", "shop", ["hairdresser"], `<circle cx="7" cy="17.5" r="3" fill="none" stroke-width="2.2"/><circle cx="17" cy="17.5" r="3" fill="none" stroke-width="2.2"/><path d="M9 15.3L17.5 3.5M15 15.3L6.5 3.5" fill="none" stroke-width="2.3" stroke-linecap="round"/>`),
  blip("tattoo", "Tattoo", "shop", ["tattoo"], `<path d="M12 20.5S3 15 3 9a4.5 4.5 0 0 1 9-1.2A4.5 4.5 0 0 1 21 9c0 6-9 11.5-9 11.5z"/><path d="M12 7.5v8" fill="none" stroke="${CUT}" stroke-width="1.8" stroke-linecap="round"/>`),
  blip("jewelry", "Jewelry", "shop", ["jewelry", "watches"], `<path d="M7 4h10l4 5-9 12L3 9z"/><path d="M3 9h18M9.5 4L8 9l4 12M14.5 4L16 9l-4 12" fill="none" stroke="${CUT}" stroke-width="1.2"/>`),
  blip("electronics", "Electronics", "shop", ["electronics", "mobile_phone", "computer", "video_games"], `<rect x="7" y="2.5" width="10" height="19" rx="2"/><rect x="8.6" y="5" width="6.8" height="12" rx=".5" fill="${CUT}"/><circle cx="12" cy="19.3" r=".9" fill="${CUT}"/>`),
  blip("guns", "Gun shop", "shop", ["weapons"], `<circle cx="12" cy="12" r="7.5" fill="none" stroke-width="2"/><circle cx="12" cy="12" r="2.6"/><path d="M12 1.5v5.5M12 17v5.5M1.5 12H7M17 12h5.5" fill="none" stroke-width="2"/>`),

  blip("gas", "Gas station", "car", ["fuel"], `<rect x="4" y="4" width="10" height="15" rx="1.5"/><rect x="6" y="6" width="6" height="4" rx=".6" fill="${CUT}"/><rect x="2.5" y="19" width="13" height="2.2" rx=".6"/><path d="M14 8h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8.5l-2-2" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`),
  blip("charging", "EV charging", "car", ["charging_station"], `<path d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6z"/>`, { dense: true }),
  blip("mods", "Car repair", "car", ["car_repair", "car_parts"], `<rect x="6.5" y="8.5" width="9.5" height="13" rx="2"/><rect x="8.5" y="5.5" width="5.5" height="3"/><rect x="9.7" y="3" width="3" height="2.5"/><circle cx="17.5" cy="3.5" r="1"/><circle cx="20" cy="5.5" r="1"/><circle cx="17.8" cy="6.8" r="1"/><circle cx="20.6" cy="2.4" r=".8"/>`),
  blip("car", "Car dealer", "car", ["car", "motorcycle"], `<path d="M5.5 11l2.2-4.5h8.6l2.2 4.5z"/><path d="M8 10.6l1.3-2.6h5.4l1.3 2.6z" fill="${CUT}"/><rect x="2.5" y="10.5" width="19" height="6.5" rx="1.8"/><circle cx="7.5" cy="17.4" r="2.4"/><circle cx="16.5" cy="17.4" r="2.4"/><circle cx="7.5" cy="17.4" r="1" fill="${CUT}"/><circle cx="16.5" cy="17.4" r="1" fill="${CUT}"/>`),

  blip("bar", "Bar", "night", ["bar", "pub", "biergarten"], `<path d="M3.5 4h17L13 12.3V18h3.5v2.2h-9V18H11v-5.7z"/><circle cx="15.6" cy="6.6" r="1.2" fill="${CUT}"/>`),
  blip("club", "Nightclub", "night", ["nightclub"], `<circle cx="7.5" cy="18" r="3.2"/><circle cx="17.5" cy="16" r="3.2"/><rect x="8.7" y="5" width="2" height="13"/><rect x="18.7" y="3" width="2" height="13"/><path d="M8.7 5l12-2v3.2l-12 2z"/>`),

  blip("cinema", "Cinema", "fun", ["cinema"], `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="7" r="2" fill="${CUT}"/><circle cx="16.8" cy="10.5" r="2" fill="${CUT}"/><circle cx="15" cy="16" r="2" fill="${CUT}"/><circle cx="9" cy="16" r="2" fill="${CUT}"/><circle cx="7.2" cy="10.5" r="2" fill="${CUT}"/>`),
  blip("theatre", "Theatre", "fun", ["theatre"], `<path d="M5 4h14v7a7 7 0 0 1-14 0z"/><circle cx="9" cy="9" r="1.4" fill="${CUT}"/><circle cx="15" cy="9" r="1.4" fill="${CUT}"/><path d="M8.5 13.2a4 3 0 0 0 7 0" fill="none" stroke="${CUT}" stroke-width="1.6" stroke-linecap="round"/>`),
  blip("museum", "Museum", "fun", ["museum", "gallery"], `<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="5.5" y="6.5" width="13" height="11" fill="${CUT}"/><path d="M6.5 16.5l4-5 3 3.5 2-2 2.5 3.5z"/>`),
  blip("sight", "Sight", "fun", ["attraction", "viewpoint"], `<rect x="2.5" y="7" width="19" height="13" rx="2.5"/><path d="M8 7.5l1.5-3h5l1.5 3z"/><circle cx="12" cy="13.5" r="4" fill="${CUT}"/><circle cx="12" cy="13.5" r="2"/>`, { classes: ["attraction"] }),
  blip("castle", "Castle", "fun", ["castle", "ruins"], `<path d="M3 21V7h3v3h2.5V7h3v3h1V7h3v3H18V7h3v14h-6.5v-4.5a2.5 2.5 0 0 0-5 0V21z"/>`, { classes: ["castle"] }),
  blip("stadium", "Stadium", "fun", ["stadium", "soccer"], `<ellipse cx="12" cy="12" rx="9.5" ry="7" fill="none" stroke-width="2.4"/><ellipse cx="12" cy="12" rx="5" ry="3.2"/>`, { classes: ["stadium"] }),
  blip("gym", "Gym", "fun", ["sports_centre", "fitness_centre"], `<rect x="1.5" y="9" width="3" height="6" rx=".6"/><rect x="5" y="6.5" width="3.2" height="11" rx=".8"/><rect x="8" y="10.8" width="8" height="2.4"/><rect x="15.8" y="6.5" width="3.2" height="11" rx=".8"/><rect x="19.5" y="9" width="3" height="6" rx=".6"/>`),
  blip("pool", "Pool", "fun", ["swimming_pool", "water_park"], `<path d="M2.5 8c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0 3 1.5 4 0M2.5 12.5c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0 3 1.5 4 0M2.5 17c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0 3 1.5 4 0" fill="none" stroke-width="2.1" stroke-linecap="round"/>`),
  blip("zoo", "Zoo", "fun", ["zoo", "aquarium"], `<ellipse cx="12" cy="15.8" rx="4.6" ry="4.2"/><circle cx="6.3" cy="10.2" r="2"/><circle cx="9.8" cy="6.5" r="2"/><circle cx="14.2" cy="6.5" r="2"/><circle cx="17.7" cy="10.2" r="2"/>`),
  blip("marina", "Marina", "fun", ["marina"], `<circle cx="12" cy="5" r="2.2" fill="none" stroke-width="2"/><path d="M12 7.2V21M8 10.5h8M4.5 14a7.5 7 0 0 0 15 0" fill="none" stroke-width="2.2" stroke-linecap="round"/>`),

  blip("bank", "Bank", "money", ["bank"], `<path d="M12 2.5L2.5 8h19z"/><rect x="4.5" y="9.5" width="2.6" height="8"/><rect x="10.7" y="9.5" width="2.6" height="8"/><rect x="16.9" y="9.5" width="2.6" height="8"/><rect x="2.5" y="18.5" width="19" height="2.5"/>`),
  blip("atm", "ATM", "money", ["atm"], `<rect x="3" y="6" width="18" height="12" rx="2"/><rect x="3" y="8.8" width="18" height="2.6" fill="${CUT}"/><rect x="5.5" y="14" width="5" height="1.8" fill="${CUT}"/>`, { dense: true }),

  blip("hospital", "Hospital", "health", ["hospital", "clinic"], `<rect x="9" y="3.5" width="6" height="17" rx="1"/><rect x="3.5" y="9" width="17" height="6" rx="1"/>`),
  blip("pharmacy", "Pharmacy", "health", ["pharmacy"], `<g transform="rotate(-45 12 12)"><rect x="3" y="8.5" width="18" height="7" rx="3.5"/><rect x="12" y="10" width="7.5" height="4" rx="2" fill="${CUT}"/></g>`),
  blip("doctor", "Doctor", "health", ["doctors", "dentist"], `<path d="M6 3v6a5 5 0 0 0 10 0V3M11 14v2a4 4 0 0 0 8 0v-2" fill="none" stroke-width="2.2" stroke-linecap="round"/><circle cx="19" cy="12" r="2.4"/>`, { dense: true }),

  blip("police", "Police", "law", ["police"], `<path d="M12 2.5l2.7 6.1 6.6.5-5 4.4 1.6 6.5L12 16.5 6.1 20l1.6-6.5-5-4.4 6.6-.5z"/>`),
  blip("fire", "Fire station", "law", ["fire_station"], `<path d="M12 2.5c1 3.5 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4 2.5-5.5.2 2 1 3 2 3.5C10.5 8.5 11 5 12 2.5z"/>`),

  blip("post", "Post office", "services", ["post_office"], `<rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/><path d="M3.5 7l8.5 6.5L20.5 7" fill="none" stroke="${CUT}" stroke-width="1.8" stroke-linejoin="round"/>`),
  blip("cityhall", "City hall", "services", ["townhall"], `<rect x="9" y="3" width="6" height="8.5"/><rect x="3" y="11" width="18" height="10"/><rect x="10.5" y="15" width="3" height="6" fill="${CUT}"/><circle cx="12" cy="7" r="1.5" fill="${CUT}"/>`),

  blip("train", "Train station", "travel", ["station"], `<rect x="5" y="2.5" width="14" height="14.5" rx="3"/><rect x="7" y="5" width="10" height="5" rx="1" fill="${CUT}"/><circle cx="8.6" cy="13.5" r="1.3" fill="${CUT}"/><circle cx="15.4" cy="13.5" r="1.3" fill="${CUT}"/><path d="M8.5 17l-2.5 4.2M15.5 17l2.5 4.2" fill="none" stroke-width="2" stroke-linecap="round"/>`, { classes: ["railway"] }),
  blip("subway", "Subway", "travel", ["subway"], `<path d="M6.5 3.5v9a5.5 5.5 0 0 0 11 0v-9" fill="none" stroke-width="3.4"/>`, { classes: ["railway"] }),
  blip("ferry", "Ferry", "travel", ["ferry_terminal"], `<path d="M2.5 14h19l-2.6 6H5.1z"/><rect x="6.5" y="8" width="10" height="5" rx="1"/><rect x="10" y="4" width="3" height="4"/>`),
  blip("bikes", "Bike rental", "travel", ["bicycle_rental"], `<circle cx="6" cy="16" r="3.6" fill="none" stroke-width="2"/><circle cx="18" cy="16" r="3.6" fill="none" stroke-width="2"/><path d="M6 16l4-7h5l3 7M10 9l2.5 7H6M13.5 6.5H16" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`, { dense: true }),
  blip("hotel", "Hotel", "travel", ["hotel", "hostel", "guest_house"], `<rect x="2.5" y="11" width="19" height="5.5"/><rect x="2.5" y="5" width="2.8" height="15"/><rect x="18.7" y="16" width="2.8" height="4"/><rect x="6.5" y="7.6" width="5.5" height="3" rx="1.2"/>`, { dense: true }),
  blip("airport", "Airport", "travel", [], `<path d="M12 2c1 0 1.6 1 1.6 2.2V9l7.4 4.4v2.2l-7.4-2.3v4.5l2.2 1.7v1.8L12 20.3l-3.8 1v-1.8l2.2-1.7v-4.5L3 15.6v-2.2L10.4 9V4.2C10.4 3 11 2 12 2z"/>`, { layer: "aerodrome_label" }),
];

export const DEFAULT_BLIPS = BLIPS.filter((b) => !b.dense).map((b) => b.id);

export const WAYPOINT_GLYPH = `<path d="M12 2.2a7 7 0 0 0-7 7c0 5.2 7 12.6 7 12.6s7-7.4 7-12.6a7 7 0 0 0-7-7z"/><circle cx="12" cy="9.2" r="2.7" fill="${CUT}"/>`;
export const WAYPOINT_COLOR = "#ff3fa4";

export function categoryOf(b: Blip): Category {
  const found = CATEGORIES.find((c) => c.id === b.category);
  if (!found) throw new Error(`unknown category ${b.category}`);
  return found;
}

export function blipSvg(glyph: string, color: string, glyphColor: string): string {
  const inner = glyph.replaceAll(CUT, color);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.2" fill="${color}" stroke="#05040a" stroke-width="2.4"/><circle cx="16" cy="16" r="12.6" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1"/><g transform="translate(6.4 6.4) scale(.8)" fill="${glyphColor}" stroke="${glyphColor}" stroke-width="0">${inner}</g></svg>`;
}

export function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function rasterize(svg: string, size: number): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image(size, size);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("no 2d context"));
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      resolve(ctx.getImageData(0, 0, size, size));
    };
    img.onerror = () => reject(new Error("blip image failed to load"));
    img.src = svgUrl(svg);
  });
}

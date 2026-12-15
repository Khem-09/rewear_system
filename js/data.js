/* ReWear Pre-Seeded WMSU Prototype Data & Offline-Safe Garment Illustrations */

const REWEAR_CONFIG = {
  platformFeeRate: 0.10, // 10% platform service fee on completed campus handoffs
  freeCancelHours: 4,
  maxNoShowStrikes: 2,
  wmsuHandoffPoints: [
    "WMSU Main Gate (Normal Rd.)",
    "University Library Lobby",
    "CCS Building Ground Lobby",
    "WMSU Student Council Booth",
    "Campus Covered Court Entrance"
  ],
  campusDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  campusDayLabels: {
    Mon: "Monday",
    Tue: "Tuesday",
    Wed: "Wednesday",
    Thu: "Thursday",
    Fri: "Friday",
    Sat: "Saturday"
  },
  campusSchedulePresets: [
    "Morning Break (9:00 AM – 11:30 AM)",
    "Lunch Break (12:00 PM – 1:30 PM)",
    "Afternoon Vacant (2:00 PM – 4:00 PM)",
    "After Class (4:00 PM – 6:00 PM)"
  ],
  wmsuColleges: [
    "College of Computing Studies (CCS)",
    "College of Liberal Arts (CLA)",
    "College of Engineering (COE)",
    "College of Teacher Education (CTE)",
    "College of Nursing (CN)",
    "College of Science & Mathematics (CSM)",
    "College of Home Economics (CHE)"
  ]
};

/**
 * Generates an editorial pastel garment illustration as an SVG data URL
 * matching ReWear's Figma aesthetic so the prototype NEVER has broken images even offline.
 */
function makeGarmentSvg(type, bgHex, garmentHex, accentHex, labelText) {
  const shapes = {
    blouse: `
      <path d="M135 88 L170 72 Q200 92 230 72 L265 88 L292 145 L256 162 L244 134 L248 255 Q200 264 152 255 L156 134 L144 162 L108 145 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M174 75 Q200 108 226 75" fill="none" stroke="#56475C" stroke-width="2.5"/>
      <line x1="200" y1="98" x2="200" y2="245" stroke="${accentHex}" stroke-width="2" stroke-dasharray="4 7"/>
      <circle cx="200" cy="122" r="3" fill="#56475C"/><circle cx="200" cy="154" r="3" fill="#56475C"/><circle cx="200" cy="186" r="3" fill="#56475C"/>
    `,
    tote: `
      <path d="M160 120 C160 66, 240 66, 240 120" fill="none" stroke="#56475C" stroke-width="6" stroke-linecap="round"/>
      <rect x="128" y="118" width="144" height="142" rx="14" fill="${garmentHex}" stroke="#56475C" stroke-width="3"/>
      <rect x="162" y="156" width="76" height="58" rx="8" fill="${accentHex}" stroke="#56475C" stroke-width="2"/>
      <text x="200" y="191" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#56475C">WMSU</text>
    `,
    dress: `
      <path d="M168 68 L184 95 L216 95 L232 68 L244 102 L228 146 L268 264 Q200 278 132 264 L172 146 L156 102 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <line x1="172" y1="146" x2="228" y2="146" stroke="${accentHex}" stroke-width="6" stroke-linecap="round"/>
      <path d="M185 156 L168 258 M215 156 L232 258" stroke="#56475C" stroke-width="1.5" opacity="0.35"/>
    `,
    cardigan: `
      <path d="M132 82 L176 68 L200 126 L224 68 L268 82 L292 225 L260 232 L248 140 L248 258 L204 258 L204 128 L196 128 L196 258 L152 258 L152 140 L140 232 L108 225 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <rect x="160" y="198" width="28" height="32" rx="5" fill="${accentHex}" stroke="#56475C" stroke-width="2"/>
      <rect x="212" y="198" width="28" height="32" rx="5" fill="${accentHex}" stroke="#56475C" stroke-width="2"/>
    `,
    shirt: `
      <path d="M138 86 L176 68 L200 84 L224 68 L262 86 L288 148 L254 162 L244 134 L244 256 L156 256 L156 134 L146 162 L112 148 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M176 68 L192 104 L200 84 L208 104 L224 68" fill="${accentHex}" stroke="#56475C" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="200" y1="88" x2="200" y2="256" stroke="#56475C" stroke-width="2"/>
      <rect x="212" y="130" width="22" height="24" rx="4" fill="${accentHex}" stroke="#56475C" stroke-width="2"/>
    `,
    skirt: `
      <rect x="150" y="78" width="100" height="24" rx="5" fill="${accentHex}" stroke="#56475C" stroke-width="3"/>
      <path d="M150 102 L250 102 L282 254 Q200 266 118 254 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M172 102 L152 256 M192 102 L182 258 M208 102 L218 258 M228 102 L248 256" stroke="#56475C" stroke-width="2" opacity="0.45"/>
    `,
    jacket: `
      <path d="M130 82 L174 66 L200 88 L226 66 L270 82 L296 220 L262 228 L248 136 L250 256 L150 256 L152 136 L138 228 L104 220 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M174 66 L186 112 L200 88 L214 112 L226 66" fill="${accentHex}" stroke="#56475C" stroke-width="2.5"/>
      <line x1="200" y1="88" x2="200" y2="256" stroke="#56475C" stroke-width="3"/>
      <rect x="160" y="134" width="26" height="24" rx="4" fill="${accentHex}" stroke="#56475C" stroke-width="2"/>
      <rect x="214" y="134" width="26" height="24" rx="4" fill="${accentHex}" stroke="#56475C" stroke-width="2"/>
    `,
    pants: `
      <rect x="148" y="68" width="104" height="24" rx="5" fill="${accentHex}" stroke="#56475C" stroke-width="3"/>
      <path d="M148 92 L252 92 L264 264 L216 264 L200 154 L184 264 L136 264 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <line x1="200" y1="92" x2="200" y2="145" stroke="#56475C" stroke-width="2"/>
    `,
    hoodie: `
      <path d="M168 72 Q200 42 232 72 Q220 100 200 100 Q180 100 168 72 Z" fill="${accentHex}" stroke="#56475C" stroke-width="3"/>
      <path d="M132 88 L168 74 L200 96 L232 74 L268 88 L294 222 L260 230 L248 142 L248 256 L152 256 L152 142 L140 230 L106 222 Z" fill="${garmentHex}" stroke="#56475C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M168 186 L232 186 L240 230 L160 230 Z" fill="${accentHex}" stroke="#56475C" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="190" y1="96" x2="190" y2="132" stroke="#56475C" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="210" y1="96" x2="210" y2="132" stroke="#56475C" stroke-width="2.5" stroke-linecap="round"/>
    `
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="${bgHex}"/>
    <circle cx="330" cy="60" r="56" fill="#FFFFFF" opacity="0.22"/>
    <circle cx="66" cy="246" r="44" fill="#FFFFFF" opacity="0.18"/>
    ${shapes[type] || shapes.blouse}
    <text x="380" y="284" text-anchor="end" font-family="sans-serif" font-size="11" font-weight="600" fill="#56475C" opacity="0.55">${labelText || ''}</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

/**
 * Generates a crisp deterministic QR-style SVG graphic for Handoff Slips and Donation Slips
 */
function makeQrSvg(codeText) {
  let seed = 0;
  for (let i = 0; i < codeText.length; i++) seed = (seed * 31 + codeText.charCodeAt(i)) % 9973;
  let cells = "";
  const n = 11;
  const s = 10;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= n - 3) || (r >= n - 3 && c < 3);
      const val = ((seed + r * 17 + c * 31 + r * c * 7) % 5) < 2;
      if (isCorner || val) {
        cells += `<rect x="${10 + c * s}" y="${10 + r * s}" width="${s - 1}" height="${s - 1}" rx="1.5" fill="#372D3B"/>`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130" viewBox="0 0 130 130">
    <rect width="130" height="130" rx="10" fill="#FFFFFF"/>
    ${cells}
  </svg>`;
}

function getInitialSeedState() {
  return {
    currentRole: "student", // student | council | admin | guest
    activeUserId: "u-zhia",
    users: {
      "u-zhia": {
        id: "u-zhia",
        name: "Zhia S. Mcbee",
        initials: "Z",
        email: "zhia.mcbee@wmsu.edu.ph",
        studentId: "2024-01842",
        college: "College of Computing Studies (CCS)",
        verified: true,
        rating: 4.9,
        ratingCount: 6,
        handoffRate: 100,
        strikes: 0,
        wishlist: ["itm-1", "itm-3"],
        campusSchedule: {
          Mon: ["Lunch Break (12:00 PM – 1:30 PM)", "Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Tue: ["Morning Break (9:00 AM – 11:30 AM)", "After Class (4:00 PM – 6:00 PM)"],
          Wed: ["Lunch Break (12:00 PM – 1:30 PM)"],
          Thu: ["Morning Break (9:00 AM – 11:30 AM)", "Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Fri: ["Afternoon Vacant (2:00 PM – 4:00 PM)", "After Class (4:00 PM – 6:00 PM)"],
          Sat: []
        }
      },
      "u-mia": {
        id: "u-mia",
        name: "Mia R. Santos",
        initials: "M",
        email: "mia.santos@wmsu.edu.ph",
        studentId: "2023-04119",
        college: "College of Liberal Arts (CLA)",
        verified: true,
        rating: 4.9,
        ratingCount: 11,
        handoffRate: 100,
        strikes: 0,
        wishlist: [],
        campusSchedule: {
          Mon: ["Morning Break (9:00 AM – 11:30 AM)", "Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Tue: ["Lunch Break (12:00 PM – 1:30 PM)"],
          Wed: ["Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Thu: ["Morning Break (9:00 AM – 11:30 AM)"],
          Fri: ["Lunch Break (12:00 PM – 1:30 PM)"],
          Sat: ["Morning Break (9:00 AM – 11:30 AM)"]
        }
      },
      "u-carlo": {
        id: "u-carlo",
        name: "Carlo D. Reyes",
        initials: "C",
        email: "carlo.reyes@wmsu.edu.ph",
        studentId: "2023-02954",
        college: "College of Engineering (COE)",
        verified: true,
        rating: 4.8,
        ratingCount: 8,
        handoffRate: 96,
        strikes: 0,
        wishlist: [],
        campusSchedule: {
          Mon: ["After Class (4:00 PM – 6:00 PM)"],
          Tue: ["After Class (4:00 PM – 6:00 PM)"],
          Wed: ["Morning Break (9:00 AM – 11:30 AM)"],
          Thu: ["Lunch Break (12:00 PM – 1:30 PM)"],
          Fri: ["Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Sat: []
        }
      },
      "u-hannah": {
        id: "u-hannah",
        name: "Hannah L. Cruz",
        initials: "H",
        email: "hannah.cruz@wmsu.edu.ph",
        studentId: "2024-05210",
        college: "College of Nursing (CN)",
        verified: true,
        rating: 5.0,
        ratingCount: 5,
        handoffRate: 100,
        strikes: 0,
        wishlist: [],
        campusSchedule: {
          Mon: ["Lunch Break (12:00 PM – 1:30 PM)"],
          Tue: ["Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Wed: ["After Class (4:00 PM – 6:00 PM)"],
          Thu: ["After Class (4:00 PM – 6:00 PM)"],
          Fri: ["After Class (4:00 PM – 6:00 PM)"],
          Sat: []
        }
      },
      "u-mika": {
        id: "u-mika",
        name: "Mika Dela Cruz",
        initials: "M",
        email: "mika.delacruz@wmsu.edu.ph",
        studentId: "2023-03481",
        college: "College of Liberal Arts (CLA)",
        verified: true,
        rating: 4.9,
        ratingCount: 14,
        handoffRate: 98,
        strikes: 0,
        wishlist: [],
        campusSchedule: {
          Mon: ["Afternoon Vacant (2:00 PM – 4:00 PM)", "After Class (4:00 PM – 6:00 PM)"],
          Tue: ["Morning Break (9:00 AM – 11:30 AM)"],
          Wed: ["Lunch Break (12:00 PM – 1:30 PM)"],
          Thu: ["Afternoon Vacant (2:00 PM – 4:00 PM)"],
          Fri: ["After Class (4:00 PM – 6:00 PM)"],
          Sat: []
        }
      }
    },

    listings: [
      {
        id: "itm-1",
        title: "Relaxed Linen Blouse",
        category: "Tops & shirts",
        size: "M",
        color: "Natural Beige",
        condition: "Very good",
        price: 280,
        description: "Breathable, easy-to-style linen blouse in a soft neutral shade. Worn twice for campus org presentations. Ready for a new wardrobe.",
        flaws: "None — freshly steamed and all buttons intact.",
        measurements: { Chest: "38 in (96 cm)", Length: "23 in (58 cm)", Shoulder: "15.5 in" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["University Library Lobby", "WMSU Main Gate (Normal Rd.)"],
        sellerId: "u-mia",
        status: "Available",
        createdAt: "2026-12-10",
        images: [
          makeGarmentSvg("blouse", "#C8A8A8", "#FAF4EC", "#B49191", "FRONT VIEW"),
          makeGarmentSvg("blouse", "#CFD9C6", "#FAF4EC", "#9CAF8E", "FABRIC DETAIL"),
          makeGarmentSvg("blouse", "#FCDAB7", "#FAF4EC", "#D8A677", "COLLAR VIEW")
        ]
      },
      {
        id: "itm-2",
        title: "Everyday Canvas Tote",
        category: "Accessories",
        size: "Free Size",
        color: "Warm Cream",
        condition: "Like new",
        price: 220,
        description: "Sturdy thick canvas tote that fits a 14-inch laptop, umbrella, and notebooks. Ideal for daily WMSU classes.",
        flaws: "Zero flaws; used once.",
        measurements: { Width: "15 in (38 cm)", Height: "16 in (41 cm)", "Strap Drop": "10.5 in" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["CCS Building Ground Lobby", "WMSU Main Gate (Normal Rd.)"],
        sellerId: "u-hannah",
        status: "Available",
        createdAt: "2026-12-09",
        images: [
          makeGarmentSvg("tote", "#FCDAB7", "#FFFDF8", "#E6D2BC", "FRONT VIEW"),
          makeGarmentSvg("tote", "#D1DCE5", "#FFFDF8", "#B6C6D4", "POCKET DETAIL")
        ]
      },
      {
        id: "itm-3",
        title: "Sage Pleated Midi Dress",
        category: "Dresses",
        size: "S",
        color: "Soft Sage",
        condition: "Very good",
        price: 420,
        description: "Lightweight midi dress with gentle waist tie—perfect for church, department days, or semi-formal college events.",
        flaws: "Minor loose thread inside hem (invisible when worn).",
        measurements: { Bust: "34 in (86 cm)", Waist: "27 in (69 cm)", Length: "42 in (107 cm)" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["University Library Lobby", "WMSU Student Council Booth"],
        sellerId: "u-mia",
        status: "Available",
        createdAt: "2026-12-11",
        images: [
          makeGarmentSvg("dress", "#CFD9C6", "#F7FAF4", "#A4B898", "FULL LENGTH"),
          makeGarmentSvg("dress", "#C8A8A8", "#F7FAF4", "#B79696", "WAIST DETAIL")
        ]
      },
      {
        id: "itm-4",
        title: "Soft Knit Cardigan",
        category: "Outerwear",
        size: "L",
        color: "Powder Blue",
        condition: "Good",
        price: 350,
        description: "Cozy lightweight knit cardigan great for cold air-conditioned computer labs at CCS.",
        flaws: "Slight normal lint pilling near cuffs.",
        measurements: { Chest: "42 in (107 cm)", Length: "25 in (63 cm)", Sleeve: "23 in" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["CCS Building Ground Lobby", "University Library Lobby"],
        sellerId: "u-carlo",
        status: "Available",
        createdAt: "2026-12-08",
        images: [
          makeGarmentSvg("cardigan", "#D1DCE5", "#F5F8FB", "#AEC1D1", "FRONT VIEW"),
          makeGarmentSvg("cardigan", "#FCDAB7", "#F5F8FB", "#DEC1A4", "KNIT DETAIL")
        ]
      },
      {
        id: "itm-5",
        title: "Classic Oxford Button-Down",
        category: "Tops & shirts",
        size: "M",
        color: "Crisp Ivory",
        condition: "Like new",
        price: 260,
        description: "Clean structured Oxford shirt suitable for defense presentations, org interviews, or smart-casual campus days.",
        flaws: "None — crisp collar and cuffs.",
        measurements: { Chest: "39 in (99 cm)", Length: "27 in (69 cm)", Shoulder: "17 in" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["WMSU Main Gate (Normal Rd.)", "CCS Building Ground Lobby"],
        sellerId: "u-mia",
        status: "Available",
        createdAt: "2026-12-07",
        images: [
          makeGarmentSvg("shirt", "#FCDAB7", "#FFFFFF", "#EAE2D7", "FRONT VIEW")
        ]
      },
      {
        id: "itm-6",
        title: "High-Waist Pleated Skirt",
        category: "Pants & skirts",
        size: "M",
        color: "Dusty Plum",
        condition: "Very good",
        price: 320,
        description: "Structured A-line pleated skirt with concealed side zipper and inner lining. Pairs cleanly with white tees or blouses.",
        flaws: "None — zipper glides smoothly.",
        measurements: { Waist: "28 in (71 cm)", Hips: "38 in (96 cm)", Length: "21 in (53 cm)" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["University Library Lobby", "WMSU Student Council Booth"],
        sellerId: "u-hannah",
        status: "Available",
        createdAt: "2026-12-06",
        images: [
          makeGarmentSvg("skirt", "#C8A8A8", "#EFE6EE", "#B59CB0", "FRONT VIEW")
        ]
      },
      {
        id: "itm-7",
        title: "Cropped Denim Jacket",
        category: "Outerwear",
        size: "M",
        color: "Washed Slate",
        condition: "Very good",
        price: 450,
        description: "Classic medium-wash denim jacket with chest pockets. Great layering piece for rainy Zamboanga afternoons.",
        flaws: "Natural vintage fade along seams.",
        measurements: { Chest: "40 in (102 cm)", Length: "22 in (56 cm)", Shoulder: "16.5 in" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["WMSU Main Gate (Normal Rd.)", "Campus Covered Court Entrance"],
        sellerId: "u-carlo",
        status: "Available",
        createdAt: "2026-12-05",
        images: [
          makeGarmentSvg("jacket", "#D1DCE5", "#8FA4B8", "#B7C6D4", "FRONT VIEW")
        ]
      },
      {
        id: "itm-8",
        title: "Relaxed Khaki Trousers",
        category: "Pants & skirts",
        size: "L",
        color: "Sand Khaki",
        condition: "Good",
        price: 300,
        description: "Straight-cut cotton twill trousers with deep pockets. Comfortable all-day fit for lectures and lab work.",
        flaws: "Tiny light scuff near bottom right cuff.",
        measurements: { Waist: "32 in (81 cm)", Hips: "40 in (102 cm)", Length: "39 in (99 cm)" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["CCS Building Ground Lobby", "WMSU Main Gate (Normal Rd.)"],
        sellerId: "u-carlo",
        status: "Sold",
        createdAt: "2026-12-02",
        images: [
          makeGarmentSvg("pants", "#CFD9C6", "#E7D9C1", "#D4C1A1", "FRONT VIEW")
        ]
      },
      {
        id: "itm-9",
        title: "Campus Oversized Hoodie",
        category: "Outerwear",
        size: "XL",
        color: "Oatmeal Cream",
        condition: "Like new",
        price: 390,
        description: "Soft fleece-lined pullover hoodie with front kangaroo pocket. Only worn indoors twice.",
        flaws: "No flaws, drawstring intact.",
        measurements: { Chest: "46 in (117 cm)", Length: "27.5 in (70 cm)", Sleeve: "24 in" },
        hygiene: ["Freshly washed & sanitized", "No stains or tears", "Smoke-free & pet-free storage", "Flaws honestly disclosed"],
        pickupPoints: ["University Library Lobby", "CCS Building Ground Lobby"],
        sellerId: "u-hannah",
        status: "Available",
        createdAt: "2026-12-10",
        images: [
          makeGarmentSvg("hoodie", "#FCDAB7", "#F6EFE6", "#E2D5C5", "FRONT VIEW")
        ]
      },
      {
        id: "itm-10",
        title: "Relaxed linen blouse",
        category: "Tops & shirts",
        size: "M",
        color: "Sage green",
        condition: "Very good",
        price: 280,
        description: "Lightweight linen with a relaxed fit and button front. Easy to pair with denim or tailored trousers for WMSU classes.",
        flaws: "None — clean and intact.",
        measurements: { "Chest/Bust": "38 in", Length: "23 in", "Shoulder/Waist": "16 in" },
        hygiene: ["Freshly washed & sanitized", "No heavy stains, odors, or tears", "Smoke-free & clean storage", "All flaws honestly disclosed below"],
        pickupPoints: ["WMSU Main Gate (Normal Rd.)", "University Library Lobby"],
        sellerId: "u-zhia",
        status: "Available",
        createdAt: "2026-12-11",
        images: [
          makeGarmentSvg("blouse", "#EDE7DC", "#9BA98B", "#7E8E6F", "FRONT VIEW")
        ]
      },
      {
        id: "itm-11",
        title: "Straight-leg denim jeans",
        category: "Pants & skirts",
        size: "28",
        color: "Classic Indigo",
        condition: "Good",
        price: 420,
        description: "Mid-rise straight-leg cotton denim with structured seams and deep front pockets. Comfortable everyday campus staple.",
        flaws: "Soft natural fade along knees.",
        measurements: { Waist: "28 in", Hips: "37 in", Length: "39 in" },
        hygiene: ["Freshly washed & sanitized", "No heavy stains, odors, or tears", "Smoke-free & clean storage", "All flaws honestly disclosed below"],
        pickupPoints: ["CCS Building Ground Lobby"],
        sellerId: "u-zhia",
        status: "Reserved",
        createdAt: "2026-12-09",
        images: [
          makeGarmentSvg("pants", "#EDE7DC", "#5C7899", "#465F7D", "FRONT VIEW")
        ]
      },
      {
        id: "itm-12",
        title: "Striped cotton shirt",
        category: "Tops & shirts",
        size: "L",
        color: "Oatmeal & Taupe",
        condition: "Like new",
        price: 350,
        description: "Soft heavyweight brushed cotton pullover shirt with timeless horizontal stripes. Barely worn.",
        flaws: "None — like new condition.",
        measurements: { "Chest/Bust": "42 in", Length: "26 in", "Shoulder/Waist": "18 in" },
        hygiene: ["Freshly washed & sanitized", "No heavy stains, odors, or tears", "Smoke-free & clean storage", "All flaws honestly disclosed below"],
        pickupPoints: ["University Library Lobby"],
        sellerId: "u-zhia",
        status: "Sold",
        createdAt: "2026-12-04",
        images: [
          makeGarmentSvg("shirt", "#EDE7DC", "#E4D9C8", "#B5A592", "FRONT VIEW")
        ]
      },
      {
        id: "itm-13",
        title: "Sand knit cardigan",
        category: "Outerwear",
        size: "S",
        color: "Warm Sand",
        condition: "Very good",
        price: 0,
        description: "Cozy ribbed knit cardigan donated to the WMSU Student Council Campus Care Wardrobe Drive.",
        flaws: "None — freshly laundered and folded.",
        measurements: { "Chest/Bust": "36 in", Length: "21 in", "Shoulder/Waist": "15 in" },
        hygiene: ["Freshly washed & sanitized", "No heavy stains, odors, or tears", "Smoke-free & clean storage", "All flaws honestly disclosed below"],
        pickupPoints: ["WMSU Student Council Booth"],
        sellerId: "u-zhia",
        status: "Donated",
        donationRefId: "USC-DON-4855",
        createdAt: "2026-12-03",
        images: [
          makeGarmentSvg("cardigan", "#EDE7DC", "#D5BFA2", "#B89E7E", "DONATED")
        ]
      }
    ],

    archivedListings: [],

    offers: [
      {
        id: "off-1",
        listingId: "itm-10",
        buyerId: "u-mika",
        sellerId: "u-zhia",
        amount: 240,
        originalPrice: 280,
        proposedHandoff: "WMSU Main Gate (Normal Rd.)",
        proposedDate: "2026-12-13",
        proposedTime: "4:30 PM",
        status: "Pending", // Pending | Countered | Accepted | Declined
        counterAmount: null,
        createdAt: "10:15 AM"
      },
      {
        id: "off-2",
        listingId: "itm-10",
        buyerId: "u-hannah",
        sellerId: "u-zhia",
        amount: 250,
        originalPrice: 280,
        proposedHandoff: "University Library Lobby",
        proposedDate: "2026-12-13",
        proposedTime: "1:30 PM",
        status: "Pending",
        counterAmount: null,
        createdAt: "11:02 AM"
      }
    ],

    proposals: [
      {
        id: "prop-101",
        listingId: "itm-10",
        buyerId: "u-mika",
        sellerId: "u-zhia",
        type: "spot", // price | spot | time
        proposedSpot: "Campus Covered Court Entrance",
        counterValue: null,
        status: "Pending", // Pending | Countered | Approved | Declined
        createdAt: "10:17 AM"
      },
      {
        id: "prop-102",
        listingId: "itm-10",
        buyerId: "u-hannah",
        sellerId: "u-zhia",
        type: "time",
        proposedDate: "Wed, Dec 16",
        proposedTime: "1:30 PM – 2:30 PM",
        counterValue: null,
        status: "Pending",
        createdAt: "11:04 AM"
      }
    ],

    approvedTerms: {},

    reservations: [
      {
        id: "res-102",
        listingId: "itm-11",
        buyerId: "u-mika",
        sellerId: "u-zhia",
        handoffPoint: "CCS Building Ground Lobby",
        handoffDate: "Today",
        handoffTime: "3:30 PM",
        insideFourHourWindow: true,
        paymentMethod: "GCash at Handoff",
        pin: "619482",
        agreedTerms: true,
        status: "Reserved", // Reserved | Completed | Cancelled | No-Show
        price: 420,
        platformFee: 42,
        sellerPayout: 378,
        createdAt: "2026-12-12 09:40 AM",
        receiptId: null,
        rated: false
      },
      {
        id: "res-103",
        listingId: "itm-12",
        buyerId: "u-carlo",
        sellerId: "u-zhia",
        handoffPoint: "University Library Lobby",
        handoffDate: "2026-12-10",
        handoffTime: "2:00 PM",
        insideFourHourWindow: false,
        paymentMethod: "Cash on Handoff",
        pin: "305819",
        agreedTerms: true,
        status: "Completed",
        price: 350,
        platformFee: 35,
        sellerPayout: 315,
        createdAt: "2026-12-09 11:20 AM",
        completedAt: "2026-12-10 02:11 PM",
        receiptId: "RW-2026-1002",
        rated: true,
        ratingGiven: 5,
        csatComment: "Super clean cotton shirt, exact measurements as posted!"
      },
      {
        id: "res-100",
        listingId: "itm-8",
        buyerId: "u-zhia",
        sellerId: "u-carlo",
        handoffPoint: "CCS Building Ground Lobby",
        handoffDate: "2026-12-08",
        handoffTime: "3:00 PM",
        insideFourHourWindow: false,
        paymentMethod: "Cash on Handoff",
        pin: "719304",
        agreedTerms: true,
        status: "Completed",
        price: 300,
        platformFee: 30,
        sellerPayout: 270,
        createdAt: "2026-12-07 02:15 PM",
        completedAt: "2026-12-08 03:06 PM",
        receiptId: "RW-2026-1001",
        rated: true,
        ratingGiven: 5,
        csatComment: "Exact waist measurement and Carlo arrived right on time at CCS lobby."
      }
    ],

    receipts: [
      {
        id: "RW-2026-1002",
        reservationId: "res-103",
        listingId: "itm-12",
        itemTitle: "Striped cotton shirt",
        itemMeta: "Tops & shirts · Size L · Like new",
        buyerName: "Carlo D. Reyes",
        buyerCollege: "College of Engineering (COE)",
        sellerName: "Zhia S. Mcbee",
        sellerCollege: "College of Computing Studies (CCS)",
        handoffPoint: "University Library Lobby",
        paymentMethod: "Cash on Handoff",
        verifiedPin: "305819",
        itemPrice: 350,
        listingFee: 0,
        buyerTotal: 350,
        platformFeeRate: 10,
        platformFee: 35,
        netSellerPayout: 315,
        completedAt: "2026-12-10 02:11 PM"
      },
      {
        id: "RW-2026-1001",
        reservationId: "res-100",
        listingId: "itm-8",
        itemTitle: "Relaxed Khaki Trousers",
        itemMeta: "Pants & skirts · Size L · Good",
        buyerName: "Zhia S. Mcbee",
        buyerCollege: "College of Computing Studies (CCS)",
        sellerName: "Carlo D. Reyes",
        sellerCollege: "College of Engineering (COE)",
        handoffPoint: "CCS Building Ground Lobby",
        paymentMethod: "Cash on Handoff",
        verifiedPin: "719304",
        itemPrice: 300,
        listingFee: 0,
        buyerTotal: 300,
        platformFeeRate: 10,
        platformFee: 30,
        netSellerPayout: 270,
        completedAt: "2026-12-08 03:06 PM"
      }
    ],

    messages: [
      {
        id: "msg-101",
        listingId: "itm-10",
        fromId: "u-mika",
        toId: "u-zhia",
        text: "Hi! Is the size 28 or standard M? Would you consider ₱240? Can meet at WMSU Main Gate tomorrow after class.",
        timestamp: "10:15 AM"
      },
      {
        id: "msg-102",
        listingId: "itm-10",
        fromId: "u-hannah",
        toId: "u-zhia",
        text: "Hello! Love the sage linen color. Would ₱250 work if I pick it up at the University Library Lobby tomorrow at 1:30 PM?",
        timestamp: "11:02 AM"
      },
      {
        id: "msg-1",
        listingId: "itm-11",
        fromId: "u-mika",
        toId: "u-zhia",
        text: "Hi Zhia! Confirming our meetup today at 3:30 PM at CCS Building Ground Lobby for the Straight-leg denim jeans.",
        timestamp: "12:05 PM"
      },
      {
        id: "msg-2",
        listingId: "itm-11",
        fromId: "u-zhia",
        toId: "u-mika",
        text: "Got it Mika! Freshly packed and ready. Just bring your 6-digit handoff PIN later.",
        timestamp: "12:12 PM"
      }
    ],

    drives: [
      {
        id: "drv-1",
        title: "WMSU USC Campus Care & Emergency Wardrobe Drive",
        organizer: "WMSU University Student Council (USC)",
        boothLocation: "WMSU Student Council Booth",
        schedule: "Mon–Fri · 9:00 AM – 4:30 PM",
        acceptedCategories: "Clean tops, pants, cardigans, school-appropriate casual wear",
        status: "Open",
        note: "Primary campus drop-off booth; sorted and distributed to WMSU students at ₱0 fee."
      },
      {
        id: "drv-2",
        title: "Main Gate Morning Drop-Off & Commuter Relief Booth",
        organizer: "WMSU Student Council · Welfare Committee",
        boothLocation: "WMSU Main Gate (Normal Rd.)",
        schedule: "Tue & Thu · 8:00 AM – 11:30 AM",
        acceptedCategories: "Everyday shirts, denim, outerwear, canvas bags",
        status: "Open",
        note: "Quick morning drop-off point near Normal Rd. entrance for commuting donors."
      },
      {
        id: "drv-3",
        title: "CCS Freshmen & Scholars Starter Closet",
        organizer: "CCS Student Council",
        boothLocation: "CCS Building Ground Lobby",
        schedule: "Wed & Fri · 1:00 PM – 4:00 PM",
        acceptedCategories: "Polo shirts, slacks, light jackets, presentation attire",
        status: "Open",
        note: "Curated and distributed internally by CCS & USC Student Council officers."
      }
    ],

    donations: [
      {
        id: "USC-DON-4855",
        driveId: "drv-1",
        donorId: "u-zhia",
        itemName: "Sand knit cardigan",
        size: "S",
        category: "Outerwear",
        condition: "Very good",
        source: "Converted Listing",
        boothLocation: "WMSU Student Council Booth",
        dropOffSlot: "Tomorrow · 1:00 PM – 4:00 PM",
        note: "Converted from ReWear listing for WMSU Student Council drop-off.",
        status: "Pledged", // Pledged | Received on Campus | Distributed
        turnoverNote: "",
        createdAt: "2026-12-11",
        image: makeGarmentSvg("cardigan", "#EDE7DC", "#D5BFA2", "#B89E7E", "SIZE S")
      },
      {
        id: "USC-DON-4821",
        driveId: "drv-1",
        donorId: "u-zhia",
        itemName: "Gently Worn Cotton Polo Shirt",
        size: "M",
        category: "Tops & shirts",
        condition: "Very good",
        source: "Direct Pledge",
        boothLocation: "WMSU Student Council Booth",
        dropOffSlot: "Tomorrow · 10:00 AM – 12:00 PM",
        note: "Freshly washed and folded in a clean paper bag.",
        status: "Pledged",
        turnoverNote: "",
        createdAt: "2026-12-10",
        image: makeGarmentSvg("shirt", "#E8F0E5", "#FAF7F2", "#9EB190", "SIZE M")
      },
      {
        id: "USC-DON-4790",
        driveId: "drv-1",
        donorId: "u-hannah",
        itemName: "Basic Crewneck Cotton Tee",
        size: "M",
        category: "Tops & shirts",
        condition: "Good",
        source: "Direct Pledge",
        boothLocation: "WMSU Student Council Booth",
        dropOffSlot: "2026-12-09 · 2:00 PM – 4:00 PM",
        note: "No stains, freshly laundered cotton tee.",
        status: "Received on Campus",
        receivedAt: "2026-12-09 02:25 PM",
        turnoverNote: "",
        createdAt: "2026-12-08",
        image: makeGarmentSvg("blouse", "#EDE7DC", "#FFFDF9", "#C5B9A8", "SIZE M")
      },
      {
        id: "USC-DON-4764",
        driveId: "drv-2",
        donorId: "u-carlo",
        itemName: "Tailored Khaki School Slacks",
        size: "28",
        category: "Pants & skirts",
        condition: "Very good",
        source: "Converted Listing",
        boothLocation: "WMSU Main Gate (Normal Rd.)",
        dropOffSlot: "2026-12-08 · 9:00 AM – 11:30 AM",
        note: "Clean pressed trousers suitable for department presentations.",
        status: "Received on Campus",
        receivedAt: "2026-12-08 09:40 AM",
        turnoverNote: "",
        createdAt: "2026-12-07",
        image: makeGarmentSvg("pants", "#E8F0E5", "#DFCJA8".replace("J", "9"), "#B9A182", "SIZE 28")
      },
      {
        id: "USC-DON-4712",
        driveId: "drv-1",
        donorId: "u-mia",
        itemName: "Lightweight Campus Windbreaker",
        size: "L",
        category: "Outerwear",
        condition: "Like new",
        source: "Direct Pledge",
        boothLocation: "WMSU Student Council Booth",
        dropOffSlot: "2026-12-06 · 1:00 PM – 4:00 PM",
        note: "Water-resistant zip jacket in clean condition.",
        status: "Distributed",
        receivedAt: "2026-12-06 01:30 PM",
        distributedAt: "2026-12-07 03:15 PM",
        turnoverNote: "Distributed to WMSU Dormitory Scholars Wardrobe Drive (₱0 fee).",
        createdAt: "2026-12-05",
        image: makeGarmentSvg("jacket", "#EFEAF2", "#8FA4B8", "#6C8296", "SIZE L")
      }
    ],

    pendingVerifications: [
      {
        id: "ver-201",
        name: "Adrian Benedict Rivera",
        email: "adrian.rivera@wmsu.edu.ph",
        studentId: "2024-03318",
        college: "College of Computing Studies (CCS)",
        submittedAt: "2026-12-12 08:20 AM",
        status: "Pending"
      },
      {
        id: "ver-202",
        name: "James Benedict Rojas",
        email: "james.rojas@wmsu.edu.ph",
        studentId: "2023-01972",
        college: "College of Engineering (COE)",
        submittedAt: "2026-12-11 04:45 PM",
        status: "Pending"
      },
      {
        id: "ver-203",
        name: "Camille Anne Villanueva",
        email: "camille.villanueva@wmsu.edu.ph",
        studentId: "2024-02415",
        college: "College of Liberal Arts (CLA)",
        submittedAt: "2026-12-11 01:15 PM",
        status: "Pending"
      }
    ],

    moderationReports: [
      {
        id: "rep-1",
        type: "Listing Check",
        targetTitle: "Soft Knit Cardigan",
        targetId: "itm-4",
        reportedBy: "Hannah L. Cruz",
        reason: "Requested verification of cuff lint pilling disclosure and sleeve measurement.",
        status: "Open",
        createdAt: "2026-12-11"
      },
      {
        id: "rep-2",
        type: "4-Hr Window Alert",
        targetTitle: "Straight-leg denim jeans (res-102)",
        targetId: "res-102",
        reportedBy: "System (4-Hr Policy)",
        reason: "Scheduled meetup Today · 3:30 PM at CCS Building Ground Lobby is now inside the 4-hour cancellation window.",
        status: "Open",
        createdAt: "2026-12-12"
      }
    ],

    csatScores: [5, 5, 4, 5, 5]
  };
}

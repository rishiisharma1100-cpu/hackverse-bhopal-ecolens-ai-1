import type { DisposalCategory } from "../types/waste";

export interface BinGuideEntry {
  category: DisposalCategory;
  /** Plain-language name of the bin or drop-off point. */
  route: string;
  /** One-line rule people can remember. */
  rule: string;
  /** Typical items that belong here. */
  goesIn: string[];
  /** Things that must never go here. */
  keepOut: string[];
  /** Why the rule matters, in one sentence. */
  whyItMatters: string;
}

/**
 * Human-friendly reference data for the five disposal routes.
 * Kept separate from Gemini so the guide always works offline.
 */
export const BIN_GUIDE: BinGuideEntry[] = [
  {
    category: "Recycle",
    route: "Blue recycling bin",
    rule: "Clean, dry, loose — no bags.",
    goesIn: [
      "PET and HDPE bottles, rigid tubs and trays",
      "Drink cans, food tins and balled-up foil",
      "Newspaper, office paper, books and flattened cardboard",
      "Glass bottles and jars (check local rules)",
      "Clean cartons only where your council accepts them",
    ],
    keepOut: [
      "Greasy food residue or half-full containers",
      "Plastic bags, cling film, sachets and soft wrappers",
      "Wet, food-stained or thermal receipt paper",
      "Ceramics, mirrors, drinking glasses and Pyrex",
      "Batteries, electronics and any hazardous item",
    ],
    whyItMatters:
      "One dirty or bagged item can contaminate a whole truckload and send good recycling to landfill.",
  },
  {
    category: "Compost",
    route: "Green bin or home compost",
    rule: "Food and garden scraps only.",
    goesIn: [
      "Fruit and vegetable scraps, peels and cores",
      "Coffee grounds, loose tea leaves and eggshells",
      "Garden clippings, leaves, flowers and coconut shells",
      "Plain paper tea bags, napkins and greasy pizza-box base",
      "Meat, fish and dairy only if your council accepts them",
    ],
    keepOut: [
      "Plastic or 'silky' mesh tea bags, stickers and rubber bands",
      "Plastic bags, sachets and any packaging",
      "Pet waste and cat litter",
      "Batteries, glass, metal or chemicals",
    ],
    whyItMatters:
      "Composting keeps food out of landfill, where it would release methane — a potent greenhouse gas.",
  },
  {
    category: "Landfill / Trash",
    route: "General waste bin",
    rule: "Only what cannot be recycled or composted.",
    goesIn: [
      "Poly-lined coffee cups, sachets and drink pouches",
      "Chip bags, crisp packets and metallised wrappers",
      "Broken ceramics, mirrors, Pyrex and drinking glasses",
      "Used foam, sponges, nappies and sanitary waste",
      "Used masks, gloves, wipes, cotton buds and razors (wrapped)",
      "Pens, dental items, cosmetics and mixed-material toys",
    ],
    keepOut: [
      "Batteries, bulbs or electronics",
      "Aerosols, paints, medicines or chemicals",
      "Anything that still works or could be donated",
    ],
    whyItMatters:
      "This is the last resort. Bag messy waste so it does not leak, but never hide hazardous items in it.",
  },
  {
    category: "E-Waste / Hazardous",
    route: "E-waste drop-off or retailer take-back",
    rule: "Never put electronics or batteries in any bin.",
    goesIn: [
      "Chargers, cables and power adapters",
      "Batteries, power banks and vapes",
      "Light bulbs, tube lights and LED strips",
      "Phones, tablets, laptops, printers and circuit boards",
      "Headphones, keyboards, remotes and small appliances",
      "Paints, solvents, pesticides, mercury devices and nail polish",
    ],
    keepOut: [
      "Swollen or leaking batteries (isolate and report them)",
      "Items with exposed wiring or damaged casings",
      "Mixed e-waste thrown loose in general waste",
      "Chemicals poured down drains or mixed together",
    ],
    whyItMatters:
      "Lithium batteries can spark fires in garbage trucks and sorting plants — and e-waste holds valuable metals.",
  },
  {
    category: "Special Drop-Off",
    route: "Household waste centre, pharmacy or charity",
    rule: "Book it or drop it off — do not bin it.",
    goesIn: [
      "Aerosols and pressurised cans",
      "Paints, solvents, pesticides and used cooking oil",
      "Unused medicines and sharps (pharmacy or clinical service)",
      "Textiles, shoes and reusable furniture",
      "Mattresses, carpets, bulky goods and soft plastics",
      "Multi-layer cartons and printer cartridges (take-back schemes)",
    ],
    keepOut: [
      "Mixed chemicals or unlabelled containers",
      "Pressurised cans near heat or flames",
      "Wet textiles or items that can still be repaired or donated",
      "Anything you are unsure about — ask first",
    ],
    whyItMatters:
      "Special items need trained handling. Puncturing or burning them can seriously harm people and the environment.",
  },
];

export function getBinGuideEntry(category: DisposalCategory): BinGuideEntry {
  return BIN_GUIDE.find((entry) => entry.category === category) ?? BIN_GUIDE[2];
}

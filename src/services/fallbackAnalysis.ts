import { samplePresets } from "../data/samplePresets";
import type { AnalysisOutcome, WasteAnalysisResult } from "../types/waste";

/**
 * Deterministic offline fallback engine.
 *
 * Deliberately dependency-free (no Gemini SDK) so it can ship in the app shell
 * and keep working in the single-file offline build, where the lazy Gemini
 * chunk is not available.
 */

function presetFallback(id: string): WasteAnalysisResult {
  const preset = samplePresets.find((entry) => entry.id === id);
  if (preset) return preset.fallback;
  return GENERIC_RESULT;
}

const GENERIC_RESULT: WasteAnalysisResult = {
  itemName: "Unidentified waste item",
  materialsDetected: ["Mixed / unknown materials"],
  disposalCategory: "Landfill / Trash",
  confidence: 55,
  actionSteps: [
    "Look for a recycling symbol with a number 1-7 and check your council's accepted list.",
    "If it is clean rigid plastic, metal, glass or dry paper, rinse it and use the recycling bin.",
    "If it is food-soiled, multi-layer or composite packaging, it usually belongs in general waste.",
    "For anything with a battery, plug, chemical or gas, use an e-waste or hazardous drop-off point.",
  ],
  commonMistake:
    "Don't guess-recycle mixed or food-soiled packaging — one contaminated item can spoil a whole bin load.",
  upcycleIdea:
    "Before binning anything, ask whether it can be repaired, refilled, donated or used to store something else.",
  co2SavedKg: 0.05,
};

interface FallbackRule {
  keywords: string[];
  result: WasteAnalysisResult;
}

const FALLBACK_RULES: FallbackRule[] = [
  {
    keywords: ["pizza box", "pizza"],
    result: presetFallback("greasy-pizza-box"),
  },
  {
    keywords: ["coffee cup", "paper cup", "takeaway cup", "tea cup", "disposable cup"],
    result: presetFallback("coffee-cup"),
  },
  {
    keywords: ["charger", "charging cable", "usb cable", "power cord", "cable", "wire"],
    result: presetFallback("phone-charger"),
  },
  {
    keywords: ["aerosol", "deodorant", "spray can", "hairspray", "body spray"],
    result: presetFallback("aerosol-can"),
  },
  {
    keywords: ["battery", "batteries", "lithium", "power bank", "aa", "aaa", "button cell"],
    result: {
      itemName: "Used battery",
      materialsDetected: ["Lithium / alkaline cell", "Steel casing", "Electrolyte"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 99,
      actionSteps: [
        "Tape both terminals with clear tape to stop accidental sparks.",
        "Bag each battery separately or keep it in a non-metal container.",
        "Drop it at a battery bin, e-waste centre or participating retailer.",
        "Store swollen or leaking batteries in a fire-safe spot away from paper.",
      ],
      commonMistake:
        "Never put batteries in household trash or recycling — they start fires in collection trucks and sorting plants.",
      upcycleIdea:
        "Switch to rechargeable AA/AAA cells and a solar charger to cut single-use battery waste by roughly 90%.",
      co2SavedKg: 0.9,
    },
  },
  {
    keywords: ["light bulb", "bulb", "cfl", "tube light", "led lamp"],
    result: {
      itemName: "Light bulb (CFL / LED)",
      materialsDetected: ["Glass", "Metal base", "Electronic driver", "Trace mercury (CFL)"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 93,
      actionSteps: [
        "Handle the bulb by the base — never squeeze the glass.",
        "Check the label: CFLs contain mercury and must never be thrown in trash.",
        "Take CFLs and LED bulbs to an e-waste or hardware-store take-back point.",
        "Wrap a broken CFL in a sealed bag and ventilate the room for 15 minutes.",
      ],
      commonMistake:
        "Don't put CFL bulbs in the glass recycling bin — they break easily and contaminate the glass stream with mercury.",
      upcycleIdea:
        "Replace old bulbs with high-efficiency LEDs and keep the working spares for a local repair café.",
      co2SavedKg: 0.6,
    },
  },
  {
    keywords: ["phone", "laptop", "tablet", "earbud", "headphone", "electronic", "circuit", "router", "keyboard", "mouse", "monitor", "tv"],
    result: {
      itemName: "Small electronic device",
      materialsDetected: ["Circuit board", "Copper", "Plastics", "Lithium battery"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 96,
      actionSteps: [
        "Back up then factory-reset the device to wipe personal data.",
        "Remove and tape any removable battery terminals.",
        "Keep cables and chargers with the device — they are recycled together.",
        "Drop it at an e-waste centre or manufacturer take-back program.",
      ],
      commonMistake:
        "Don't put electronics in the blue bin — embedded lithium batteries can ignite and start recycling-truck fires.",
      upcycleIdea:
        "Donate working devices to refurbishers or schools; one refurbished laptop saves roughly 300 kg of CO2e.",
      co2SavedKg: 12,
    },
  },
  {
    keywords: ["glass", "jar", "wine bottle", "beer bottle", "mason jar"],
    result: {
      itemName: "Glass jar / bottle",
      materialsDetected: ["Container glass", "Metal lid", "Paper label"],
      disposalCategory: "Recycle",
      confidence: 97,
      actionSteps: [
        "Empty and rinse the jar so no food residue remains.",
        "Remove the lid and recycle metal lids with metals, plastic lids with plastics.",
        "Leave labels on — they burn off during glass recycling.",
        "Drop it in the glass bank or curbside glass bin without breaking it.",
      ],
      commonMistake:
        "Don't put drinking glasses, mirrors or ceramics in glass recycling — their melting point differs and ruins new glass batches.",
      upcycleIdea:
        "Reuse jars for pantry storage, homemade pickles or as a zero-waste coffee keep-cup.",
      co2SavedKg: 0.45,
    },
  },
  {
    keywords: ["plastic bottle", "water bottle", "pet bottle", "drink bottle"],
    result: {
      itemName: "Plastic drink bottle (PET #1)",
      materialsDetected: ["PET plastic", "HDPE/PP cap", "Glue residue"],
      disposalCategory: "Recycle",
      confidence: 98,
      actionSteps: [
        "Empty any leftover liquid and give the bottle a quick rinse.",
        "Squash it flat to save space in the collection bin.",
        "Keep the cap screwed on — modern sorting recovers caps with the bottle.",
        "Place it loose in the recycling bin, never inside a plastic bag.",
      ],
      commonMistake:
        "Don't leave sugary drinks sealed in the bottle — liquid and sugar contaminate the paper and plastics in the bin.",
      upcycleIdea:
        "Refill it a few times with tap water, then cut it into a self-watering planter for herbs.",
      co2SavedKg: 0.08,
    },
  },
  {
    keywords: ["aluminium", "aluminum", "soda can", "beer can", "tin can", "metal can", "steel can"],
    result: {
      itemName: "Metal food or drink can",
      materialsDetected: ["Aluminium / steel", "Food residue", "Plastic liner"],
      disposalCategory: "Recycle",
      confidence: 98,
      actionSteps: [
        "Empty the can completely and rinse off sticky residue.",
        "Leave the pull tab attached so it is recycled with the can.",
        "Do not crush sharp cans by hand — use a can crusher or leave them whole.",
        "Place loose in the recycling bin, not in a plastic bag.",
      ],
      commonMistake:
        "Don't put half-full cans or aerosol cans in metal recycling — liquids and pressurised gas are a safety hazard.",
      upcycleIdea:
        "Turn a clean can into a pencil holder or a DIY lantern; recycling one can saves enough energy to run a TV for 3 hours.",
      co2SavedKg: 0.15,
    },
  },
  {
    keywords: ["tetra", "juice carton", "milk carton", "tetra pak", "carton"],
    result: {
      itemName: "Multi-layer drink carton",
      materialsDetected: ["Paperboard", "Polyethylene film", "Aluminium foil"],
      disposalCategory: "Special Drop-Off",
      confidence: 86,
      actionSteps: [
        "Empty and rinse the carton, then flatten it.",
        "Check whether your council lists 'cartons' in curbside recycling.",
        "If not, take it to a supermarket or council carton drop-off point.",
        "Keep the plastic cap on only if your local scheme asks for it.",
      ],
      commonMistake:
        "Don't assume cartons are ordinary paper — the plastic-aluminium layer makes them non-recyclable at a standard paper mill.",
      upcycleIdea:
        "Rinse and cut cartons into seed trays or plant labels for the garden before recycling them.",
      co2SavedKg: 0.12,
    },
  },
  {
    keywords: ["cardboard", "newspaper", "paper", "envelope", "magazine", "paper bag", "box"],
    result: {
      itemName: "Cardboard / paper packaging",
      materialsDetected: ["Paper fibres", "Printing ink", "Adhesive tape"],
      disposalCategory: "Recycle",
      confidence: 96,
      actionSteps: [
        "Remove tape, plastic windows and polystyrene inserts.",
        "Keep the cardboard clean and dry — no grease or food stains.",
        "Flatten boxes so they fit through the sorting machinery.",
        "Place loose in the recycling bin, not stacked beside it.",
      ],
      commonMistake:
        "Don't recycle wet or greasy cardboard — soiled fibres cannot be repulped and can contaminate clean paper.",
      upcycleIdea:
        "Use clean boxes for moving, storage or as carbon-rich 'browns' in a compost pile.",
      co2SavedKg: 0.25,
    },
  },
  {
    keywords: ["banana peel", "food scrap", "vegetable", "fruit", "leftover", "coffee ground", "egg shell", "compost", "food waste"],
    result: {
      itemName: "Food scraps",
      materialsDetected: ["Organic matter", "Water", "Plant fibres"],
      disposalCategory: "Compost",
      confidence: 97,
      actionSteps: [
        "Separate food scraps from plastic packaging and stickers.",
        "Drain excess liquid to keep the bin light and odour-free.",
        "Add scraps to a home compost bin or municipal food-waste caddy.",
        "Balance wet greens with dry leaves or shredded cardboard.",
      ],
      commonMistake:
        "Don't compost plastic tea bags, stickers or 'compostable' PLA cups unless your facility explicitly accepts them.",
      upcycleIdea:
        "Freeze vegetable trimmings and peels to make a free, flavour-packed stock before composting what's left.",
      co2SavedKg: 0.4,
    },
  },
  {
    keywords: ["plastic bag", "carrier bag", "cling film", "shrink wrap", "bubble wrap", "plastic film", "wrapper"],
    result: {
      itemName: "Soft plastic bag / film",
      materialsDetected: ["Low-density polyethylene (LDPE)", "Ink", "Food residue"],
      disposalCategory: "Special Drop-Off",
      confidence: 84,
      actionSteps: [
        "Shake out crumbs and make sure the film is clean and dry.",
        "Collect soft plastics in one bigger bag at home.",
        "Drop them in a supermarket soft-plastic collection bin.",
        "If no drop-off exists, put them in general waste — never curbside recycling.",
      ],
      commonMistake:
        "Never put plastic bags in the recycling bin — they wrap around sorting machinery and shut entire plants down.",
      upcycleIdea:
        "Reuse clean bags as bin liners or dog-waste bags, and switch to a cloth tote for shopping.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["styrofoam", "polystyrene", "foam cup", "foam box", "packing peanuts"],
    result: {
      itemName: "Expanded polystyrene foam",
      materialsDetected: ["EPS / Styrofoam", "Air", "Food residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 89,
      actionSteps: [
        "Empty out food and liquid, then bag the foam so it doesn't blow away.",
        "Check for a specialist EPS drop-off — most curbside programs reject it.",
        "Break large pieces down to fit your general-waste bin.",
        "Never burn foam — it releases toxic styrene smoke.",
      ],
      commonMistake:
        "Don't put foam in recycling — it shatters into beads that contaminate the plastic and paper streams.",
      upcycleIdea:
        "Reuse clean foam blocks for drainage in plant pots or as packaging for your next parcel.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["chip bag", "crisp packet", "snack bag", "pouch", "multi-layer", "energy bar wrapper"],
    result: {
      itemName: "Multi-layer snack pouch",
      materialsDetected: ["Metallised plastic film", "Polypropylene", "Aluminium coating"],
      disposalCategory: "Landfill / Trash",
      confidence: 92,
      actionSteps: [
        "Shake out all crumbs and flatten the pouch.",
        "Check for a specialist 'flexible plastic' drop-off in your area.",
        "If none exists, place it in general waste.",
        "Never put shiny snack pouches in paper or plastic recycling.",
      ],
      commonMistake:
        "Don't trust the 'recyclable' arrow on a shiny pouch — most councils reject metallised multi-layer film.",
      upcycleIdea:
        "Choose large-format snacks or refill stores, and wash and reuse sturdy pouches for small storage.",
      co2SavedKg: 0.04,
    },
  },
  {
    keywords: ["ceramic", "mug", "plate", "pottery", "mirror", "window glass", "drinking glass"],
    result: {
      itemName: "Ceramic / non-container glass",
      materialsDetected: ["Ceramic clay", "Glaze", "Silica"],
      disposalCategory: "Landfill / Trash",
      confidence: 90,
      actionSteps: [
        "Wrap broken pieces in newspaper or thick cardboard.",
        "Tape the bundle shut and label it 'sharp' if your collectors allow it.",
        "Place it in general waste, or a construction/rubble point for large amounts.",
        "Donate intact mugs and plates to charity shops instead of binning them.",
      ],
      commonMistake:
        "Don't put ceramics, mirrors or drinking glasses in glass recycling — they melt at different temperatures and ruin the batch.",
      upcycleIdea:
        "Use a chipped mug as a pen pot or plant pot; broken ceramic shards make excellent drainage crocks.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["medicine", "pill", "tablet", "syringe", "medical", "pharmaceutical", "inhaler"],
    result: {
      itemName: "Unused medicine / medical item",
      materialsDetected: ["Active pharmaceutical ingredient", "Plastic packaging", "Foil blister"],
      disposalCategory: "Special Drop-Off",
      confidence: 98,
      actionSteps: [
        "Keep medicines in their original packaging with the label readable.",
        "Do not remove desiccant sachets or mix different medicines together.",
        "Take them to a pharmacy medicine take-back service.",
        "For sharps, use a rigid sharps container and a clinical waste service.",
      ],
      commonMistake:
        "Never flush medicines down the toilet or sink — active ingredients pass through treatment plants into rivers.",
      upcycleIdea:
        "Ask your pharmacist for only the quantity you need, and return leftovers instead of stockpiling them.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["clothes", "clothing", "shirt", "shoe", "sneaker", "textile", "fabric", "jacket", "jeans"],
    result: {
      itemName: "Worn clothing / textile",
      materialsDetected: ["Cotton / synthetic fibres", "Dyes", "Plastic buttons", "Rubber sole"],
      disposalCategory: "Special Drop-Off",
      confidence: 91,
      actionSteps: [
        "Make sure items are clean and dry — wet textiles grow mould in collection bins.",
        "Bag wearable items separately from stained rags.",
        "Drop them at a charity shop, textile bank or clothing drive.",
        "Sell or swap branded pieces online before donating.",
      ],
      commonMistake:
        "Don't put textiles in curbside recycling — they tangle sorting equipment and are not part of that stream.",
      upcycleIdea:
        "Turn worn cotton into cleaning rags or a quilt, and repair a missing button before giving up on a garment.",
      co2SavedKg: 2.1,
    },
  },
  {
    keywords: ["paint", "chemical", "solvent", "pesticide", "motor oil", "antifreeze", "bleach", "ammonia"],
    result: {
      itemName: "Household chemical",
      materialsDetected: ["Solvent / active chemical", "Plastic or metal container", "Hazard label"],
      disposalCategory: "Special Drop-Off",
      confidence: 99,
      actionSteps: [
        "Keep the product in its original labelled container with the lid tight.",
        "Never mix different chemicals together — reactions can be toxic.",
        "Transport upright in a crate and take it to a household hazardous waste site.",
        "Check for a local paint or chemical reuse scheme before disposal.",
      ],
      commonMistake:
        "Never pour chemicals down the drain, stormwater drain or into the ground — they contaminate waterways and soil.",
      upcycleIdea:
        "Buy only the quantity you need and share leftover paint with a community repair or reuse group.",
      co2SavedKg: 0.3,
    },
  },
];

/** Deterministic keyword engine — no API key, no network, no randomness. */
export function fallbackAnalyze(description: string): WasteAnalysisResult {
  const text = description.toLowerCase();
  if (!text) return GENERIC_RESULT;

  for (const rule of FALLBACK_RULES) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      return {
        ...rule.result,
        materialsDetected: [...rule.result.materialsDetected],
        actionSteps: [...rule.result.actionSteps],
      };
    }
  }

  return {
    ...GENERIC_RESULT,
    itemName: `Unrecognised item: ${description.slice(0, 40)}`,
  };
}


/** A ready-to-show offline outcome, used when the live engine cannot load. */
export function fallbackOutcome(description: string): AnalysisOutcome {
  return {
    result: fallbackAnalyze(description),
    source: "fallback",
    notice:
      "Offline demo mode — live Gemini needs an internet connection. Open the installed app for live AI.",
  };
}

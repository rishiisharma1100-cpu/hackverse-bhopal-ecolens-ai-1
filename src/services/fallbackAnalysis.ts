import { samplePresets } from "../data/samplePresets";
import type { AnalysisOutcome, WasteAnalysisResult } from "../types/waste";

/**
 * Deterministic offline fallback engine.
 *
 * Deliberately dependency-free (no Gemini SDK) so it can ship in the app shell
 * and keep working in the single-file offline build, where the lazy Gemini
 * chunk is not available.
 *
 * The rule table below intentionally covers a broad spread of household waste:
 * packaging, organics, paper, e-waste, hazardous items, textiles, bulky goods,
 * sanitary waste and everyday odds and ends. Rules are evaluated top-to-bottom
 * and the first keyword hit wins, so specific items must sit above generic
 * catch-alls (e.g. "paper towel" before "paper", "medicine tablet" before the
 * electronics rule).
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
  // -------------------------------------------------------------------------
  // Demo presets (kept first so the showcase buttons stay consistent)
  // -------------------------------------------------------------------------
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

  // -------------------------------------------------------------------------
  // Batteries and small power cells
  // -------------------------------------------------------------------------
  {
    keywords: [
      "battery",
      "batteries",
      "lithium",
      "power bank",
      "powerbank",
      "button cell",
      "coin cell",
      "aa cell",
      "aaa cell",
      "9v",
    ],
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

  // -------------------------------------------------------------------------
  // Lamps and lighting
  // -------------------------------------------------------------------------
  {
    keywords: ["light bulb", "bulb", "cfl", "tube light", "tube lamp", "led lamp", "led bulb", "fluorescent"],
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
        "Replace old bulbs with high-efficiency LEDs and keep working spares for a local repair café.",
      co2SavedKg: 0.6,
    },
  },

  // -------------------------------------------------------------------------
  // E-waste: specific devices before the broad electronics catch-all
  // -------------------------------------------------------------------------
  {
    keywords: ["fridge", "refrigerator", "washing machine", "air conditioner", "air conditioner", "microwave", "oven", "dishwasher", "geyser", "water heater"],
    result: {
      itemName: "Large household appliance",
      materialsDetected: ["Steel body", "Compressor / motor", "Circuit board", "Refrigerant gas"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 97,
      actionSteps: [
        "Unplug the appliance and remove food or water so it can be moved safely.",
        "Do not puncture the cooling circuit or remove the compressor yourself.",
        "Book a manufacturer take-back or a certified e-waste recycler for pickup.",
        "Ask the recycler for a chain-of-custody receipt for the refrigerant recovery.",
      ],
      commonMistake:
        "Don't hand appliances to informal scrap dealers who vent refrigerant gas — it is thousands of times worse for the climate than CO2.",
      upcycleIdea:
        "If it still works, sell or donate it; a working appliance displaces a brand-new purchase and its manufacturing emissions.",
      co2SavedKg: 25,
    },
  },
  {
    keywords: ["vape", "e-cigarette", "ecigarette", "vaping", "pod device"],
    result: {
      itemName: "Vape / e-cigarette",
      materialsDetected: ["Lithium battery", "Plastic body", "Nicotine liquid", "Metal coil"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 98,
      actionSteps: [
        "Never charge, puncture or crush a used vape — the battery can ignite.",
        "Keep it upright and sealed so leftover nicotine liquid cannot leak.",
        "Take it to a vape retailer or e-waste drop-off that accepts nicotine devices.",
        "Do not put it in household trash, recycling or a compost bin.",
      ],
      commonMistake:
        "Don't throw vapes in the bin — hidden lithium cells cause fires in garbage trucks and landfill sites.",
      upcycleIdea:
        "Choose refillable devices over disposable pods, and return spent pods to the retailer's take-back scheme.",
      co2SavedKg: 0.4,
    },
  },
  {
    keywords: ["cd", "dvd", "blu-ray", "disc", "optical disc"],
    result: {
      itemName: "CD / DVD disc",
      materialsDetected: ["Polycarbonate plastic", "Aluminium reflective layer", "Dye"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 92,
      actionSteps: [
        "Wipe the disc clean and keep it in its case if it still plays.",
        "Scratch out or shred any disc holding personal data before disposal.",
        "Take discs and cases to an e-waste or media-recycling drop-off.",
        "Donate playable films, music and software to libraries or charity shops.",
      ],
      commonMistake:
        "Don't put discs in curbside paper or plastic recycling — the mixed polycarbonate and metal layer is not accepted there.",
      upcycleIdea:
        "Reuse discs as coasters, garden bird deterrents or craft mobiles before recycling them.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["ink cartridge", "toner", "printer cartridge", "inkjet", "laser toner"],
    result: {
      itemName: "Printer ink or toner cartridge",
      materialsDetected: ["Plastic housing", "Residual ink / toner powder", "Metal contacts", "Foam"],
      disposalCategory: "Special Drop-Off",
      confidence: 94,
      actionSteps: [
        "Seal the cartridge in a bag so residual ink or toner cannot leak.",
        "Do not open or blow out toner powder — it irritates lungs and stains everything.",
        "Use the manufacturer or office-supply take-back scheme for cartridges.",
        "Keep the cartridge upright during transport to avoid spills.",
      ],
      commonMistake:
        "Don't put cartridges in general waste — leftover ink contaminates recycling and toner powder is a respiratory hazard.",
      upcycleIdea:
        "Use refill kits or high-yield cartridges, and print double-sided to cut cartridge turnover.",
      co2SavedKg: 0.5,
    },
  },
  {
    keywords: ["printer", "scanner", "fax machine", "photocopier"],
    result: {
      itemName: "Printer / scanner",
      materialsDetected: ["Circuit boards", "Plastic casing", "Metal frame", "Ink residue"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 96,
      actionSteps: [
        "Remove and bag any ink or toner cartridges separately.",
        "Unplug it, and if possible remove the power cable for separate e-waste recycling.",
        "Wipe stored documents or reset the device before handing it over.",
        "Take it to an e-waste centre or manufacturer take-back program.",
      ],
      commonMistake:
        "Don't put printers in the recycling bin — mixed plastics, metal and electronics need dedicated e-waste processing.",
      upcycleIdea:
        "Donate a working printer to a school or repair café; simple maintenance often revives a 'broken' unit.",
      co2SavedKg: 8,
    },
  },
  {
    keywords: ["keyboard", "mouse", "remote control", "remote", "game controller", "joystick"],
    result: {
      itemName: "Small electronic peripheral",
      materialsDetected: ["ABS plastic", "Circuit board", "Rubber contacts", "Batteries"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 95,
      actionSteps: [
        "Remove and tape any AA/AAA batteries before disposal.",
        "Check whether it still works — peripherals are often repairable.",
        "Wipe pairing data where the device stores it.",
        "Drop it at an e-waste point or a repair/reuse shop.",
      ],
      commonMistake:
        "Don't bin peripherals with batteries still inside — leaking cells corrode the device and can spark in trucks.",
      upcycleIdea:
        "Clean sticky keys with isopropyl alcohol or donate spare peripherals to a local computer refurbisher.",
      co2SavedKg: 1.2,
    },
  },
  {
    keywords: ["headphone", "earphone", "earbud", "airpod", "headset"],
    result: {
      itemName: "Headphones / earbuds",
      materialsDetected: ["Plastic", "Copper wiring", "Lithium battery (wireless)", "Foam pads"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 95,
      actionSteps: [
        "Remove silicone tips and foam pads and bin them separately.",
        "Do not crush or puncture wireless earbuds — they contain tiny batteries.",
        "Check for a manufacturer or retailer take-back scheme.",
        "Drop wired and wireless models at an e-waste collection point.",
      ],
      commonMistake:
        "Don't put wireless earbuds in the bin — the coin-cell battery inside can short and ignite in a garbage truck.",
      upcycleIdea:
        "Replace worn ear pads instead of the whole headset, and pass working spares to a repair café.",
      co2SavedKg: 0.8,
    },
  },
  {
    keywords: ["phone", "laptop", "tablet", "ipad", "computer", "monitor", "tv", "television", "router", "modem", "hard drive", "ssd", "usb drive", "pen drive", "sim card", "memory card"],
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

  // -------------------------------------------------------------------------
  // Hazardous household chemicals and medical items
  // -------------------------------------------------------------------------
  {
    keywords: ["nail polish", "nail paint", "nail enamel", "acetone", "nail polish remover"],
    result: {
      itemName: "Nail polish / remover",
      materialsDetected: ["Solvent (acetone / ethyl acetate)", "Nitrocellulose", "Glass or plastic bottle"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 96,
      actionSteps: [
        "Keep the bottle capped and upright so solvent cannot evaporate or leak.",
        "Do not pour leftovers down the sink or drain.",
        "Take it to a household hazardous waste site on a cool day.",
        "Let an almost-empty bottle dry out fully before binning the packaging.",
      ],
      commonMistake:
        "Don't rinse wet polish down the drain — flammable solvents and microplastics reach rivers and treatment plants.",
      upcycleIdea:
        "Thin a thickened polish with a few drops of remover instead of replacing it, and store it away from heat.",
      co2SavedKg: 0.15,
    },
  },
  {
    keywords: ["mosquito repellent", "mosquito coil", "liquid vaporiser", "vaporiser refill", "repellent refill"],
    result: {
      itemName: "Mosquito repellent refill / coil",
      materialsDetected: ["Plastic bottle", "Chemical repellent", "Wick", "Ash (coils)"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 92,
      actionSteps: [
        "Let the refill bottle empty fully and keep the cap on.",
        "Do not burn or puncture the plastic bottle.",
        "Bag coils and ash after they cool completely.",
        "Take leftover liquid to a hazardous-waste point; bin the dry packaging.",
      ],
      commonMistake:
        "Don't dump leftover repellent liquid in the sink or garden — it is a pesticide that harms aquatic life.",
      upcycleIdea:
        "Use screens, nets and fans first, and refill vaporiser bottles where a refill pack is available.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["thermometer", "mercury", "blood pressure", "sphygmomanometer"],
    result: {
      itemName: "Mercury thermometer / medical device",
      materialsDetected: ["Glass", "Mercury", "Metal", "Plastic casing"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 97,
      actionSteps: [
        "If it is broken, do not touch the mercury — ventilate the room and use gloves.",
        "Seal any spill and the broken device in a labelled glass or plastic jar.",
        "Never vacuum or sweep mercury with a normal broom — it spreads vapour.",
        "Take it to a hazardous-waste or e-waste collection point.",
      ],
      commonMistake:
        "Never put mercury devices in the bin or pour mercury down a drain — it is a potent neurotoxin that persists.",
      upcycleIdea:
        "Switch to a digital thermometer and keep it calibrated instead of buying glass mercury units.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["medicine", "medication", "pill", "syringe", "pharmaceutical", "inhaler", "capsule", "painkiller", "antibiotic", "paracetamol", "tablet strip", "blister of tablets"],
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
    keywords: ["paint", "chemical", "solvent", "pesticide", "insecticide", "motor oil", "engine oil", "antifreeze", "bleach", "ammonia", "acid", "drain cleaner", "turpentine", "thinner"],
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
  {
    keywords: ["blister pack", "pill pack", "tablet blister", "medicine strip"],
    result: {
      itemName: "Medicine blister pack",
      materialsDetected: ["PVC / aluminium foil", "Residual medicine", "Printing ink"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Make sure the blister is empty and no tablets remain.",
        "Return any leftover tablets to a pharmacy before binning the pack.",
        "Do not put mixed foil-plastic blisters in paper or plastic recycling.",
        "Place the empty pack in general waste, or a specialist blister scheme if available.",
      ],
      commonMistake:
        "Don't tip leftover pills into the bin or drain — return them to a pharmacy so they are destroyed safely.",
      upcycleIdea:
        "Ask for larger packs or loose tablets in reusable containers to cut blister-pack waste.",
      co2SavedKg: 0.02,
    },
  },

  // -------------------------------------------------------------------------
  // Containers and packaging (specific before generic)
  // -------------------------------------------------------------------------
  {
    keywords: ["tetra", "juice carton", "milk carton", "tetra pak", "tetrapak", "carton"],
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
    keywords: ["glass bottle", "glass jar", "wine bottle", "beer bottle", "mason jar", "jam jar", "sauce jar", "pickle jar"],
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
    keywords: ["plastic bottle", "water bottle", "pet bottle", "drink bottle", "cola bottle", "soda bottle", "soft drink bottle"],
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
    keywords: ["shampoo bottle", "detergent bottle", "milk bottle", "conditioner bottle", "lotion bottle", "soap bottle", "cleaning bottle", "hdpe"],
    result: {
      itemName: "HDPE plastic bottle (#2)",
      materialsDetected: ["HDPE plastic", "PP cap", "Label adhesive", "Product residue"],
      disposalCategory: "Recycle",
      confidence: 95,
      actionSteps: [
        "Empty the bottle completely and rinse out sticky product.",
        "Remove the pump or spray trigger — those go in general waste.",
        "Leave the cap on and squash the bottle to save space.",
        "Put it loose in the recycling bin, never bagged.",
      ],
      commonMistake:
        "Don't recycle bottles full of product — leftover shampoo or detergent contaminates the plastic and the paper in the bin.",
      upcycleIdea:
        "Buy refill pouches or a large refill bottle and decant into a durable pump dispenser at home.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["yogurt", "yoghurt", "curd tub", "ice cream tub", "takeaway container", "food container", "plastic tub", "tupperware", "margarine tub"],
    result: {
      itemName: "Rigid plastic food tub (PP #5)",
      materialsDetected: ["Polypropylene", "PE lid", "Food residue", "Paper label"],
      disposalCategory: "Recycle",
      confidence: 92,
      actionSteps: [
        "Scrape out all food and rinse the tub until it no longer smells.",
        "Separate the lid if it is a different plastic and check local rules.",
        "Leave it un-nested so sorting machines can see each item.",
        "Put it loose in the recycling bin; compost food scraps separately.",
      ],
      commonMistake:
        "Don't recycle greasy, unwashed tubs — food residue is the number-one reason plastic loads get rejected.",
      upcycleIdea:
        "Reuse sturdy tubs for leftovers, small hardware or seed starting before recycling them.",
      co2SavedKg: 0.06,
    },
  },
  {
    keywords: ["plastic lid", "bottle cap", "jar lid", "plastic cap", "lids"],
    result: {
      itemName: "Plastic bottle cap / lid",
      materialsDetected: ["PP / HDPE plastic", "Silicone seal (some)"],
      disposalCategory: "Recycle",
      confidence: 85,
      actionSteps: [
        "Rinse off any sticky drink or food residue.",
        "Leave caps screwed onto their bottle where the scheme allows it.",
        "Loose caps can be collected in a bigger clear bottle for drop-off.",
        "Keep metal lids separate and recycle them with metals.",
      ],
      commonMistake:
        "Don't scatter loose caps in the bin — small items fall through sorting screens and end up in landfill or waterways.",
      upcycleIdea:
        "Collect caps for a local bottle-cap mural or craft project instead of letting them go to waste.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["aluminium foil", "aluminum foil", "foil tray", "foil wrap", "tin foil", "foil"],
    result: {
      itemName: "Aluminium foil / tray",
      materialsDetected: ["Aluminium", "Food residue", "Coatings"],
      disposalCategory: "Recycle",
      confidence: 84,
      actionSteps: [
        "Rinse off food and flatten the foil into a ball about the size of a tennis ball.",
        "Small foil scraps fall through sorting screens, so always ball them up.",
        "Keep heavily food-caked foil out of recycling if it cannot be cleaned.",
        "Check whether your council takes foil with cans or at a drop-off.",
      ],
      commonMistake:
        "Don't put loose foil sheets in the bin — they blow away at landfill and jam sorting equipment.",
      upcycleIdea:
        "Reuse clean foil a few times to cover bowls, then ball it up for recycling.",
      co2SavedKg: 0.12,
    },
  },
  {
    keywords: ["soda can", "beer can", "tin can", "metal can", "steel can", "aluminium can", "aluminum can", "food can", "beverage can"],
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
    keywords: ["newspaper", "magazine", "book", "notebook", "office paper", "envelope", "paper bag", "junk mail", "catalogue", "brochure"],
    result: {
      itemName: "Paper / printed material",
      materialsDetected: ["Paper fibres", "Printing ink", "Staples / adhesive"],
      disposalCategory: "Recycle",
      confidence: 94,
      actionSteps: [
        "Keep the paper clean and dry — no food or water damage.",
        "Remove plastic wrap, CDs and thick binders first.",
        "Flatten and place loose in the recycling bin.",
        "Donate readable books and magazines instead of recycling them.",
      ],
      commonMistake:
        "Don't recycle wet, greasy or shredded paper — soiled and loose fibres clog sorting and cannot be repulped.",
      upcycleIdea:
        "Pass books and magazines to a library, school or street library before recycling them.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["cardboard", "shipping box", "packaging box", "cereal box", "corrugated", "carton box"],
    result: {
      itemName: "Cardboard packaging",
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
    keywords: ["paper towel", "kitchen roll", "tissue", "napkin", "serviette", "toilet paper", "tissue paper"],
    result: {
      itemName: "Used paper towel / tissue",
      materialsDetected: ["Short paper fibres", "Water", "Food or body residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 90,
      actionSteps: [
        "Keep clean, dry tissues aside for composting if your bin accepts them.",
        "Bag soiled tissues with general waste so they do not scatter.",
        "Never put used tissues in the paper recycling bin.",
        "For spills, use a cloth you can wash instead of disposables.",
      ],
      commonMistake:
        "Don't put used tissues or paper towels in paper recycling — short, wet, soiled fibres cannot be repulped.",
      upcycleIdea:
        "Switch to washable cloths for spills; one cloth replaces hundreds of paper towels a year.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["receipt", "till slip", "atm slip", "thermal paper"],
    result: {
      itemName: "Thermal paper receipt",
      materialsDetected: ["Thermal-coated paper", "BPA / BPS coating", "Ink"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Check whether the receipt is printed on shiny thermal paper — most are.",
        "Do not put thermal receipts in paper recycling.",
        "Place them in general waste, or compost plain uncoated paper only.",
        "Choose digital receipts at the till where possible.",
      ],
      commonMistake:
        "Don't recycle thermal receipts — the BPA coating contaminates the recycled paper pulp.",
      upcycleIdea:
        "Ask for e-receipts by email or SMS and keep a photo of important paper receipts instead.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["wet wipe", "baby wipe", "cleaning wipe", "face wipe", "antibacterial wipe"],
    result: {
      itemName: "Wet wipe",
      materialsDetected: ["Polyester / polypropylene fibres", "Water", "Cleaning agents"],
      disposalCategory: "Landfill / Trash",
      confidence: 93,
      actionSteps: [
        "Never flush wipes even if the pack says 'flushable'.",
        "Bag used wipes with general waste so they do not block drains.",
        "Keep the empty pack out of recycling unless the label says it is recyclable.",
        "Switch to washable cloths for cleaning and makeup removal.",
      ],
      commonMistake:
        "Flushing wipes is the top cause of fatbergs and sewage overflows — they do not break down like toilet paper.",
      upcycleIdea:
        "Cut old cotton t-shirts into reusable cleaning cloths to replace single-use wipes.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["milk pouch", "milk sachet", "shampoo sachet", "detergent sachet", "ketchup sachet", "sauce sachet", "sachet"],
    result: {
      itemName: "Multi-layer sachet / pouch",
      materialsDetected: ["LDPE / PET laminate", "Aluminium coating", "Product residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Empty and rinse the sachet so it does not leak or smell.",
        "Check for a local 'flexible plastic' or sachet collection scheme.",
        "If none exists, put it in general waste — never curbside recycling.",
        "Prefer large refill packs over single-serve sachets to cut volume.",
      ],
      commonMistake:
        "Don't put sachets in plastic recycling — the bonded layers cannot be separated by normal recyclers.",
      upcycleIdea:
        "Buy a large refill and decant into small reusable bottles instead of buying single-serve sachets.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["chip bag", "crisp packet", "snack bag", "pouch", "multi-layer", "energy bar wrapper", "chocolate wrapper", "biscuit wrapper"],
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

  // -------------------------------------------------------------------------
  // Soft plastics and foams
  // -------------------------------------------------------------------------
  {
    keywords: ["plastic bag", "carrier bag", "cling film", "shrink wrap", "bubble wrap", "plastic film", "plastic wrap", "bread bag", "grocery bag"],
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
    keywords: ["styrofoam", "polystyrene", "foam cup", "foam box", "packing peanuts", "thermocol", "foam packaging"],
    result: {
      itemName: "Expanded polystyrene foam",
      materialsDetected: ["EPS / Styrofoam", "Air", "Food residue"],
      disposalCategory: "Landfill / Trash",
      confidence: 89,
      actionSteps: [
        "Empty out food and liquid, then bag the foam so it does not blow away.",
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

  // -------------------------------------------------------------------------
  // Ceramics, glassware and other non-container glass
  // -------------------------------------------------------------------------
  {
    keywords: ["ceramic", "mug", "pottery", "mirror", "window glass", "drinking glass", "pyrex", "crockery", "porcelain", "broken glass", "tumbler"],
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

  // -------------------------------------------------------------------------
  // Organics
  // -------------------------------------------------------------------------
  {
    keywords: ["banana peel", "vegetable peel", "fruit peel", "food scrap", "vegetable", "fruit", "leftover", "food waste", "kitchen scrap", "bread", "rice", "curry"],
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
    keywords: ["tea bag", "tea leaves", "used tea"],
    result: {
      itemName: "Used tea bag / tea leaves",
      materialsDetected: ["Tea leaves", "Paper or plastic mesh bag", "Staple / string"],
      disposalCategory: "Compost",
      confidence: 88,
      actionSteps: [
        "Check the bag: plastic mesh or 'silky' bags are not compostable.",
        "Tear open paper bags and compost the leaves; bin plastic mesh bags.",
        "Remove staples, tags and strings before composting.",
        "Add tea leaves to compost or use them as a gentle plant feed.",
      ],
      commonMistake:
        "Don't assume every tea bag is compostable — many modern mesh bags are polypropylene and never break down.",
      upcycleIdea:
        "Use cooled tea leaves as a nitrogen-rich compost additive or a light mulch around acid-loving plants.",
      co2SavedKg: 0.05,
    },
  },
  {
    keywords: ["coffee ground", "coffee pod", "used coffee"],
    result: {
      itemName: "Used coffee grounds / pod",
      materialsDetected: ["Coffee grounds", "Paper filter", "Plastic or aluminium pod"],
      disposalCategory: "Compost",
      confidence: 90,
      actionSteps: [
        "Compost loose grounds and paper filters — they are nitrogen-rich.",
        "Check whether pods are plastic or aluminium and use the maker's take-back.",
        "Never put plastic or aluminium pods in home compost.",
        "Keep grounds covered so they do not go mouldy before composting.",
      ],
      commonMistake:
        "Don't compost single-use plastic pods — only the coffee inside breaks down, leaving persistent plastic behind.",
      upcycleIdea:
        "Use cooled grounds as a compost booster or a mild natural abrasive for scrubbing pots.",
      co2SavedKg: 0.06,
    },
  },
  {
    keywords: ["egg shell", "eggshell"],
    result: {
      itemName: "Eggshells",
      materialsDetected: ["Calcium carbonate", "Membrane", "Trace protein"],
      disposalCategory: "Compost",
      confidence: 96,
      actionSteps: [
        "Crush shells so they break down faster in the compost.",
        "Add them to a home compost bin or municipal food-waste caddy.",
        "Rinse off raw egg residue if you are storing them before composting.",
        "Balance with greens; shells are a slow-release calcium source.",
      ],
      commonMistake:
        "Don't put whole shells in the bin unbroken — they take years to break down and attract pests if food clings.",
      upcycleIdea:
        "Crush and scatter shells around plants to deter slugs and add calcium to the soil.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["bone", "meat", "chicken", "fish", "dairy", "cheese", "milk"],
    result: {
      itemName: "Meat, fish, bones or dairy",
      materialsDetected: ["Protein / fat", "Bone", "Water"],
      disposalCategory: "Compost",
      confidence: 84,
      actionSteps: [
        "Check whether your council accepts meat and dairy in the food-waste bin.",
        "If home composting, avoid meat, bones and dairy — they attract pests.",
        "Wrap smelly waste tightly if it must go to general waste.",
        "Never pour fats or oils down the sink — they cause fatbergs.",
      ],
      commonMistake:
        "Don't add meat, bones or dairy to a small home compost bin — they rot slowly, smell and attract rodents.",
      upcycleIdea:
        "Make stock from bones and vegetable trimmings before composting the remains.",
      co2SavedKg: 0.5,
    },
  },
  {
    keywords: ["garden waste", "leaves", "grass clipping", "plant trimming", "flower", "hedge", "twig", "branch"],
    result: {
      itemName: "Garden / plant waste",
      materialsDetected: ["Plant fibres", "Water", "Soil"],
      disposalCategory: "Compost",
      confidence: 95,
      actionSteps: [
        "Remove plastic pots, ties and decorations from the green waste.",
        "Chop thick branches so they break down faster.",
        "Add to a green-waste bin or home compost in thin layers.",
        "Keep invasive weeds out of compost unless they are fully dried.",
      ],
      commonMistake:
        "Don't put plastic bags, pots or string in green waste — they contaminate the compost that farmers use.",
      upcycleIdea:
        "Shred prunings for mulch or build a simple leaf-mould pile for free soil conditioner.",
      co2SavedKg: 0.2,
    },
  },
  {
    keywords: ["coconut shell", "coconut"],
    result: {
      itemName: "Coconut shell",
      materialsDetected: ["Lignin", "Cellulose", "Coir fibre"],
      disposalCategory: "Compost",
      confidence: 90,
      actionSteps: [
        "Scrape out the flesh and drink or compost it.",
        "Break or crush the shell into smaller pieces for faster composting.",
        "Add shells to a compost pile or municipal green waste.",
        "Keep the coir fibre out of plastic recycling.",
      ],
      commonMistake:
        "Don't put whole coconut shells in general waste — they take years to decompose and are easily composted instead.",
      upcycleIdea:
        "Use half shells as seedling pots, bird feeders or natural craft bowls.",
      co2SavedKg: 0.08,
    },
  },
  {
    keywords: ["cooking oil", "used oil", "frying oil", "grease", "ghee"],
    result: {
      itemName: "Used cooking oil",
      materialsDetected: ["Triglycerides", "Free fatty acids", "Water"],
      disposalCategory: "Special Drop-Off",
      confidence: 94,
      actionSteps: [
        "Let the oil cool completely before handling it.",
        "Pour it into a sealed container — never down the sink or drain.",
        "Take it to a used-oil collection point or a biodiesel recycler.",
        "Small amounts can be absorbed in newspaper and binned, never poured.",
      ],
      commonMistake:
        "Never pour oil down the drain — it solidifies, blocks pipes and causes fatbergs and sewer overflows.",
      upcycleIdea:
        "Filter and reuse frying oil once or twice, then donate it to a biodiesel or soap-making scheme.",
      co2SavedKg: 0.4,
    },
  },
  {
    keywords: ["pet waste", "dog poop", "cat litter", "animal waste"],
    result: {
      itemName: "Pet waste / litter",
      materialsDetected: ["Organic matter", "Pathogens", "Clay / silica litter"],
      disposalCategory: "Landfill / Trash",
      confidence: 92,
      actionSteps: [
        "Bag pet waste and used litter securely before binning.",
        "Never put pet waste in a home compost or green-waste bin.",
        "Do not flush litter or waste down the toilet.",
        "Use a dedicated pet-waste bin or general waste bin.",
      ],
      commonMistake:
        "Don't compost pet waste — it carries pathogens that can spread to food crops and waterways.",
      upcycleIdea:
        "Use biodegradable pickup bags and scoop litter daily to reduce odour and waste volume.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["cigarette", "cigarette butt", "cigar", "tobacco"],
    result: {
      itemName: "Cigarette butt",
      materialsDetected: ["Cellulose acetate filter", "Paper", "Tobacco residue", "Ash"],
      disposalCategory: "Landfill / Trash",
      confidence: 95,
      actionSteps: [
        "Make sure the butt is fully out and cold before binning it.",
        "Never flick butts onto the street or into drains — they reach waterways.",
        "Put it in a general-waste bin or a pocket ashtray.",
        "Do not put cigarette waste in recycling or compost.",
      ],
      commonMistake:
        "Cigarette filters are plastic, not paper — they persist for years and leach nicotine into water.",
      upcycleIdea:
        "Carry a pocket ashtray and consider a quit programme to cut both litter and health costs.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["chewing gum", "gum"],
    result: {
      itemName: "Chewing gum",
      materialsDetected: ["Synthetic gum base", "Sweeteners", "Flavourings"],
      disposalCategory: "Landfill / Trash",
      confidence: 94,
      actionSteps: [
        "Wrap the gum in a tissue or paper before binning it.",
        "Never spit gum on the street, pavement or into drains.",
        "Put the wrapped gum in a general-waste bin.",
        "Choose sugar-free gum in plastic-free packaging where possible.",
      ],
      commonMistake:
        "Don't spit gum on the ground — it is a synthetic plastic that sticks to shoes, wildlife and drains for years.",
      upcycleIdea:
        "Keep a small tin for spent gum until you reach a bin, and prefer plastic-free gum brands.",
      co2SavedKg: 0.01,
    },
  },
  {
    keywords: ["ash", "charcoal", "coal", "fireplace", "barbecue"],
    result: {
      itemName: "Cooled ash / charcoal",
      materialsDetected: ["Carbon", "Minerals", "Trace heavy metals (treated wood)"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Make sure the ash is completely cold — wait at least 48 hours.",
        "Bag it securely so it does not blow around.",
        "Small amounts of plain wood ash can go in compost; treated or charcoal ash should be binned.",
        "Never put hot ash in any bin — it can start a fire.",
      ],
      commonMistake:
        "Don't bin hot ash or pour it into a plastic bin — residual heat melts bins and starts fires.",
      upcycleIdea:
        "Use a little plain wood ash as a garden soil amendment if your soil is acidic.",
      co2SavedKg: 0.01,
    },
  },

  // -------------------------------------------------------------------------
  // Sanitary, personal care and sharps
  // -------------------------------------------------------------------------
  {
    keywords: ["sanitary pad", "sanitary napkin", "tampon", "menstrual", "panty liner"],
    result: {
      itemName: "Sanitary pad / tampon",
      materialsDetected: ["Cotton / SAP gel", "Plastic backing", "Adhesive"],
      disposalCategory: "Landfill / Trash",
      confidence: 97,
      actionSteps: [
        "Wrap the used item in its wrapper, paper or a bag.",
        "Place it in general waste — never flush pads or tampons.",
        "Do not put them in recycling or compost bins.",
        "Keep a small lidded bin in the bathroom for discreet disposal.",
      ],
      commonMistake:
        "Flushing pads and tampons blocks toilets and sewers — they do not break down like toilet paper.",
      upcycleIdea:
        "Consider a menstrual cup or reusable pads to cut thousands of disposables over their lifetime.",
      co2SavedKg: 0.04,
    },
  },
  {
    keywords: ["diaper", "nappy", "pull-up", "baby wipe"],
    result: {
      itemName: "Disposable diaper / nappy",
      materialsDetected: ["SAP gel", "Plastic film", "Fluff pulp", "Faeces"],
      disposalCategory: "Landfill / Trash",
      confidence: 97,
      actionSteps: [
        "Empty solids into the toilet where possible, then wrap the diaper.",
        "Bag it tightly and place it in general waste.",
        "Never put diapers in recycling or compost bins.",
        "Use a lidded nappy bin to control odour and pests.",
      ],
      commonMistake:
        "Don't flush diapers or wipes — they cause the worst sewer blockages and are not designed to break down.",
      upcycleIdea:
        "Use reusable cloth nappies for part of the day to cut disposable-nappy volume dramatically.",
      co2SavedKg: 0.1,
    },
  },
  {
    keywords: ["face mask", "surgical mask", "n95", "glove", "latex glove", "nitrile glove", "ppe"],
    result: {
      itemName: "Mask / disposable gloves",
      materialsDetected: ["Polypropylene", "Elastic", "Nitrile / latex"],
      disposalCategory: "Landfill / Trash",
      confidence: 95,
      actionSteps: [
        "Remove masks and gloves by the straps without touching the outer surface.",
        "Bag them and place in general waste — never recycling.",
        "Do not drop them on the street or in open drains.",
        "Wash your hands after handling used PPE.",
      ],
      commonMistake:
        "Don't put masks or gloves in recycling — they tangle sorting equipment and are a biohazard risk.",
      upcycleIdea:
        "Choose reusable cloth masks for everyday use and reserve disposable PPE for clinical settings.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["cotton bud", "ear swab", "q-tip", "cotton swab"],
    result: {
      itemName: "Cotton bud / ear swab",
      materialsDetected: ["Plastic stick", "Cotton tips", "Body wax"],
      disposalCategory: "Landfill / Trash",
      confidence: 94,
      actionSteps: [
        "Never flush cotton buds — they pass through filters into rivers and oceans.",
        "Bag used buds and place them in general waste.",
        "Choose paper-stem buds if you must use them.",
        "Do not use buds inside the ear canal — it is unsafe.",
      ],
      commonMistake:
        "Flushing cotton buds is a major source of beach litter and sewer blockages — always bin them.",
      upcycleIdea:
        "Switch to a reusable ear-cleaning tool or a washable cloth for makeup touch-ups.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["razor", "blade", "shaving razor", "razor blade", "sharps"],
    result: {
      itemName: "Razor / blade (sharp)",
      materialsDetected: ["Steel blade", "Plastic handle", "Lubricating strip"],
      disposalCategory: "Landfill / Trash",
      confidence: 90,
      actionSteps: [
        "Wrap the blade in thick paper or cardboard and tape it shut.",
        "Label the bundle 'sharp' if your collector allows marked waste.",
        "Place it in general waste — never loose in a recycling bag.",
        "Collect used blades in a rigid tin for safer disposal.",
      ],
      commonMistake:
        "Don't drop loose blades or razors in the bin — they injure waste workers and puncture collection bags.",
      upcycleIdea:
        "Use a safety razor with replaceable blades to cut disposable-razor plastic waste sharply.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["pen", "marker", "highlighter", "ballpoint", "felt tip"],
    result: {
      itemName: "Pen / marker",
      materialsDetected: ["Polystyrene / PP body", "Ink", "Metal tip", "Cap"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Check for a stationery or pen take-back scheme at schools or offices.",
        "If none exists, place the pen in general waste.",
        "Do not put pens in paper or plastic recycling.",
        "Remove and recycle metal parts where a scheme accepts them.",
      ],
      commonMistake:
        "Don't put pens in plastic recycling — mixed plastics, ink and metal make them hard to reprocess.",
      upcycleIdea:
        "Use refillable pens and replace ink refills instead of buying new pens.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["toothbrush", "toothpaste tube", "dental floss", "mouthwash"],
    result: {
      itemName: "Dental care item",
      materialsDetected: ["Mixed plastic", "Nylon bristles", "Aluminium / plastic tube"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Let the toothpaste tube empty fully before binning it.",
        "Check for a oral-care take-back scheme — some brands recycle brushes and tubes.",
        "Otherwise place the item in general waste.",
        "Never put toothpaste tubes in plastic recycling.",
      ],
      commonMistake:
        "Don't put toothpaste tubes in plastic recycling — they are multi-layer with a plastic or aluminium barrier.",
      upcycleIdea:
        "Switch to a bamboo toothbrush and toothpaste tablets to cut plastic dental waste.",
      co2SavedKg: 0.02,
    },
  },
  {
    keywords: ["cosmetic", "makeup", "lipstick", "mascara", "foundation", "compact powder", "eyeliner"],
    result: {
      itemName: "Cosmetic / makeup packaging",
      materialsDetected: ["Mixed plastic", "Metal mirror", "Residual product", "Cardboard"],
      disposalCategory: "Landfill / Trash",
      confidence: 85,
      actionSteps: [
        "Scrape out leftover product and wipe the container clean.",
        "Check for a beauty take-back scheme for empties.",
        "Separate cardboard outer boxes for paper recycling.",
        "If no scheme exists, place the mixed packaging in general waste.",
      ],
      commonMistake:
        "Don't put makeup packaging in plastic recycling — mirrors, pumps and mixed materials contaminate the stream.",
      upcycleIdea:
        "Clean and reuse sturdy compacts or jars for travel storage, and choose refillable palettes.",
      co2SavedKg: 0.03,
    },
  },
  {
    keywords: ["phone case", "mobile cover", "silicone case", "back cover"],
    result: {
      itemName: "Phone case / cover",
      materialsDetected: ["TPU / silicone", "Polycarbonate", "Magnets (some)"],
      disposalCategory: "Landfill / Trash",
      confidence: 86,
      actionSteps: [
        "Wipe off dirt and check for a phone-case take-back scheme.",
        "Remove any magnets, metal plates or card holders first.",
        "If no scheme exists, place it in general waste.",
        "Do not put silicone or TPU cases in curbside plastic recycling.",
      ],
      commonMistake:
        "Don't bin a case that still fits a family member's phone — passing it on avoids new plastic entirely.",
      upcycleIdea:
        "Keep the previous case as a spare or donate it to a refurbisher instead of buying a new one.",
      co2SavedKg: 0.05,
    },
  },

  // -------------------------------------------------------------------------
  // Textiles, footwear and bulky goods
  // -------------------------------------------------------------------------
  {
    keywords: ["clothes", "clothing", "shirt", "t-shirt", "trouser", "jeans", "jacket", "sweater", "textile", "fabric", "dress", "saree", "kurta"],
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
    keywords: ["shoe", "sneaker", "sandal", "slipper", "boot", "footwear", "chappal"],
    result: {
      itemName: "Worn footwear",
      materialsDetected: ["Leather / synthetic upper", "Rubber sole", "Foam", "Adhesive"],
      disposalCategory: "Special Drop-Off",
      confidence: 90,
      actionSteps: [
        "Brush off dirt and check whether the pair can be repaired or resoled.",
        "Keep pairs together and bag them for a shoe bank or charity.",
        "Donate wearable shoes; send badly worn pairs to a footwear recycler.",
        "Do not put shoes in curbside recycling.",
      ],
      commonMistake:
        "Don't bin repairable shoes — a simple resole or clean often gives them years more use.",
      upcycleIdea:
        "Use worn-out shoes as planters or donate them to a recycler that turns soles into playground surfacing.",
      co2SavedKg: 1.5,
    },
  },
  {
    keywords: ["furniture", "sofa", "couch", "chair", "table", "desk", "wardrobe", "cupboard", "bed frame", "shelf"],
    result: {
      itemName: "Furniture / bulky household item",
      materialsDetected: ["Wood / MDF", "Metal fixings", "Foam", "Fabric"],
      disposalCategory: "Special Drop-Off",
      confidence: 88,
      actionSteps: [
        "Check whether it can be repaired, reupholstered or donated first.",
        "Book a bulky-waste pickup or take it to a household waste centre.",
        "Remove glass, mirrors and loose cushions before transport.",
        "Never dump furniture on the street or in a park.",
      ],
      commonMistake:
        "Don't leave furniture on the pavement — it is fly-tipping, blocks access and gets spoiled by rain.",
      upcycleIdea:
        "Repaint or reupholster a sturdy piece, or donate it to a community reuse project.",
      co2SavedKg: 15,
    },
  },
  {
    keywords: ["mattress", "bed", "pillow", "duvet", "quilt", "blanket"],
    result: {
      itemName: "Mattress / bedding",
      materialsDetected: ["Foam / springs", "Fabric", "Polyester filling"],
      disposalCategory: "Special Drop-Off",
      confidence: 87,
      actionSteps: [
        "Check for a mattress or bedding take-back scheme or charity.",
        "Book a bulky-waste collection if you cannot transport it.",
        "Keep it dry and bagged until collection to prevent mould.",
        "Never dump bedding or mattresses on the street.",
      ],
      commonMistake:
        "Don't put mattresses in a skip without checking — many contain recyclable springs and foam that need separation.",
      upcycleIdea:
        "Donate clean bedding to animal shelters, and use old pillows as garden kneelers.",
      co2SavedKg: 8,
    },
  },
  {
    keywords: ["carpet", "rug", "curtain", "blind", "upholstery"],
    result: {
      itemName: "Carpet / curtain / upholstery",
      materialsDetected: ["Synthetic or wool fibres", "Latex backing", "Metal hooks"],
      disposalCategory: "Special Drop-Off",
      confidence: 85,
      actionSteps: [
        "Roll carpets tightly and tie them for transport.",
        "Remove metal hooks, rings and rods before disposal.",
        "Check for a textile or carpet recycler or a bulky-waste pickup.",
        "Donate clean curtains and rugs if they are still usable.",
      ],
      commonMistake:
        "Don't put carpets or curtains in curbside recycling — long fibres wrap around sorting machinery.",
      upcycleIdea:
        "Cut worn textiles into garage rags, pet bedding or a draft excluder.",
      co2SavedKg: 3,
    },
  },
  {
    keywords: ["umbrella", "parasol"],
    result: {
      itemName: "Broken umbrella",
      materialsDetected: ["Metal ribs", "Polyester canopy", "Plastic handle"],
      disposalCategory: "Special Drop-Off",
      confidence: 82,
      actionSteps: [
        "Check whether a local repair shop can replace a rib or the canopy.",
        "If beyond repair, separate the metal frame for scrap where accepted.",
        "Bag the fabric with general waste.",
        "Never leave broken umbrellas on the street or in drains.",
      ],
      commonMistake:
        "Don't bin a whole umbrella as one lump — the metal frame is recyclable and the fabric is not.",
      upcycleIdea:
        "Repurpose the waterproof canopy into a tote bag or garden cover, and keep the handle for a walking stick.",
      co2SavedKg: 0.5,
    },
  },
  {
    keywords: ["helmet", "hard hat", "bike helmet"],
    result: {
      itemName: "Damaged helmet",
      materialsDetected: ["EPS foam", "Polycarbonate shell", "Nylon straps"],
      disposalCategory: "Landfill / Trash",
      confidence: 88,
      actionSteps: [
        "Retire any helmet that has taken an impact — the foam may be cracked.",
        "Cut the straps so it cannot be reused unsafely.",
        "Check for a helmet take-back scheme; otherwise bin it.",
        "Keep the shell out of plastic recycling.",
      ],
      commonMistake:
        "Don't reuse or donate a crash-damaged helmet — hidden foam damage means it will not protect the next wearer.",
      upcycleIdea:
        "Use retired helmets as planters or birdhouses after removing the straps.",
      co2SavedKg: 0.6,
    },
  },
  {
    keywords: ["toy", "doll", "lego", "puzzle", "board game", "stuffed animal", "teddy"],
    result: {
      itemName: "Toy / game",
      materialsDetected: ["Mixed plastic", "Fabric filling", "Batteries (some)", "Cardboard"],
      disposalCategory: "Special Drop-Off",
      confidence: 84,
      actionSteps: [
        "Remove and tape any batteries before disposing of the toy.",
        "Clean washable soft toys and donate usable items.",
        "Check for a toy library or school donation scheme.",
        "If broken, put mixed-material toys in general waste — not recycling.",
      ],
      commonMistake:
        "Don't bin working toys or games — donation keeps them in use and out of landfill.",
      upcycleIdea:
        "Set up a toy swap with neighbours or donate to a children's charity.",
      co2SavedKg: 1,
    },
  },
  {
    keywords: ["wood", "timber", "plank", "pallet", "log", "tree branch"],
    result: {
      itemName: "Wood / timber offcut",
      materialsDetected: ["Wood", "Nails / screws", "Paint or varnish (some)"],
      disposalCategory: "Special Drop-Off",
      confidence: 82,
      actionSteps: [
        "Remove nails, screws and metal fixings before disposal.",
        "Keep treated or painted wood separate from untreated timber.",
        "Take untreated wood to a green-waste or timber recycler.",
        "Never burn painted or treated wood — it releases toxic fumes.",
      ],
      commonMistake:
        "Don't burn painted, varnished or treated wood in a home fire or garden — the smoke is toxic.",
      upcycleIdea:
        "Use clean offcuts for small repairs, garden borders or a DIY compost bin.",
      co2SavedKg: 1.2,
    },
  },

  // -------------------------------------------------------------------------
  // Mixed / scrap
  // -------------------------------------------------------------------------
  {
    keywords: ["metal scrap", "scrap metal", "iron", "steel", "copper wire", "brass", "nut", "bolt", "hardware"],
    result: {
      itemName: "Metal scrap",
      materialsDetected: ["Iron / steel / copper", "Rust", "Paint / coating"],
      disposalCategory: "Recycle",
      confidence: 84,
      actionSteps: [
        "Sort ferrous and non-ferrous metals where your centre asks for it.",
        "Remove plastic, wood and rubber attachments.",
        "Take large scrap to a metal recycler or scrap dealer.",
        "Handle sharp edges with gloves and keep small parts contained.",
      ],
      commonMistake:
        "Don't put mixed metal-and-plastic items in curbside recycling — separate the metal first.",
      upcycleIdea:
        "Save small metal offcuts for repairs or a community maker space before scrapping them.",
      co2SavedKg: 0.8,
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

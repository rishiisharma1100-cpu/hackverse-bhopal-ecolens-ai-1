import type { SamplePreset } from "../types/waste";

/**
 * 1-click demo presets. Thumbnails are inline SVG data-URLs, so the entire
 * demo (images included) works with no network connection and no uploads.
 */
const svg = (markup: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;

const pizzaThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="pbox" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e7b558"/><stop offset="1" stop-color="#c98b2e"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#pbg)"/>
  <circle cx="332" cy="50" r="82" fill="#f59e0b" opacity="0.10"/>
  <g transform="translate(58 62)">
    <path d="M14 30 L150 8 L288 34 L276 152 L150 176 L22 150 Z" fill="#a16207" opacity="0.35"/>
    <path d="M10 24 L150 2 L284 28 L272 146 L150 170 L18 144 Z" fill="url(#pbox)"/>
    <path d="M10 24 L150 2 L150 170 L18 144 Z" fill="#f3c96b"/>
    <ellipse cx="120" cy="92" rx="30" ry="18" fill="#a16207" opacity="0.45"/>
    <ellipse cx="205" cy="118" rx="22" ry="13" fill="#a16207" opacity="0.35"/>
    <ellipse cx="185" cy="62" rx="16" ry="9" fill="#a16207" opacity="0.3"/>
    <path d="M118 96 L206 70 L244 118 L166 148 Z" fill="#f97316"/>
    <path d="M118 96 L206 70 L244 118 L166 148 Z" fill="#fbbf24" opacity="0.45"/>
    <circle cx="168" cy="102" r="8" fill="#b91c1c"/>
    <circle cx="196" cy="118" r="7" fill="#b91c1c"/>
    <circle cx="186" cy="92" r="6" fill="#b91c1c"/>
  </g>
</svg>`);

const cupThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="cup" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e2e8f0"/><stop offset="0.55" stop-color="#f8fafc"/><stop offset="1" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="sleeve" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#92400e"/><stop offset="0.5" stop-color="#b45309"/><stop offset="1" stop-color="#78350f"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#cbg)"/>
  <circle cx="86" cy="60" r="80" fill="#38bdf8" opacity="0.08"/>
  <g stroke="#94a3b8" stroke-width="4" stroke-linecap="round" opacity="0.45" fill="none">
    <path d="M178 46 q10 -12 0 -24"/>
    <path d="M200 42 q10 -12 0 -24"/>
    <path d="M222 46 q10 -12 0 -24"/>
  </g>
  <path d="M150 92 L250 92 L236 228 Q235 240 223 240 L177 240 Q165 240 164 228 Z" fill="url(#cup)"/>
  <path d="M158 128 L242 128 L236 186 L164 186 Z" fill="url(#sleeve)"/>
  <path d="M161 145 L239 145 M163 163 L237 163" stroke="#fbbf24" stroke-width="3" opacity="0.35"/>
  <rect x="136" y="74" width="128" height="24" rx="11" fill="#334155"/>
  <rect x="136" y="74" width="128" height="9" rx="4.5" fill="#475569"/>
  <path d="M164 210 L236 210" stroke="#94a3b8" stroke-width="3" opacity="0.25"/>
</svg>`);

const chargerThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="ebg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#111827"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#ebg)"/>
  <circle cx="318" cy="212" r="86" fill="#f59e0b" opacity="0.09"/>
  <path d="M112 62 C 60 120, 210 130, 168 196 C 150 226, 210 224, 246 210"
        fill="none" stroke="#1e293b" stroke-width="22" stroke-linecap="round"/>
  <path d="M112 62 C 60 120, 210 130, 168 196 C 150 226, 210 224, 246 210"
        fill="none" stroke="#475569" stroke-width="12" stroke-linecap="round"/>
  <path d="M112 62 C 60 120, 210 130, 168 196 C 150 226, 210 224, 246 210"
        fill="none" stroke="#64748b" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 14"/>
  <rect x="96" y="40" width="44" height="34" rx="8" fill="#94a3b8" transform="rotate(-12 118 57)"/>
  <rect x="108" y="30" width="20" height="12" rx="4" fill="#cbd5e1" transform="rotate(-12 118 36)"/>
  <g transform="rotate(16 250 214)">
    <rect x="240" y="196" width="34" height="34" rx="7" fill="#334155"/>
    <path d="M246 200 L256 200 M246 206 L262 206" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
    <circle cx="252" cy="220" r="3" fill="#fbbf24"/>
  </g>
  <g transform="translate(272 60)">
    <circle cx="26" cy="26" r="26" fill="#f59e0b" opacity="0.16"/>
    <path d="M30 8 L14 32 L27 32 L22 48 L42 24 L29 24 Z" fill="#fbbf24"/>
  </g>
</svg>`);

const aerosolThumb = svg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 280">
  <defs>
    <linearGradient id="abg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1c1917"/>
    </linearGradient>
    <linearGradient id="can" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#94a3b8"/><stop offset="0.45" stop-color="#f1f5f9"/><stop offset="1" stop-color="#64748b"/>
    </linearGradient>
  </defs>
  <rect width="400" height="280" rx="20" fill="url(#abg)"/>
  <circle cx="310" cy="60" r="76" fill="#f59e0b" opacity="0.10"/>
  <ellipse cx="200" cy="240" rx="64" ry="10" fill="#000000" opacity="0.35"/>
  <rect x="164" y="66" width="72" height="26" rx="8" fill="#334155"/>
  <rect x="176" y="58" width="48" height="12" rx="5" fill="#64748b"/>
  <path d="M158 96 L242 96 L246 226 Q246 236 236 236 L164 236 Q154 236 154 226 Z" fill="url(#can)"/>
  <rect x="158" y="126" width="84" height="74" fill="#0f766e"/>
  <path d="M182 148 L210 148 L196 166 L208 166 L180 188 L190 168 L178 168 Z" fill="#fbbf24"/>
  <g fill="#e2e8f0" opacity="0.8">
    <circle cx="258" cy="86" r="3"/><circle cx="272" cy="74" r="2.5"/><circle cx="285" cy="88" r="2"/>
    <circle cx="266" cy="98" r="2"/><circle cx="292" cy="72" r="2.5"/>
  </g>
  <path d="M154 108 L246 108" stroke="#94a3b8" stroke-width="2" opacity="0.4"/>
</svg>`);

export const samplePresets: SamplePreset[] = [
  {
    id: "greasy-pizza-box",
    label: "Greasy pizza box",
    tagline: "Compost vs recycle",
    prompt:
      "A takeaway pizza box: cardboard soaked with grease and cheese on the bottom, with a clean dry lid.",
    thumbnail: pizzaThumb,
    fallback: {
      itemName: "Greasy pizza box",
      materialsDetected: ["Cardboard", "Food grease", "Cheese residue"],
      disposalCategory: "Compost",
      confidence: 96,
      actionSteps: [
        "Tear off the clean, dry lid and recycle that cardboard with paper.",
        "Compost the greasy bottom half, or bag it for landfill if your city has no food-waste collection.",
        "Remove plastic windows, stickers and leftover crusts before sorting.",
        "Flatten the clean piece so it takes up less space in the blue bin.",
      ],
      commonMistake:
        "Never put a whole greasy box in recycling — oil contaminates the paper pulp and can ruin an entire batch.",
      upcycleIdea:
        "Shred dry cardboard into compost 'browns', or layer it under mulch as a weed-blocking sheet in the garden.",
      co2SavedKg: 0.35,
    },
  },
  {
    id: "coffee-cup",
    label: "Coffee cup",
    tagline: "Poly-lined paper",
    prompt:
      "A used disposable takeaway coffee cup with a plastic lid, a kraft cardboard sleeve and leftover coffee inside.",
    thumbnail: cupThumb,
    fallback: {
      itemName: "Disposable coffee cup (poly-lined)",
      materialsDetected: ["Paperboard", "Polyethylene lining", "Plastic lid (PP #5)", "Kraft sleeve"],
      disposalCategory: "Landfill / Trash",
      confidence: 97,
      actionSteps: [
        "Pour out leftover liquid and let the cup dry.",
        "Snap off the lid and recycle it only if your council accepts PP #5 plastics.",
        "Tear off the cardboard sleeve and recycle it with paper.",
        "Put the cup itself in general waste — the fused plastic lining can't be separated at a paper mill.",
      ],
      commonMistake:
        "Don't 'wish-cycle' the cup into paper recycling; the plastic lining makes it non-recyclable in most systems.",
      upcycleIdea:
        "Keep a reusable cup clipped to your bag. Stuck with a disposable one? Poke drainage holes and use it as a seedling starter.",
      co2SavedKg: 0.08,
    },
  },
  {
    id: "phone-charger",
    label: "Phone charger",
    tagline: "Frayed e-waste",
    prompt:
      "A broken phone charging cable: frayed insulation near the connector, exposed copper wires, still attached to a wall adapter.",
    thumbnail: chargerThumb,
    fallback: {
      itemName: "Broken phone charger cable",
      materialsDetected: ["Copper wiring", "PVC insulation", "Aluminium shielding", "Plastic connectors"],
      disposalCategory: "E-Waste / Hazardous",
      confidence: 98,
      actionSteps: [
        "Stop using it if the insulation is cracked — exposed copper can short or spark.",
        "Coil it loosely and tape the ends so the wire can't poke through a bag.",
        "Drop it at an e-waste bin, household hazardous waste site or retailer take-back counter.",
        "Never cut the cable open to salvage copper yourself.",
      ],
      commonMistake:
        "Don't put cables in the blue bin — thin wires wrap around sorting machinery and can shut a recycling plant down.",
      upcycleIdea:
        "Buy one braided long-life cable instead of three cheap ones, and donate working spares to a repair café or school.",
      co2SavedKg: 1.4,
    },
  },
  {
    id: "aerosol-can",
    label: "Aerosol can",
    tagline: "Pressurised special",
    prompt:
      "An empty aerosol deodorant can with its plastic cap, still containing a little propellant and pressure.",
    thumbnail: aerosolThumb,
    fallback: {
      itemName: "Empty aerosol deodorant can",
      materialsDetected: ["Aluminium/steel can", "Residual propellant", "Plastic cap & nozzle"],
      disposalCategory: "Special Drop-Off",
      confidence: 92,
      actionSteps: [
        "Make sure the can is completely empty — spray until only air comes out.",
        "Remove the plastic cap and nozzle and place them in general waste.",
        "Take the empty metal can to a household hazardous waste site or a store that accepts aerosols.",
        "If your council explicitly lists empty aerosols in curbside recycling, follow their guide.",
      ],
      commonMistake:
        "Never puncture, crush or burn an aerosol can — residual propellant can explode, even when it feels empty.",
      upcycleIdea:
        "Switch to a refillable stick or roll-on to cut propellant use, and reuse the plastic cap as a tiny paint or glue dish.",
      co2SavedKg: 0.2,
    },
  },
];

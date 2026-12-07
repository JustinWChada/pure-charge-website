import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const settings = {
  brand_name: "PureCharge Climate Systems",
  logo_url: "/images/purecharge-logo.png",
  phone_primary: "+263 783 081 068",
  phone_secondary: "+263 718 242 482",
  whatsapp_number: "263783081068",
  service_area:
    "Borrowdale, Glen Lorne, Avondale, Highlands, Eastlea, Mount Pleasant, Westgate, Greendale, Newlands and greater Harare.",
  service_area_short: "Greater Harare",
  hours_note: "Available 6 days a week · Rapid local dispatch",
  footer_tagline:
    "Harare's climate specialists. Supply, installation, repairs, and ongoing care for cooler homes and workplaces.",
  footer_heading: "Need a cooler room?",
  footer_text: "Tell us what you need and we'll help you choose the right next step.",
  installation_price: "90",
  installation_note:
    "Across Harare. Includes bracket, 3m copper piping, trunking, and full commissioning.",
  popular_capacity: "12,000 BTU",
  dpo_email: "dpo@purecharge.co.zw",
  potraz_licence_number: "",
  potraz_licence_tier: "Tier 1",
  potraz_licence_issued_at: "",
  potraz_licence_expires_at: "",
  home_hero_eyebrow: "ZIMBABWE'S CLIMATE SPECIALISTS",
  home_hero_title: "Breathe easy,\nlive cool in Harare.",
  home_hero_text:
    "Premium air conditioning supply, precision installation, and ongoing care for homes and workplaces.",
  home_proof_brand: "Brand retailer",
  home_proof_installation: "$90 flat-rate installation",
  home_proof_response: "Rapid response",
  home_highlights_eyebrow: "Comfort, without the guesswork",
  home_highlights_title: "Everything your space needs to feel just right.",
  home_highlights_text:
    "From choosing the right unit to the final performance check, our Harare team takes care of the details.",
  home_highlight_1_title: "Supply & installation",
  home_highlight_1_text: "Measured, fitted, and commissioned.",
  home_highlight_2_title: "Clear, upfront prices",
  home_highlight_2_text: "Inverter units from $460.",
  home_highlight_3_title: "Support close to home",
  home_highlight_3_text: "Local coverage across Greater Harare.",
  home_services_eyebrow: "Our capabilities",
  home_services_title: "Expert climate services",
  services_intro_note:
    "One team for supply, careful installation, quick repairs, and ongoing maintenance.",
  gallery_caption:
    "Every space is different. We'll recommend the right fit after learning about yours.",
  rating_note: "Local customers, real work",
  reviews_eyebrow: "Your experience matters",
  reviews_title: "Real feedback from our customers",
  reviews_text:
    "Read what Harare customers say about our products and services, or share your own experience for our team to review.",
  reviews_form_title: "Share your experience",
  reviews_form_text:
    "Tell us about the product or service you received. We check every review before publishing it.",
  reviews_empty_text: "No customer reviews have been published yet. Yours could be the first.",
  install_eyebrow: "Professional fitment",
  pricing_disclaimer:
    "Final sizing and installation details are confirmed with our team before you proceed. TCL and Hisense prices quoted on request.",
  home_trust_1_value: "2,000+",
  home_trust_1_label: "Units installed across Harare",
  home_trust_2_value: "$90",
  home_trust_2_label: "Flat-rate standard installation",
  home_trust_3_value: "6 days",
  home_trust_3_label: "Local dispatch, Monday to Saturday",
  home_trust_4_value: "2x yearly",
  home_trust_4_label: "The service rhythm Zimbabwe's dust asks for",
  home_process_eyebrow: "How it works",
  home_process_title: "From first call to cool room, in four clear steps.",
  home_process_text:
    "No guesswork and no surprise callouts. Here is exactly how a PureCharge job runs.",
  home_process_1_title: "Tell us about the room",
  home_process_1_text:
    "Share the size, ceiling height, sun exposure, and how the space is used. A few photos help.",
  home_process_2_title: "Get a measured recommendation",
  home_process_2_text:
    "We size the inverter unit for Harare heat, then send an itemised quote before any work starts.",
  home_process_3_title: "Installation day",
  home_process_3_text:
    "Neat trunking, sealed wall penetrations, vacuum-tested lines, and a clean handover.",
  home_process_4_title: "Aftercare that lasts",
  home_process_4_text:
    "Filter guidance, a seasonal service reminder, and a local team on call when something changes.",
  home_why_eyebrow: "Why PureCharge",
  home_why_title: "Specced for Harare, not just the catalogue.",
  home_why_text:
    "Load-shedding surges, dry-season dust, and west-facing rooms all change what a unit needs. We plan for them before a single hole is drilled.",
  home_why_stat_1_value: "30–50%",
  home_why_stat_1_label: "Typical running-cost saving when moving from fixed-speed to inverter",
  home_why_stat_2_value: "1 visit",
  home_why_stat_2_label: "Sizing, supply, installation, and commissioning from one team",
  home_why_stat_3_value: "Same day",
  home_why_stat_3_label: "Emergency repair callouts across Greater Harare",
  home_pricing_eyebrow: "Equipment & installation",
  home_pricing_title: "Inverter units from $460, fitted for $90.",
  home_pricing_text:
    "Straight prices for the sizes Harare homes actually use. We confirm the right capacity before you commit.",
  home_work_eyebrow: "Recent work",
  home_work_title: "Installed neatly, cooling quietly.",
  home_work_text:
    "A sample of recent installations and service visits across Greater Harare.",
  home_tips_eyebrow: "Tips & advice",
  home_tips_title: "Practical climate guidance for Zimbabwean homes.",
  home_tips_text:
    "Short reads and videos on power surges, dust, sizing, and keeping a unit efficient.",
  home_faq_eyebrow: "Common questions",
  home_faq_title: "The things Harare customers ask us most.",
  home_faq_text: "Straight answers on sizing, costs, load shedding, and servicing.",
  home_areas_eyebrow: "Service areas",
  home_areas_title: "Harare-based, with projects across Zimbabwe.",
  home_areas_text:
    "Our daily dispatch covers Greater Harare. For installations and maintenance elsewhere in Zimbabwe, send us your location and we'll confirm scheduling.",
  tips_page_intro:
    "Buying guides, repair notes, and video walkthroughs written for Harare homes and workplaces.",
  services_brands_eyebrow: "Brands we supply",
  services_brands_title: "Inverter systems we know inside out.",
  services_brands_text:
    "We fit and service these brands every week, so the advice, parts, and aftercare are never guesswork.",
};

const pageHeaders = [
  {
    path: "/services",
    eyebrow: "Our capabilities",
    title: "Climate care that's done properly.",
    text: "From first measurement to maintenance, every step is planned for the realities of Harare's climate.",
  },
  {
    path: "/brands",
    eyebrow: "Trusted inverter brands",
    title: "Reliable cooling, from brands we trust.",
    text: "We help you compare inverter systems for quiet comfort, efficient operation, and the way your home or business runs.",
  },
  {
    path: "/pricing",
    eyebrow: "Equipment & installation",
    title: "Know the price before you choose.",
    text: "Clear inverter pricing calibrated to Harare's climate. TCL and Hisense quotations are available on request.",
  },
  {
    path: "/why-us",
    eyebrow: "Uncompromising quality",
    title: "Good cooling starts with good decisions.",
    text: "Careful equipment selection and considered installation make all the difference, year after year.",
  },
  {
    path: "/gallery",
    eyebrow: "Our recent work",
    title: "The little details make a difference.",
    text: "A look at installations and service work across homes and workplaces in Harare.",
  },
  {
    path: "/contact",
    eyebrow: "Fast response · Greater Harare",
    title: "Let's talk about your space.",
    text: "Request a quotation, ask about a product, or get in touch with our local team.",
  },
  {
    path: "/tips",
    eyebrow: "Tips & advice",
    title: "Know more, stay cooler.",
    text: "Practical guidance on sizing, load shedding, dust, and keeping your air conditioner efficient in Harare.",
  },
  {
    path: "/faqs",
    eyebrow: "Common questions",
    title: "Answers before you buy.",
    text: "The questions Harare homeowners and businesses ask us most, answered plainly.",
  },
];

const services = [
  {
    number: "01",
    label: "Fitment",
    title: "AC supply & installation",
    description:
      "Precision sizing and split-system fitting with neat trunking, sealed penetrations, vacuum testing, and electrical safety checks.",
    detail: "Standard installation is $90 per unit.",
    imageUrl: "/images/purecharge-service-residential.jpg",
    icon: "wind",
    sortOrder: 1,
  },
  {
    number: "02",
    label: "Repairs",
    title: "AC diagnostics & repairs",
    description:
      "Fast troubleshooting for refrigerant leaks, electrical faults, weak airflow, and noisy compressors.",
    detail: "Same-day emergency callouts available.",
    imageUrl: "/images/purecharge-service-commercial.jpg",
    icon: "wrench",
    sortOrder: 2,
  },
  {
    number: "03",
    label: "Longevity",
    title: "Preventative maintenance",
    description:
      "Deep coil cleaning, pressure checks, filter care, and performance testing to help your system run efficiently.",
    detail: "Scheduled plans for homes and businesses.",
    imageUrl: "/images/purecharge-service-maintenance.jpg",
    icon: "gauge",
    sortOrder: 3,
  },
];

const brands = [
  {
    name: "Electro Master",
    label: "High demand",
    description:
      "High efficiency, whisper-quiet operation, and dependable value for Harare homes and workplaces.",
    badge: "Full Inverter Tech",
    iconText: "EM",
    sortOrder: 1,
  },
  {
    name: "TCL",
    label: "Smart cooling",
    description:
      "Smart climate control with rapid turbo cooling and intelligent, generator-friendly cycling.",
    badge: "WiFi App Enabled",
    iconText: "TCL",
    sortOrder: 2,
  },
  {
    name: "Hisense",
    label: "Heavy duty",
    description:
      "Durable engineering with intelligent eco sensing and robust compressor performance.",
    badge: "Gold Fin Radiator",
    iconText: "H",
    sortOrder: 3,
  },
];

// Harare sizing schedule from the specification (500 BTU/m² baseline, $90 install).
const acUnits = [
  {
    modelName: "9,000 BTU Inverter AC",
    brand: "Electro Master",
    btuRating: 9000,
    priceUsd: 460,
    installationFee: 90,
    description: "Small bedrooms, nurseries, or private studies up to 18m².",
    features: ["Eco Inverter Saver", "Sleep Mode Quiet"],
    arModelUrl: "/models/purecharge-ac.glb",
    popular: false,
    sortOrder: 1,
  },
  {
    modelName: "12,000 BTU Standard Living Room Inverter AC",
    brand: "Electro Master",
    btuRating: 12000,
    priceUsd: 540,
    installationFee: 90,
    description: "Master bedrooms, living rooms, and suites between 18m² and 26m².",
    features: ["Fast Cooling Boost", "Solar Friendly Inverter"],
    arModelUrl: "/models/purecharge-ac.glb",
    popular: true,
    sortOrder: 2,
  },
  {
    modelName: "18,000 BTU Open Plan Inverter AC",
    brand: "Electro Master",
    btuRating: 18000,
    priceUsd: 680,
    installationFee: 90,
    description: "Open-plan living areas and offices between 26m² and 38m².",
    features: ["High Airflow Throw", "Heavy Duty Compressor"],
    arModelUrl: "/models/purecharge-ac.glb",
    popular: false,
    sortOrder: 3,
  },
  {
    modelName: "24,000 BTU Heavy Duty Inverter AC",
    brand: "Electro Master",
    btuRating: 24000,
    priceUsd: 890,
    installationFee: 90,
    description: "Larger shops, boardrooms, and open spaces between 38m² and 50m².",
    features: ["Maximum Thermal Pull", "Commercial Durability"],
    arModelUrl: "/models/purecharge-ac.glb",
    popular: false,
    sortOrder: 4,
  },
];

const portfolio = [
  {
    title: "Borrowdale Residence",
    description: "Electro Master · 12,000 BTU Inverter",
    suburb: "Borrowdale",
    serviceType: "INSTALLATION",
    mediaUrl: "/images/purecharge-service-residential.jpg",
    alt: "A finished air conditioner installation at a Harare home",
    sortOrder: 1,
  },
  {
    title: "Avondale Corporate Suites",
    description: "Commercial system · condenser installation",
    suburb: "Avondale",
    serviceType: "INSTALLATION",
    mediaUrl: "/images/purecharge-service-commercial.jpg",
    alt: "Outdoor climate system installation at a commercial property",
    sortOrder: 2,
  },
  {
    title: "Mount Pleasant Home",
    description: "Commissioning · performance checks",
    suburb: "Mount Pleasant",
    serviceType: "MAINTENANCE",
    mediaUrl: "/images/purecharge-service-maintenance.jpg",
    alt: "A technician inspecting a residential air conditioning unit",
    sortOrder: 3,
  },
];

const testimonials = [
  {
    quote:
      "Exceptional installation in Borrowdale. Neat pipework and the 12,000 BTU Electro Master is ice cold.",
    initials: "HB",
    name: "Homeowner",
    area: "Borrowdale, Harare",
    sortOrder: 1,
  },
  {
    quote: "PureCharge outfitted our Avondale offices. Prompt quotation, fair pricing, and excellent service.",
    initials: "CA",
    name: "Commercial client",
    area: "Avondale, Harare",
    sortOrder: 2,
  },
  {
    quote: "Same-day repair on our lounge split unit. Polite technicians who cleaned up thoroughly.",
    initials: "RM",
    name: "Resident",
    area: "Mount Pleasant, Harare",
    sortOrder: 3,
  },
];

const trustReasons = [
  {
    title: "Professional sizing",
    description:
      "Capacity recommendations consider sun exposure, glazing, ceiling height, and how the room is used.",
    icon: "thermometer-sun",
    sortOrder: 1,
  },
  {
    title: "Certified installation",
    description: "Careful pipe routing, secure outdoor brackets, and tidy, considered workmanship.",
    icon: "shield-check",
    sortOrder: 2,
  },
  {
    title: "Harare-wide coverage",
    description:
      "Service van dispatch across Borrowdale, Avondale, Mount Pleasant, and surrounding suburbs.",
    icon: "map-pin",
    sortOrder: 3,
  },
  {
    title: "Ongoing support",
    description: "Genuine warranty support, seasonal maintenance, and a team ready to help.",
    icon: "headset",
    sortOrder: 4,
  },
];

const faqs = [
  {
    question: "How much does it cost to install a split air conditioner in Harare?",
    answer:
      "Standard installation is $90 per unit across Greater Harare. That covers the wall bracket, up to 3m of copper piping, trunking, vacuum testing, and commissioning. Longer pipe runs, high-wall work, or additional materials are quoted before we start, so the number you accept is the number you pay.",
    category: "Costs & quotes",
    sortOrder: 1,
  },
  {
    question: "What size air conditioner do I need for my room?",
    answer:
      "As a starting point: 9,000 BTU suits rooms up to about 18m², 12,000 BTU covers 18–26m², 18,000 BTU handles 26–38m², and 24,000 BTU is for larger open spaces. West-facing rooms, high ceilings, large windows, or a room that hosts many people can need one size up. We confirm capacity from your actual room before quoting.",
    category: "Sizing",
    sortOrder: 2,
  },
  {
    question: "Why does my AC trip the breaker when ZESA power returns after load shedding?",
    answer:
      "Power restoration often arrives with a voltage spike, and a compressor that starts under that spike can pull a heavy surge. A tired start capacitor, loose terminal, or failing compressor makes it worse. We test the starting circuit, check the supply, and can fit surge protection so the unit starts safely when power comes back.",
    category: "Power & load shedding",
    sortOrder: 3,
  },
  {
    question: "How often should I service my air conditioner in Harare?",
    answer:
      "Twice a year works well for most Harare homes: once before the hot season and once after the dry, dusty months. Filters need rinsing more often, sometimes monthly. Regular servicing keeps airflow strong, protects the compressor, and catches small gas or electrical issues before they become expensive.",
    category: "Maintenance",
    sortOrder: 4,
  },
  {
    question: "Why is my AC running but not cooling?",
    answer:
      "The usual causes are blocked filters, a dirty outdoor condenser, low refrigerant from a leak, or a unit that is too small for the room. Dust and load-shedding voltage damage make all of these more common in Harare. A diagnostic visit identifies which one you're dealing with before any parts are replaced.",
    category: "Repairs",
    sortOrder: 5,
  },
  {
    question: "Is an inverter AC worth it in Zimbabwe?",
    answer:
      "Yes, especially here. An inverter unit ramps up gently instead of switching on hard, so it draws less power, runs quieter, and copes better with unstable voltage. For most homes the lower running cost and gentler compressor wear pay back the price difference over a few seasons.",
    category: "Brands & buying",
    sortOrder: 6,
  },
  {
    question: "Which air conditioner brand is best for Zimbabwe?",
    answer:
      "It depends on your budget and how easy spare parts are to source locally. We supply Electro Master, and quote Daikin, LG, Samsung, Hisense, and TCL on request. We'll match the brand to your room, usage, and after-sales expectations rather than pushing the most expensive option.",
    category: "Brands & buying",
    sortOrder: 7,
  },
  {
    question: "Can you install an AC and run it on solar or during load shedding?",
    answer:
      "We can, but the backup system has to be sized for it. Air conditioners draw far more than lights and a fridge, so a small inverter and battery will not carry one for long. We'll look at your solar setup and recommend a unit and starting method that your system can actually support.",
    category: "Power & load shedding",
    sortOrder: 8,
  },
  {
    question: "Do you supply the unit as well as install it?",
    answer:
      "Yes. We supply inverter units, install them, and service them afterwards. If you already own a unit, we can install that too after checking it is suitable for the room and in good working order.",
    category: "Costs & quotes",
    sortOrder: 9,
  },
  {
    question: "How long does an installation take?",
    answer:
      "A typical single split unit takes about three to four hours, including mounting, piping, vacuum testing, and commissioning. Multi-room jobs, long pipe runs, or difficult wall access take longer. We give you a realistic time window when we quote.",
    category: "Installation",
    sortOrder: 10,
  },
  {
    question: "Do you offer emergency AC repairs?",
    answer:
      "Yes. We take same-day repair callouts across Greater Harare where the schedule allows, six days a week. Call or WhatsApp with your suburb and a short description of the fault so we can arrive prepared.",
    category: "Repairs",
    sortOrder: 11,
  },
  {
    question: "Which areas of Harare do you cover?",
    answer:
      "Borrowdale, Glen Lorne, Avondale, Highlands, Eastlea, Mount Pleasant, Westgate, Greendale, Newlands, and the wider Harare area. If you're just outside that list, send us your suburb and we'll confirm whether we can reach you.",
    category: "Installation",
    sortOrder: 12,
  },
  {
    question: "What warranty do I get?",
    answer:
      "New units carry the manufacturer's warranty, and our installation work is backed by our own workmanship guarantee. Keep your service records, because manufacturers expect scheduled maintenance to be honoured. We'll explain the specific terms for your unit before you buy.",
    category: "Brands & buying",
    sortOrder: 13,
  },
  {
    question: "Why is my AC making a rattling or humming noise?",
    answer:
      "Rattling usually points to a loose bracket, vibrating trunking, or debris against the outdoor fan. A deep hum can mean a struggling compressor or a failing capacitor. Both are worth checking early, because vibration and electrical strain tend to get worse rather than settle down.",
    category: "Repairs",
    sortOrder: 14,
  },
  {
    question: "Can you clean my AC filters, or should I do it myself?",
    answer:
      "Rinse the indoor filters yourself every few weeks during heavy use; it's quick and it protects airflow. A professional service goes further, cleaning the coils, blower, drain line, and outdoor condenser. We'll show you the filter routine during handover.",
    category: "Maintenance",
    sortOrder: 15,
  },
  {
    question: "How do I stop Harare dust from choking my air conditioner?",
    answer:
      "Keep filters clean, keep the outdoor condenser clear of leaves and dust, and book a service before the dusty season rather than after. Position matters too: a condenser tucked against a dusty boundary or under trees works harder. Small habits add years to the unit.",
    category: "Maintenance",
    sortOrder: 16,
  },
];

const blogPosts = [
  {
    slug: "why-your-ac-trips-after-load-shedding",
    title: "Why your AC trips after load shedding — and how to protect it",
    excerpt:
      "Power coming back is often harder on an air conditioner than the outage itself. Here's what happens at the breaker, and what we check first.",
    content: `When ZESA power returns, voltage does not always come back politely. It can arrive high, dip low, or flicker for a few seconds. An air conditioner that was running when the power went off may then try to restart straight into that unstable supply.

## What actually trips

Most breakers trip for one of three reasons:

- The compressor tries to start against high pressure and pulls a large inrush current.
- A start capacitor has weakened, so the motor needs far more current than normal.
- A loose terminal or damaged cable heats up under load.

Any one of these can be enough, and load shedding tends to expose them all at once.

## Why it gets worse over time

Every hard start puts stress on the compressor windings and capacitor. A unit that trips occasionally can become a unit that trips every time, and then a unit that refuses to start at all. That is why we treat repeated tripping as an early warning rather than an inconvenience.

## What we check on a callout

1. Supply voltage and earthing at the unit.
2. The start capacitor and contactor condition.
3. Compressor winding resistance and insulation.
4. Terminal tightness and cable condition.
5. Whether surge protection is fitted.

## Protecting the unit

A properly rated surge protector at the air conditioner supply is inexpensive insurance. So is a service that replaces tired capacitors before they fail. If your unit is on a backup inverter, make sure it is sized for the starting current, not just the running load.

If your breaker trips when power returns, stop resetting it repeatedly. Book a diagnostic and we'll find the cause rather than masking it.`,
    coverImageUrl: "/images/purecharge-technician.jpg",
    videoUrl: "",
    category: "Power & protection",
    tags: ["load shedding", "power surges", "repairs"],
    author: "PureCharge Team",
    seoTitle: "AC tripping after load shedding in Harare | PureCharge",
    seoDescription:
      "Why air conditioners trip the breaker when ZESA power returns, and how Harare homeowners can protect the compressor and capacitor.",
    published: true,
  },
  {
    slug: "what-size-inverter-ac-harare-room",
    title: "What size inverter AC does your Harare room actually need?",
    excerpt:
      "Square metres are only the start. Sun exposure, ceiling height, and how the room is used decide whether 9,000 or 12,000 BTU is the honest answer.",
    content: `Most sizing charts stop at floor area. In Harare, that is only part of the story.

## The starting schedule

- 9,000 BTU: up to about 18m²
- 12,000 BTU: 18–26m²
- 18,000 BTU: 26–38m²
- 24,000 BTU: 38–50m²

These figures assume a normal ceiling, average glazing, and two to three people in the room.

## When to size up

Add capacity if the room:

- Faces west and takes the afternoon sun.
- Has large single-glazed windows or a glass door.
- Has a high ceiling or an open stairwell.
- Is a kitchen, home office with equipment, or a room that regularly hosts many people.
- Sits under a bare metal roof that heats up through the day.

## When to size down

A small, shaded bedroom with a standard ceiling rarely needs more than 9,000 BTU. Oversizing is not harmless: the unit cools too quickly, cycles on and off, and removes less humidity. That feels cold and clammy rather than comfortable.

## Why inverter matters here

An inverter unit modulates instead of switching hard, which suits Zimbabwe's voltage swings and keeps running costs down. It also handles partial loads better, so correct sizing plus inverter control gives the quietest, most efficient result.

## The honest answer

We measure the room, ask how it is used, and check the electrical supply before recommending a capacity. If you want a starting point, send us the room dimensions and a photo of the windows. We'll tell you which size fits.`,
    coverImageUrl: "/images/purecharge-service-residential.jpg",
    videoUrl: "",
    category: "Buying advice",
    tags: ["sizing", "btu", "inverter"],
    author: "PureCharge Team",
    seoTitle: "What size inverter AC for a Harare room | PureCharge",
    seoDescription:
      "A practical BTU sizing guide for Harare homes, including sun exposure, ceiling height, and why oversizing an inverter AC is a mistake.",
    published: true,
  },
  {
    slug: "the-twice-a-year-service-harare-acs-need",
    title: "The twice-a-year service that keeps a Harare AC alive",
    excerpt:
      "Dust, heat, and load shedding put more strain on an air conditioner here than in most climates. Two services a year keep it efficient and quiet.",
    content: `An air conditioner in Harare works harder than the manual assumes. Dry-season dust loads the filters and condenser, summer heat pushes the compressor, and voltage swings add electrical stress.

## Why twice a year

**Before the hot season.** This is the service that matters most. Clean coils and filters mean the unit can actually deliver its rated cooling when you need it.

**After the dusty months.** Dust that has settled in the blower and condenser gets cleared before it hardens into a bigger job.

If the unit runs daily, or sits near a dusty road or building site, treat twice a year as the minimum.

## What a proper service includes

- Washing or replacing indoor filters.
- Cleaning the evaporator and condenser coils.
- Checking refrigerant pressures and looking for leak signs.
- Clearing the condensate drain so it doesn't overflow.
- Testing capacitors, terminals, and the electrical supply.
- Checking outdoor bracket security and pipe insulation.

A quick filter rinse is not a service. If a technician only does that, ask what else was checked.

## Signs you shouldn't wait

- The unit takes longer to cool than it used to.
- Airflow feels weak even on high.
- Water drips from the indoor unit.
- The outdoor unit is louder than normal.
- The breaker trips or the unit restarts on its own.

## A simple routine

Rinse the indoor filters monthly during heavy use. Keep the outdoor unit clear of leaves and stored items. Book the two services and keep the records, because warranty claims usually depend on them.

If it has been more than a year since your last service, start there.`,
    coverImageUrl: "/images/purecharge-service-maintenance.jpg",
    videoUrl: "",
    category: "Maintenance",
    tags: ["maintenance", "dust", "filters"],
    author: "PureCharge Team",
    seoTitle: "How often to service an AC in Harare | PureCharge",
    seoDescription:
      "Why Harare air conditioners need servicing twice a year, what a proper service covers, and the warning signs that shouldn't wait.",
    published: true,
  },
];

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@purecharge.co.zw").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!password || password === "choose-a-strong-password") {
    console.warn("ADMIN_PASSWORD is not set; skipped creating the admin account.");
    return;
  }
  // Spec: bcrypt with a minimum of 12 salt rounds.
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: "MAIN_ADMIN", isActive: true },
    create: {
      email,
      passwordHash,
      fullName: "PureCharge Admin",
      role: "MAIN_ADMIN",
      isActive: true,
    },
  });
  console.log(`Admin account ready: ${email}`);
}

async function seedContent() {
  for (const [key, value] of Object.entries(settings)) {
    await prisma.systemSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await prisma.systemSetting.upsert({
    where: { key: "developer_mode" },
    update: {},
    create: { key: "developer_mode", value: "false" },
  });

  for (const header of pageHeaders) {
    await prisma.pageHeader.upsert({
      where: { path: header.path },
      update: { eyebrow: header.eyebrow, title: header.title, text: header.text },
      create: header,
    });
  }
  if ((await prisma.service.count()) === 0) {
    await prisma.service.createMany({ data: services });
  }
  if ((await prisma.brand.count()) === 0) {
    await prisma.brand.createMany({ data: brands });
  }
  if ((await prisma.acUnit.count()) === 0) {
    await prisma.acUnit.createMany({ data: acUnits });
  }
  if ((await prisma.projectPortfolio.count()) === 0) {
    await prisma.projectPortfolio.createMany({ data: portfolio });
  }
  if ((await prisma.testimonial.count()) === 0) {
    await prisma.testimonial.createMany({ data: testimonials });
  }
  if ((await prisma.trustReason.count()) === 0) {
    await prisma.trustReason.createMany({ data: trustReasons });
  }
  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({ data: faqs });
  }
  if ((await prisma.blogPost.count()) === 0) {
    await prisma.blogPost.createMany({ data: blogPosts });
  }
  console.log("Content seeded.");
}

try {
  await seedAdmin();
  await seedContent();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

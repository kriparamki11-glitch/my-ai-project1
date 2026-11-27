/**
 * CropGuard Agronomic Knowledge Base
 * Structured disease profiles, visual color/lesion signatures, and field management guidance.
 */
(function (global) {
  'use strict';

  const CROPS = [
    { id: 'auto', label: 'Auto-Detect / Any Crop', icon: '🌿' },
    { id: 'tomato', label: 'Tomato', icon: '🍅' },
    { id: 'potato', label: 'Potato', icon: '🥔' },
    { id: 'corn', label: 'Corn / Maize', icon: '🌽' },
    { id: 'wheat', label: 'Wheat', icon: '🌾' },
    { id: 'rice', label: 'Rice / Paddy', icon: '🍚' },
    { id: 'grape', label: 'Grape', icon: '🍇' },
    { id: 'apple', label: 'Apple', icon: '🍎' },
    { id: 'cotton', label: 'Cotton', icon: '☁️' },
    { id: 'cucurbit', label: 'Squash / Cucumber', icon: '🥒' }
  ];

  const SYMPTOM_TAGS = [
    { id: 'spots', label: 'Dark / Concentric Spots' },
    { id: 'yellowing', label: 'Yellowing Leaves (Chlorosis)' },
    { id: 'powder', label: 'White Powdery Coating' },
    { id: 'rust', label: 'Orange / Rust Pustules' },
    { id: 'mold', label: 'Gray Fuzzy Mold / Water-Soaked' },
    { id: 'wilting', label: 'Wilting or Leaf Curling' }
  ];

  const DISEASES = [
    {
      id: 'healthy',
      name: 'Healthy Foliage (No Major Disease Detected)',
      pathogen: 'None — Normal Chlorophyll Profile',
      pathogenType: 'Healthy',
      crops: ['auto', 'tomato', 'potato', 'corn', 'wheat', 'rice', 'grape', 'apple', 'cotton', 'cucurbit'],
      severity: 'Low',
      tags: [],
      visualSignature: {
        healthyGreen: [0.65, 1.0],
        yellowChlorosis: [0.0, 0.14],
        brownNecrosis: [0.0, 0.08],
        orangeRust: [0.0, 0.04],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.10],
        lesionContrast: [0.0, 0.35]
      },
      summary:
        'Leaf coloration falls within a strong chlorophyll-rich green range with minimal necrotic spotting, chlorosis, or fungal surface growth.',
      symptoms: [
        'Uniform green tissue with natural venation',
        'No widespread concentric lesions, powdery patches, or rust pustules',
        'Minimal edge scorching or water-soaked margins'
      ],
      favorableConditions: 'Maintain balanced irrigation and regular field scouting every 5–7 days.',
      immediateActions: [
        'No fungicide or bactericide spray is warranted right now.',
        'Inspect the underside of lower leaves for early eggs, mites, or tiny initial spots.',
        'Keep a baseline photo in your field log to spot changes quickly next week.'
      ],
      organicTreatments: [
        'Optional preventative foliar compost tea or seaweed extract during high-stress heat waves.',
        'Apply organic mulch to prevent soil splash onto lower leaves during rain.'
      ],
      chemicalTreatments: [
        'None needed. Avoid unnecessary preventative broad-spectrum sprays that harm beneficial insects.'
      ],
      prevention: [
        'Water at the root zone in early morning so foliage dries before noon.',
        'Maintain proper plant spacing for airflow and prune lower leaves touching soil.',
        'Rotate crop families across seasons (3–4 year cycle where practical).'
      ],
      lookAlikes: ['Very early latent fungal infection (re-check in 3–4 days if weather is humid)']
    },
    {
      id: 'tomato-early-blight',
      name: 'Early Blight',
      pathogen: 'Alternaria solani (Necrotrophic Fungus)',
      pathogenType: 'Fungus',
      crops: ['tomato', 'potato'],
      severity: 'High',
      tags: ['spots', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.12, 0.45],
        brownNecrosis: [0.12, 0.48],
        orangeRust: [0.0, 0.08],
        whitePowder: [0.0, 0.12],
        grayMold: [0.0, 0.15],
        lesionContrast: [0.35, 1.0]
      },
      summary:
        'A very common fungal disease starting on older lower leaves, producing dark brown lesions with characteristic concentric "bulls-eye" rings surrounded by yellow halos.',
      symptoms: [
        'Dark brown to black circular spots with concentric target-like rings',
        'Bright yellow halo developing around expanding brown lesions',
        'Progresses upward from older, lower leaves; severe cases cause defoliation and sunscald on fruit'
      ],
      favorableConditions: 'Warm temperatures (24–29 °C / 75–85 °F), heavy dew, frequent rain, or overhead irrigation.',
      immediateActions: [
        'Prune and remove heavily infected lower leaves immediately (do not compost diseased debris).',
        'Stop overhead watering; switch to drip or furrow irrigation at the base.',
        'Sanitize pruning shears with 70% alcohol or 10% bleach solution between plants.'
      ],
      organicTreatments: [
        'Apply copper-based fungicide (e.g., copper octanoate) or Bacillus subtilis bio-fungicide at first symptom onset.',
        'Neem oil or potassium bicarbonate sprays every 7–10 days can slow spore spread in dry windows.'
      ],
      chemicalTreatments: [
        'Protectant/systemic options: Chlorothalonil, Mancozeb, Azoxystrobin, or Difenoconazole (rotate FRAC groups to avoid resistance).',
        'Always follow label pre-harvest intervals (PHI) and wear protective gear during spraying.'
      ],
      prevention: [
        'Mulch soil surface with straw or plastic to block soil-borne spores from splashing onto leaves.',
        'Stake and prune plants to improve canopy ventilation.',
        'Rotate away from Solanaceae (tomato, potato, eggplant, pepper) for at least 2–3 years.'
      ],
      lookAlikes: ['Septoria Leaf Spot (smaller, numerous spots without target rings)', 'Late Blight (rapid water-soaked blotches)']
    },
    {
      id: 'late-blight',
      name: 'Late Blight',
      pathogen: 'Phytophthora infestans (Oomycete / Water Mold)',
      pathogenType: 'Oomycete',
      crops: ['tomato', 'potato'],
      severity: 'Critical',
      tags: ['mold', 'spots'],
      visualSignature: {
        healthyGreen: [0.15, 0.65],
        yellowChlorosis: [0.05, 0.30],
        brownNecrosis: [0.16, 0.60],
        orangeRust: [0.0, 0.05],
        whitePowder: [0.02, 0.22],
        grayMold: [0.14, 0.60],
        lesionContrast: [0.25, 0.90]
      },
      summary:
        'An aggressive, fast-spreading water mold capable of destroying entire tomato or potato fields within days under cool, wet conditions.',
      symptoms: [
        'Large, irregular, water-soaked dark green to purplish-brown blotches on leaves and stems',
        'Pale green or yellowish border around dark lesions (often without crisp circular rings)',
        'White-gray fuzzy spore growth on leaf undersides during humid mornings'
      ],
      favorableConditions: 'Cool to mild temperatures (15–22 °C / 60–72 °F), fog, prolonged leaf wetness (>10 hours), or rainy weather.',
      immediateActions: [
        'ACT FAST: Inspect neighboring plants immediately and alert nearby growers if confirmed.',
        'Pull and bag severely infected plants on-site—do NOT leave culled tubers or vines in open cull piles.',
        'Avoid working in the field when foliage is wet to prevent spreading sporangia on clothing/tools.'
      ],
      organicTreatments: [
        'Copper hydroxide or copper oxychloride applied preventatively before rain events (limited curative power once severe).'
      ],
      chemicalTreatments: [
        'Targeted anti-oomycete fungicides: Mandipropamid, Cymoxanil, Fluopicolide, Propamocarb, or Dimethomorph.',
        'Standard triazole/strobilurin fungicides alone are often ineffective against oomycetes; check label for Phytophthora control.'
      ],
      prevention: [
        'Plant certified disease-free seed potatoes and resistant cultivars.',
        'Destroy volunteer potato/tomato plants and eliminate cull piles before season start.',
        'Monitor local blight forecasting alerts when cool, wet weather arrives.'
      ],
      lookAlikes: ['Early Blight (slower, concentric rings)', 'Gray Mold (Botrytis)']
    },
    {
      id: 'wheat-leaf-rust',
      name: 'Leaf Rust / Common Rust',
      pathogen: 'Puccinia triticina (Wheat) / Puccinia sorghi (Corn)',
      pathogenType: 'Fungus',
      crops: ['wheat', 'corn'],
      severity: 'High',
      tags: ['rust', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.20, 0.72],
        yellowChlorosis: [0.08, 0.40],
        brownNecrosis: [0.05, 0.35],
        orangeRust: [0.10, 0.70],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.12],
        lesionContrast: [0.35, 1.0]
      },
      summary:
        'Obligate fungal rust characterized by dusty orange, cinnamon-brown, or brick-red raised pustules (uredinia) that rub off as fine orange powder on fingers.',
      symptoms: [
        'Small round-to-oval raised orange or reddish-brown pustules scattered on upper leaf surfaces',
        'Yellowish chlorotic flecking around pustules',
        'Severe infection causes premature leaf senescence and shriveled grain fill'
      ],
      favorableConditions: 'Mild temperatures (15–25 °C), overnight dew, and wind-borne spore arrival.',
      immediateActions: [
        'Wipe a pustule gently with white tissue or finger—rust leaves a distinct rusty-orange smudge.',
        'Check the flag leaf and upper two leaves (protecting the flag leaf is critical for yield).',
        'Assess percentage of flag leaf area affected across 10–20 random field spots before deciding on spray.'
      ],
      organicTreatments: [
        'Elemental sulfur or neem-based protectants in early stages on small plots.',
        'Potassium silicate foliar supplementation can stiffen epidermal tissues.'
      ],
      chemicalTreatments: [
        'Triazole + Strobilurin mixtures: Tebuconazole, Propiconazole, Azoxystrobin, or Pyraclostrobin.',
        'Spray promptly if rust appears on the flag leaf before grain milky stage.'
      ],
      prevention: [
        'Select rust-resistant varieties suited to your regional race profile.',
        'Avoid excessive late nitrogen applications that create overly lush, susceptible canopies.',
        'Control volunteer wheat/grasses between seasons.'
      ],
      lookAlikes: ['Stripe Rust (yellow-orange pustules arranged in linear stripes)', 'Tan Spot (tan oval lesions without dusty orange spores)']
    },
    {
      id: 'powdery-mildew',
      name: 'Powdery Mildew',
      pathogen: 'Erysiphe / Podosphaera / Blumeria spp.',
      pathogenType: 'Fungus',
      crops: ['cucurbit', 'grape', 'wheat', 'apple', 'tomato'],
      severity: 'Moderate',
      tags: ['powder', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.20, 0.72],
        yellowChlorosis: [0.05, 0.32],
        brownNecrosis: [0.0, 0.22],
        orangeRust: [0.0, 0.06],
        whitePowder: [0.16, 0.80],
        grayMold: [0.06, 0.30],
        lesionContrast: [0.20, 0.85]
      },
      summary:
        'A widespread surface fungus forming talcum-like white or pale-gray powdery patches on leaves, stems, and buds without requiring free standing water to germinate.',
      symptoms: [
        'White, flour-like dusty spots on upper (and sometimes lower) leaf surfaces',
        'Patches coalesce to cover entire leaves, eventually turning leaves yellow, dry, and brittle',
        'Distorted or stunted young shoots and fruit russeting'
      ],
      favorableConditions: 'Warm days (20–30 °C), dry leaf surfaces combined with high relative humidity (>70%), and shaded dense canopies.',
      immediateActions: [
        'Remove heavily coated older leaves carefully to reduce airborne conidia.',
        'Improve sunlight penetration and airflow through canopy pruning or trellising.'
      ],
      organicTreatments: [
        'Wettable sulfur (do NOT apply when temperatures exceed 32 °C / 90 °F or within 14 days of oil sprays).',
        'Potassium bicarbonate, horticultural oil, or diluted milk spray (1 part milk : 9 parts water in sunlight) on early patches.'
      ],
      chemicalTreatments: [
        'Myclobutanil, Trifloxystrobin, Tebuconazole, or Quinoxyfen—rotate modes of action carefully as powdery mildew develops resistance rapidly.'
      ],
      prevention: [
        'Choose mildew-tolerant cultivars.',
        'Avoid over-fertilizing with quick-release nitrogen.',
        'Space rows along prevailing wind direction for airflow.'
      ],
      lookAlikes: ['Downy Mildew (angular yellow spots above with purplish-gray fuzz restricted to undersides)', 'Spray residue / dust']
    },
    {
      id: 'corn-northern-blight',
      name: 'Northern Corn Leaf Blight',
      pathogen: 'Exserohilum turcicum (Setosphaeria turcica)',
      pathogenType: 'Fungus',
      crops: ['corn'],
      severity: 'High',
      tags: ['spots', 'mold'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.08, 0.35],
        brownNecrosis: [0.14, 0.55],
        orangeRust: [0.0, 0.08],
        whitePowder: [0.0, 0.14],
        grayMold: [0.08, 0.40],
        lesionContrast: [0.25, 0.90]
      },
      summary:
        'A major foliar fungal blight of maize producing long, elliptical, cigar-shaped grayish-green to tan lesions parallel to leaf veins.',
      symptoms: [
        'Long (2.5–15 cm), boat- or cigar-shaped gray-green lesions that turn tan/brown',
        'Lesions often start on lower leaves and climb toward the ear leaf',
        'Dark smoky-gray spore layer may appear inside lesions during humid weather'
      ],
      favorableConditions: 'Moderate temperatures (18–27 °C), prolonged heavy dew, and continuous corn residue on the soil surface.',
      immediateActions: [
        'Scout around VT–R1 (tasseling/silking) to see if lesions reach the ear leaf or above.',
        'Protecting the ear leaf and upper canopy during pollination prevents severe yield loss.'
      ],
      organicTreatments: [
        'Copper sprays or Trichoderma/Bacillus biologicals in organic seed or sweet corn production.'
      ],
      chemicalTreatments: [
        'Strobilurin + Triazole / SDHI foliar fungicides (e.g., Azoxystrobin + Propiconazole, Pyraclostrobin) applied at VT–R1 when disease thresholds are met.'
      ],
      prevention: [
        'Plant hybrids with Ht resistance genes or high polygenic NCLB ratings.',
        'Rotate corn with soybean, legumes, or small grains and manage infected crop residue.'
      ],
      lookAlikes: ['Gray Leaf Spot (narrow rectangular lesions bounded strictly by leaf veins)', 'Goss’s Wilt (bacterial freckles inside water-soaked streaks)']
    },
    {
      id: 'rice-blast',
      name: 'Rice Blast',
      pathogen: 'Magnaporthe oryzae (Pyricularia oryzae)',
      pathogenType: 'Fungus',
      crops: ['rice'],
      severity: 'Critical',
      tags: ['spots', 'mold'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.08, 0.35],
        brownNecrosis: [0.12, 0.48],
        orangeRust: [0.0, 0.08],
        whitePowder: [0.02, 0.18],
        grayMold: [0.10, 0.45],
        lesionContrast: [0.35, 1.0]
      },
      summary:
        'The most destructive fungal disease of rice, producing diamond/spindle-shaped lesions with whitish-gray centers and dark reddish-brown margins; can also strike panicle necks.',
      symptoms: [
        'Spindle- or diamond-shaped spots with pointed ends, gray-white centers, and brown borders',
        'Lesions coalesce to wither entire leaves ("leaf blast")',
        'Blackening at the panicle base ("neck blast") causing blank white panicles'
      ],
      favorableConditions: 'Excess nitrogen fertilizer, upland/aerobic moisture stress, cool nights with heavy morning dew, and cloudy humid days.',
      immediateActions: [
        'Check standing water levels—maintain continuous shallow flooding if possible to reduce blast severity.',
        'Halt any planned nitrogen top-dressing immediately until infection is controlled.'
      ],
      organicTreatments: [
        'Pseudomonas fluorescens or Bacillus subtilis foliar sprays; silicon-rich amendments (rice hull ash/calcium silicate) strengthen leaf silica barriers.'
      ],
      chemicalTreatments: [
        'Tricyclazole, Isoprothiolane, Azoxystrobin, or Kasugamycin (especially critical at booting/heading stage to prevent neck blast).'
      ],
      prevention: [
        'Split nitrogen applications rather than heavy single doses.',
        'Use blast-resistant rice varieties and treat seeds before sowing.',
        'Destroy infected straw and weed hosts (Echinochloa spp.) on bunds.'
      ],
      lookAlikes: ['Rice Brown Spot (round/oval uniformly dark brown spots with yellow halo, linked to nutrient-poor soil)']
    },
    {
      id: 'rice-brown-spot',
      name: 'Rice Brown Spot',
      pathogen: 'Bipolaris oryzae (Cochliobolus miyabeanus)',
      pathogenType: 'Fungus',
      crops: ['rice'],
      severity: 'Moderate',
      tags: ['spots', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.14, 0.48],
        brownNecrosis: [0.12, 0.45],
        orangeRust: [0.03, 0.18],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.14],
        lesionContrast: [0.30, 0.95]
      },
      summary:
        'Fungal leaf spot closely associated with nutrient-deficient (especially potassium, silicon, or nitrogen-stressed) or drought-stressed paddy soils.',
      symptoms: [
        'Numerous small circular to oval dark-brown spots resembling sesame seeds',
        'Spots often have a distinct bright yellow halo and dark brown center',
        'Also causes dark brown discoloration on grain hulls'
      ],
      favorableConditions: 'Low soil fertility (K/Si/N imbalance), moisture stress, warm humid weather (25–30 °C).',
      immediateActions: [
        'Test or review paddy soil nutrition—correct potassium (K) and balanced fertilization.',
        'Maintain uniform water depth without severe dry-downs.'
      ],
      organicTreatments: [
        'Seed treatment with Trichoderma viride or hot-water treatment (53–54 °C for 10–12 min) before next planting.',
        'Apply silicate/potash soil nutrition.'
      ],
      chemicalTreatments: [
        'Propiconazole, Mancozeb, Iprodione, or Azoxystrobin if foliar coverage exceeds 10–15% before heading.'
      ],
      prevention: [
        'Correct soil potassium, zinc, and silicon deficiencies.',
        'Use clean, certified, fungicide-treated seed.'
      ],
      lookAlikes: ['Rice Blast (pointed diamond lesions with pale gray centers)']
    },
    {
      id: 'septoria-leaf-spot',
      name: 'Septoria Leaf Spot',
      pathogen: 'Septoria lycopersici (Fungus)',
      pathogenType: 'Fungus',
      crops: ['tomato'],
      severity: 'Moderate',
      tags: ['spots', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.14, 0.48],
        brownNecrosis: [0.10, 0.42],
        orangeRust: [0.0, 0.06],
        whitePowder: [0.0, 0.14],
        grayMold: [0.0, 0.16],
        lesionContrast: [0.40, 1.0]
      },
      summary:
        'Causes dozens of small circular spots with light tan/gray centers and dark borders on lower tomato leaves, rapidly yellowing and dropping foliage.',
      symptoms: [
        'Many small (2–4 mm) circular spots with dark brown edges and pale tan/gray centers',
        'Tiny black pepper-like dots (pycnidia) visible in spot centers with a hand lens',
        'Leaves turn bright yellow and drop quickly from bottom upward, though fruit rarely shows spots'
      ],
      favorableConditions: 'Warm wet weather (20–25 °C), rain splash, high humidity.',
      immediateActions: [
        'Remove lower yellowing spotted leaves carefully when foliage is dry.',
        'Mulch soil around stems immediately to block splash from infected debris.'
      ],
      organicTreatments: [
        'Copper fungicides or sulfur/potassium bicarbonate applied every 7–10 days during wet spells.'
      ],
      chemicalTreatments: [
        'Chlorothalonil, Mancozeb, or Azoxystrobin protectant program starting at first lower-leaf symptoms.'
      ],
      prevention: [
        'Control solanaceous weeds (horsenettle, nightshade) around field edges.',
        'Avoid overhead sprinklers and disinfect stakes/cages between seasons.'
      ],
      lookAlikes: ['Early Blight (larger spots with concentric bulls-eye rings)', 'Bacterial Spot (greasy water-soaked spots)']
    },
    {
      id: 'bacterial-leaf-spot',
      name: 'Bacterial Leaf Spot / Blight',
      pathogen: 'Xanthomonas spp. / Pseudomonas syringae',
      pathogenType: 'Bacterium',
      crops: ['tomato', 'cotton', 'rice', 'cucurbit'],
      severity: 'High',
      tags: ['spots', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.24, 0.74],
        yellowChlorosis: [0.10, 0.40],
        brownNecrosis: [0.10, 0.42],
        orangeRust: [0.0, 0.06],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.14],
        lesionContrast: [0.35, 0.98]
      },
      summary:
        'Bacterial infection causing dark, water-soaked or angular greasy spots often bounded by leaf veins, sometimes with bright yellow halos; standard fungicides do NOT kill bacteria.',
      symptoms: [
        'Small water-soaked dark brown or black spots, often angular in shape',
        'Centers may dry out and tear away, leaving "shot-hole" perforations',
        'Yellow halos around spots; raised scabby lesions on fruit or bolls'
      ],
      favorableConditions: 'Driving rain, wind-blown sand/soil abrasion, warm humid weather (24–30 °C), working in wet fields.',
      immediateActions: [
        'CRITICAL: Do not rely on standard fungal-only fungicides—bacteria require copper or bactericides.',
        'Stay out of fields when leaves are wet to prevent mechanical spread down rows.',
        'Remove severely affected seedlings/transplants.'
      ],
      organicTreatments: [
        'Fixed copper bactericide (copper hydroxide/octanoate) tank-mixed carefully per label.',
        'Bacillus amyloliquefaciens biologicals for preventative suppression.'
      ],
      chemicalTreatments: [
        'Copper + Mancozeb (or EBDC) combination is standard where copper resistance exists; Streptomycin only in permitted transplant/orchard uses.'
      ],
      prevention: [
        'Use certified pathogen-free or hot-water-treated seed.',
        'Avoid overhead irrigation and control weeds/volunteer hosts.'
      ],
      lookAlikes: ['Septoria Leaf Spot (pale gray center with black specks)', 'Early Blight (concentric rings)']
    },
    {
      id: 'apple-scab',
      name: 'Apple Scab',
      pathogen: 'Venturia inaequalis (Fungus)',
      pathogenType: 'Fungus',
      crops: ['apple'],
      severity: 'High',
      tags: ['spots', 'mold'],
      visualSignature: {
        healthyGreen: [0.25, 0.75],
        yellowChlorosis: [0.06, 0.30],
        brownNecrosis: [0.10, 0.42],
        orangeRust: [0.0, 0.07],
        whitePowder: [0.0, 0.12],
        grayMold: [0.08, 0.38],
        lesionContrast: [0.25, 0.90]
      },
      summary:
        'Velvety olive-green to dark-black circular lesions on apple leaves and fruit, leading to leaf distortion, premature drop, and corky scabbed fruit.',
      symptoms: [
        'Olive-green to velvety sooty-black spots on upper or lower leaf surfaces',
        'Older lesions turn dark, raised, and corky; leaves may pucker or curl',
        'Dark scabby, cracked blemishes on developing fruit'
      ],
      favorableConditions: 'Cool, wet spring weather (12–22 °C) during bud break through petal fall.',
      immediateActions: [
        'Apply a protectant spray timed before the next rain infection period.',
        'Check young fruit clusters for early olive lesions.'
      ],
      organicTreatments: [
        'Wettable sulfur or lime-sulfur (careful of phytotoxicity in hot weather), or potassium bicarbonate.'
      ],
      chemicalTreatments: [
        'Captan, Mancozeb, Dodine, or SDHI/DMI fungicides (Myclobutanil, Difenoconazole) rotated across spring Mills-period sprays.'
      ],
      prevention: [
        'Rake and shred or compost fallen apple leaves thoroughly in autumn (or apply fall urea spray to speed decomposition).',
        'Prune canopy open for fast spring drying; plant scab-resistant cultivars (e.g., Liberty, Enterprise).'
      ],
      lookAlikes: ['Cedar Apple Rust (bright orange-yellow spots with spore tubes on undersides)', 'Frogeye Leaf Spot']
    },
    {
      id: 'grape-downy-mildew',
      name: 'Downy Mildew',
      pathogen: 'Plasmopara viticola / Pseudoperonospora cubensis (Oomycete)',
      pathogenType: 'Oomycete',
      crops: ['grape', 'cucurbit'],
      severity: 'High',
      tags: ['yellowing', 'mold'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.14, 0.50],
        brownNecrosis: [0.06, 0.32],
        orangeRust: [0.0, 0.07],
        whitePowder: [0.04, 0.25],
        grayMold: [0.08, 0.35],
        lesionContrast: [0.25, 0.85]
      },
      summary:
        'An oomycete "water mold" creating translucent yellowish "oil spots" on upper leaf surfaces and dense white-gray downy sporulation directly underneath.',
      symptoms: [
        'Yellowish "oil-spot" patches on upper leaf surfaces (often angular on cucurbits)',
        'White to purplish-gray downy fuzz on the underside directly below yellow spots',
        'Spots turn brown and papery; severe defoliation exposes grape clusters or melons to sunburn'
      ],
      favorableConditions: 'Warm humid nights (18–25 °C), rain, heavy dew, and dense vine canopies.',
      immediateActions: [
        'Flip a yellowed leaf over early in the morning to confirm downy growth underneath.',
        'Remove severely affected basal leaves to improve canopy airflow.'
      ],
      organicTreatments: [
        'Copper fungicides (Bordeaux mixture or copper hydroxide) before rain events.'
      ],
      chemicalTreatments: [
        'Anti-oomycete actives: Metalaxyl-M/Mefenoxam, Fosetyl-Al, Mandipropamid, Cyazofamid, or Dimethomorph.'
      ],
      prevention: [
        'Train vines on open trellises and avoid late-day overhead irrigation.',
        'Incorporate resistant grape/cucurbit varieties and remove overwintered leaf litter.'
      ],
      lookAlikes: ['Powdery Mildew (powdery white coating predominantly on the UPPER leaf surface)']
    },
    {
      id: 'gray-mold',
      name: 'Gray Mold (Botrytis Blight)',
      pathogen: 'Botrytis cinerea (Fungus)',
      pathogenType: 'Fungus',
      crops: ['tomato', 'grape', 'cucurbit', 'auto'],
      severity: 'High',
      tags: ['mold', 'spots'],
      visualSignature: {
        healthyGreen: [0.20, 0.68],
        yellowChlorosis: [0.06, 0.30],
        brownNecrosis: [0.10, 0.42],
        orangeRust: [0.0, 0.05],
        whitePowder: [0.04, 0.24],
        grayMold: [0.16, 0.65],
        lesionContrast: [0.20, 0.85]
      },
      summary:
        'Opportunistic fungus thriving in cool, damp, stagnant air—attacks senescing blossoms, wounds, and lush foliage with fuzzy brownish-gray spore masses.',
      symptoms: [
        'Water-soaked tan-to-brown blighted patches often starting at leaf tips or damaged edges',
        'Distinctive velvety brownish-gray fuzzy mold releasing clouds of spores when tapped',
        'Stem lesions and blossom rot in greenhouses or dense canopies'
      ],
      favorableConditions: 'Cool to mild temperatures (15–23 °C), high humidity (>85%), poor ventilation, and plant wounds.',
      immediateActions: [
        'Increase ventilation immediately (especially in tunnels/greenhouses) and reduce evening humidity.',
        'Carefully clip out moldy leaves/blossoms into a sealed bag—avoid shaking spores onto healthy plants.'
      ],
      organicTreatments: [
        'Trichoderma harzianum or Bacillus subtilis biologicals; potassium bicarbonate early.'
      ],
      chemicalTreatments: [
        'Boscalid, Fenhexamid, Cyprodinil + Fludioxonil, or Iprodione (rotate modes carefully as Botrytis builds resistance fast).'
      ],
      prevention: [
        'Remove spent blossoms and dead tissue promptly.',
        'Prune cleanly without leaving jagged stubs; heat/ventilate greenhouses at dusk.'
      ],
      lookAlikes: ['Late Blight (dark purplish-black stems and white spore ring on leaf undersides)']
    },
    {
      id: 'cotton-leaf-curl',
      name: 'Viral Leaf Curl / Mosaic Stress',
      pathogen: 'Begomovirus / Tobamovirus (Vector-Borne Virus)',
      pathogenType: 'Virus',
      crops: ['cotton', 'tomato', 'cucurbit'],
      severity: 'Critical',
      tags: ['wilting', 'yellowing'],
      visualSignature: {
        healthyGreen: [0.30, 0.78],
        yellowChlorosis: [0.12, 0.45],
        brownNecrosis: [0.0, 0.18],
        orangeRust: [0.0, 0.05],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.12],
        lesionContrast: [0.15, 0.70]
      },
      summary:
        'Viral infection (often spread by whiteflies, aphids, or thrips) causing upward/downward leaf curling, thickened veins, mottled yellow-green mosaic patterns, and stunting.',
      symptoms: [
        'Distinct upward or downward cupping/curling of young leaves',
        'Yellow-green mottled mosaic or vein-thickening on leaf undersides',
        'Stunted plant terminals and reduced boll or fruit set'
      ],
      favorableConditions: 'Warm dry weather favoring whitefly (Bemisia tabaci), aphid, or thrips populations.',
      immediateActions: [
        'CRITICAL: Fungicides and bactericides CANNOT cure a plant virus.',
        'Check leaf undersides immediately for tiny whiteflies, aphids, or thrips.',
        'Rogue (pull out and destroy) heavily stunted early-infected plants to protect the rest of the field.'
      ],
      organicTreatments: [
        'Control insect vectors using yellow sticky traps, neem oil, or insecticidal soap directed at leaf undersides.'
      ],
      chemicalTreatments: [
        'No chemical cures the virus itself. Manage vectors only if above threshold using selective insecticides (e.g., Flonicamid, Spiromesifen, Pyriproxyfen) to preserve beneficial predators.'
      ],
      prevention: [
        'Plant virus-resistant/tolerant varieties.',
        'Install insect-proof netting on nurseries and clear host weeds along field borders.',
        'Wash hands and tools with soap/skim milk when handling tobacco-mosaic-susceptible crops.'
      ],
      lookAlikes: ['Herbicide drift (2,4-D / dicamba cupping)', 'Broad mite feeding damage', 'Heat stress curl']
    },
    {
      id: 'fusarium-wilt',
      name: 'Vascular Wilt (Fusarium / Verticillium)',
      pathogen: 'Fusarium oxysporum / Verticillium dahliae (Soil-Borne Fungus)',
      pathogenType: 'Fungus',
      crops: ['tomato', 'cotton', 'potato', 'cucurbit'],
      severity: 'High',
      tags: ['yellowing', 'wilting'],
      visualSignature: {
        healthyGreen: [0.22, 0.70],
        yellowChlorosis: [0.18, 0.58],
        brownNecrosis: [0.06, 0.30],
        orangeRust: [0.0, 0.06],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.12],
        lesionContrast: [0.15, 0.65]
      },
      summary:
        'Soil-borne fungus that colonizes water-conducting xylem vessels, causing one-sided leaf yellowing, daytime wilting even in moist soil, and brown stem discoloration.',
      symptoms: [
        'Yellowing and wilting often starting on one side of a leaf or one branch of the plant',
        'Plants wilt during afternoon heat and partially recover overnight before collapsing',
        'Diagnostic test: slicing lower stem lengthwise reveals dark brown vascular streaking'
      ],
      favorableConditions: 'Warm soils (26–32 °C for Fusarium), acidic/sandy soils, root-knot nematode feeding wounds.',
      immediateActions: [
        'Perform the stem-slice check near the base: brown vascular rings inside a green stem indicate vascular wilt.',
        'Do not over-water thinking the plant is simply dry—waterlogging worsens root rot.',
        'Remove affected plants and clean soil off boots/implements before entering clean blocks.'
      ],
      organicTreatments: [
        'No foliar spray cures vascular wilt once established. Drench surrounding healthy roots with Trichoderma harzianum or beneficial mycorrhizae for future protection.'
      ],
      chemicalTreatments: [
        'Foliar fungicides are ineffective once xylem is plugged. Pre-plant soil solarization or grafted resistant rootstocks are the primary solutions.'
      ],
      prevention: [
        'Plant varieties labeled with resistance codes (e.g., "F", "FF", "FFF", "V").',
        'Manage root-knot nematodes and raise soil pH toward 6.5–7.0.',
        'Practice 4-year non-host crop rotation.'
      ],
      lookAlikes: ['Bacterial Wilt (milky bacterial ooze when cut stem is placed in clear water)', 'Nitrogen Deficiency (no wilting or brown stem streaking)']
    },
    {
      id: 'nutrient-nitrogen-deficiency',
      name: 'Nutrient Deficiency / Abiotic Chlorosis (Nitrogen, Magnesium, or Iron)',
      pathogen: 'Non-Infectious Abiotic Stress (Soil Fertility / pH / Waterlogging)',
      pathogenType: 'Abiotic',
      crops: ['auto', 'tomato', 'potato', 'corn', 'wheat', 'rice', 'grape', 'apple', 'cotton', 'cucurbit'],
      severity: 'Moderate',
      tags: ['yellowing'],
      visualSignature: {
        healthyGreen: [0.22, 0.72],
        yellowChlorosis: [0.20, 0.72],
        brownNecrosis: [0.0, 0.18],
        orangeRust: [0.0, 0.06],
        whitePowder: [0.0, 0.10],
        grayMold: [0.0, 0.10],
        lesionContrast: [0.05, 0.45]
      },
      summary:
        'Uniform or interveinal yellowing WITHOUT discrete fungal spots or fuzzy spore growth often indicates nitrogen, magnesium, iron deficiency, or root waterlogging rather than an infectious pathogen.',
      symptoms: [
        'Uniform pale-green to yellow coloration on older lower leaves (Nitrogen) or V-shaped yellowing from leaf tip down midrib in corn',
        'Green veins with yellow tissue between veins (Magnesium on older leaves; Iron on newest top leaves)',
        'Absence of powdery mildew, rust pustules, or concentric fungal rings'
      ],
      favorableConditions: 'Heavy leaching rains, cold waterlogged soils, excessively high or low soil pH locking up micronutrients.',
      immediateActions: [
        'Check whether yellowing appears on OLDER lower leaves (mobile nutrients: N, Mg) or NEWEST top leaves (immobile: Fe, Zn).',
        'Inspect root zone moisture—waterlogged roots cannot absorb nitrogen even if fertilizer is present.',
        'Avoid unnecessary fungicide applications before checking soil fertility and pH.'
      ],
      organicTreatments: [
        'Side-dress with composted manure, fish emulsion, blood meal (N), or Epsom salt foliar spray (1–2% magnesium sulfate) for Mg deficiency.'
      ],
      chemicalTreatments: [
        'Targeted foliar urea (1–2%) or balanced NPK / chelated iron (Fe-EDDHA/EDTA) depending on soil test results.'
      ],
      prevention: [
        'Conduct a soil test prior to planting and adjust soil pH (6.0–6.8 for most field crops).',
        'Split nitrogen applications to match peak crop uptake stages and prevent leaching.'
      ],
      lookAlikes: ['Fusarium Wilt (causes wilting & brown internal stem streaks)', 'Downy Mildew (yellow patches have fuzzy spores underneath)']
    }
  ];

  global.CropGuard = global.CropGuard || {};
  global.CropGuard.DB = {
    CROPS,
    SYMPTOM_TAGS,
    DISEASES
  };
})(window);

import type { DetectionRecord } from '../types/plant';

export const HERO_IMAGE_URL = '/src/assets/images/hero_greenhouse_leaves_1798212906370.jpg';

export const SAMPLE_IMAGES = {
  healthyTomato: '/src/assets/images/sample_healthy_tomato_1798212904334.jpg',
  tomatoEarlyBlight: '/src/assets/images/sample_tomato_early_blight_1798212906069.jpg',
  potatoLateBlight: '/src/assets/images/sample_potato_late_blight_1798212904985.jpg',
  cornCommonRust: '/src/assets/images/sample_corn_common_rust_1798212907843.jpg',
} as const;

/**
 * Educational sample records included so the dashboard demonstrates its layout
 * before a user uploads their first leaf image. Always clearly labeled as
 * demonstrations rather than live image diagnoses.
 */
export const SAMPLE_DETECTION_RECORDS: DetectionRecord[] = [
  {
    id: 'sample-tomato-healthy',
    createdAt: '2026-12-20T09:15:00.000Z',
    imageUrl: SAMPLE_IMAGES.healthyTomato,
    isSample: true,
    sourceLabel: 'Sample Demonstration',
    fileName: 'demo_healthy_tomato_leaf.jpg',
    analysis: {
      is_plant_leaf: true,
      plant_name: 'Tomato (Solanum lycopersicum)',
      health_status: 'Healthy',
      disease_name: 'None detected',
      confidence: null,
      severity: 'None',
      visible_symptoms: [
        'Uniform medium-to-deep green coloration across the entire leaf blade.',
        'Well-defined, intact venation with no yellowing halos or necrotic lesions.',
        'Smooth leaf margins free of curling, scorching, or water-soaked patches.',
        'No visible fungal sporulation, powdery residue, or pest feeding damage.',
      ],
      possible_causes: [
        'Adequate balanced nutrition, consistent soil moisture, and good canopy airflow.',
        'Low pathogen pressure under current environmental conditions.',
      ],
      treatment: [
        'No chemical or biological treatment is needed for healthy foliage.',
        'Continue regular visual monitoring of lower and older leaves once a week.',
      ],
      prevention: [
        'Water at the base of the plant using drip irrigation rather than overhead sprinklers.',
        'Maintain proper plant spacing and prune crowded lower suckers to promote air circulation.',
        'Apply organic mulch beneath plants to limit soil splash onto lower leaves.',
        'Practice 2–3 year crop rotation with non-solanaceous plants.',
      ],
      additional_notes:
        'This is a preloaded demonstration record illustrating how a healthy leaf report appears. It was not produced by a live image scan. Upload your own leaf photograph in Detect Disease for real Gemini vision analysis.',
    },
  },
  {
    id: 'sample-tomato-early-blight',
    createdAt: '2026-12-21T14:40:00.000Z',
    imageUrl: SAMPLE_IMAGES.tomatoEarlyBlight,
    isSample: true,
    sourceLabel: 'Sample Demonstration',
    fileName: 'demo_tomato_early_blight.jpg',
    analysis: {
      is_plant_leaf: true,
      plant_name: 'Tomato (Solanum lycopersicum)',
      health_status: 'Diseased',
      disease_name: 'Tomato Early Blight (Alternaria solani)',
      confidence: null,
      severity: 'Moderate',
      visible_symptoms: [
        'Circular to oval dark brown lesions exhibiting distinct concentric "target-board" rings.',
        'Narrow yellow (chlorotic) halos surrounding multiple developing spots.',
        'Lesions distributed across the central blade and secondary lateral veins.',
        'Surrounding green tissue remains mostly turgid, consistent with early-to-mid infection.',
      ],
      possible_causes: [
        'Fungal pathogen Alternaria solani overwintering in infected crop debris or soil.',
        'Warm humid weather combined with prolonged leaf wetness from rain or overhead watering.',
        'Plant stress from low nitrogen availability or heavy fruit load.',
      ],
      treatment: [
        'Prune and discard heavily spotted lower leaves immediately; do not compost infected debris.',
        'Apply a copper-based fungicide, Bacillus subtilis biofungicide, or neem oil as an organic option.',
        'For severe commercial pressure, apply a locally approved protectant fungicide (such as chlorothalonil or mancozeb) following label safety intervals.',
        'Sanitize pruning shears with 70% isopropyl alcohol or diluted bleach solution between plants.',
      ],
      prevention: [
        'Use certified disease-free seeds or resistant tomato cultivars.',
        'Stake or cage plants to keep foliage elevated above wet soil.',
        'Avoid overhead irrigation, especially in late afternoon or evening.',
        'Rotate tomatoes away from potatoes, eggplants, and peppers for at least 3 years.',
      ],
      additional_notes:
        'This is a preloaded demonstration record highlighting typical early blight symptoms. It is not a live diagnosis or laboratory confirmation. Consult your local agricultural extension service if symptoms spread rapidly across stems or fruit.',
    },
  },
  {
    id: 'sample-potato-late-blight',
    createdAt: '2026-12-22T11:20:00.000Z',
    imageUrl: SAMPLE_IMAGES.potatoLateBlight,
    isSample: true,
    sourceLabel: 'Sample Demonstration',
    fileName: 'demo_potato_late_blight.jpg',
    analysis: {
      is_plant_leaf: true,
      plant_name: 'Potato (Solanum tuberosum)',
      health_status: 'Diseased',
      disease_name: 'Potato Late Blight (Phytophthora infestans)',
      confidence: null,
      severity: 'High',
      visible_symptoms: [
        'Large, irregular dark brown to olive-black necrotic blotches lacking concentric rings.',
        'Water-soaked sheen near active lesion centers, especially toward leaf tips and edges.',
        'Distinct pale yellow-green chlorotic transition borders surrounding dark patches.',
        'Rapid tissue breakdown across multiple leaflets on the same compound leaf.',
      ],
      possible_causes: [
        'Oomycete (water mold) pathogen Phytophthora infestans spreading via airborne sporangia.',
        'Cool, damp, overcast conditions (10–21°C / 50–70°F) with high humidity or morning dew.',
        'Infected seed tubers or volunteer potato/tomato plants nearby.',
      ],
      treatment: [
        'Isolate and remove affected foliage or whole plants promptly; seal infected material in bags before disposal.',
        'Apply preventative copper sprays or approved systemic/translaminar oomycete fungicides rapidly during high-risk weather windows.',
        'In heavily infected plots, consider destroying canopy vines prior to harvest to prevent tuber infection.',
        'Avoid working in fields while foliage is wet to stop mechanical spread.',
      ],
      prevention: [
        'Plant certified blight-free seed tubers and prioritize tolerant potato varieties.',
        'Destroy cull piles and volunteer potato plants early in the season.',
        'Ensure wide row spacing and good field drainage to reduce prolonged canopy humidity.',
        'Monitor local late blight weather advisories and forecast alerts.',
      ],
      additional_notes:
        'This is a preloaded demonstration record. Late blight can devastate crops quickly in cool, wet weather; genuine suspected outbreaks should be confirmed with a regional agricultural extension lab immediately.',
    },
  },
  {
    id: 'sample-corn-common-rust',
    createdAt: '2026-12-23T16:05:00.000Z',
    imageUrl: SAMPLE_IMAGES.cornCommonRust,
    isSample: true,
    sourceLabel: 'Sample Demonstration',
    fileName: 'demo_corn_common_rust.jpg',
    analysis: {
      is_plant_leaf: true,
      plant_name: 'Corn / Maize (Zea mays)',
      health_status: 'Diseased',
      disease_name: 'Corn Common Rust (Puccinia sorghi)',
      confidence: null,
      severity: 'Moderate',
      visible_symptoms: [
        'Numerous small, elongated oval pustules (uredinia) erupting through the leaf epidermis.',
        'Cinnamon-brown to reddish-brown powdery spore clusters aligned parallel to leaf veins.',
        'Pustules clustered densely across the middle blade region on both sides of the midrib.',
      ],
      possible_causes: [
        'Airborne fungal spores of Puccinia sorghi carried by wind currents from warmer regions.',
        'Moderate temperatures (16–25°C / 61–77°F) paired with frequent dew or high humidity.',
      ],
      treatment: [
        'Field corn often tolerates mild late-season rust without needing chemical intervention.',
        'For susceptible sweet corn or seed corn with early severe pustule spread, consult local guidelines for registered foliar fungicides (e.g., strobilurin or triazole products).',
        'Support plant vigor with balanced fertility and avoid excessive late nitrogen.',
      ],
      prevention: [
        'Select corn hybrids rated with strong genetic resistance to common rust.',
        'Plant early in the recommended window to avoid peak late-summer spore loads.',
        'Scout mid-canopy leaves regularly during cool, dewy periods.',
      ],
      additional_notes:
        'This is a preloaded demonstration record showing classic common rust pustules on maize. It is not a live image analysis; upload a clear photo to analyze your own crop specimen.',
    },
  },
];

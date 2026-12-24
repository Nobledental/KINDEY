export type DietTierId = 'tier1' | 'tier2' | 'tier3' | 'tier4';

export interface DietTierItem {
  label: string;
  guidance: string;
  foodExamples: string;
}

export interface DietTier {
  id: DietTierId;
  badge: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentHex: string;
  dailyRule: string;
  items: DietTierItem[];
  redFlags?: string[];
}

/**
 * 4-tier practical kidney nutrition & recovery guide blending everyday
 * Indian and international whole-food examples.
 */
export const KIDNEY_DIET_TIERS: DietTier[] = [
  {
    id: 'tier1',
    badge: 'Tier 1',
    title: 'Healthy Prevention & Stone Prevention',
    shortTitle: 'Prevention & Stones',
    subtitle: 'Daily habits to keep filters strong and stop crystals forming',
    accentHex: '#0d9488',
    dailyRule: 'Hydration target: enough water for pale yellow urine (~2.5–3 L/day unless restricted by your doctor).',
    items: [
      {
        label: 'Hydration & Citrate Boost',
        guidance: 'Sip steady water through the day and add fresh citrus citrate to gently block calcium crystals from clumping.',
        foodExamples: 'Lemon or lime water (nimbu paani, lightly salted or plain), coconut water in moderation, infused water.',
      },
      {
        label: 'Normal Dietary Calcium (Do Not Cut Out)',
        guidance: 'Keep regular food calcium so it binds oxalate safely inside your gut rather than reaching your urine.',
        foodExamples: 'Plain curd (dahi), buttermilk (chaas), moderate paneer, milk, or fortified oats/yogurt.',
      },
      {
        label: 'Lower Salt & Moderate Animal Protein',
        guidance: 'High sodium pushes extra calcium into urine; heavy red meat increases acid and uric acid load.',
        foodExamples: 'Home-cooked dals, rajma, chana, eggs, or grilled fish instead of salty pickles, papads, chips, and excess red meat.',
      },
      {
        label: 'Balance High-Oxalate Excess',
        guidance: 'Enjoy greens wisely without concentrating huge daily doses of high-oxalate foods.',
        foodExamples: 'Go easy on excess spinach (palak), almonds, beets, chocolate, and very strong black tea; pair greens with curd/paneer.',
      },
    ],
  },
  {
    id: 'tier2',
    badge: 'Tier 2',
    title: 'Early CKD (Stages G1–G3a)',
    shortTitle: 'Early CKD (G1–G3a)',
    subtitle: 'Slowing gradual scarring through balanced, heart-smart meals',
    accentHex: '#0284c7',
    dailyRule: 'Salt under 5 g/day (sodium <2 g/day) + strict blood pressure & blood sugar control.',
    items: [
      {
        label: 'Low-Sodium Home Cooking',
        guidance: 'Flavor with fresh herbs, roasted cumin, garlic, ginger, and lemon instead of table salt or bottled sauces.',
        foodExamples: 'Freshly cooked phulka/roti, brown rice or oats, steamed vegetables, lightly seasoned tadka dal.',
      },
      {
        label: 'Moderate, Balanced Protein',
        guidance: 'Avoid crash high-protein gym shakes; choose steady, moderate portions matching your weight and eGFR.',
        foodExamples: 'Small bowls of moong dal, sprouts, curd, moderate paneer/tofu, egg whites, or steamed fish.',
      },
      {
        label: 'Whole-Food, Low-Sugar Focus',
        guidance: 'Steady blood sugar shields microscopic glomerular capillaries from diabetes-related stress.',
        foodExamples: 'Whole millets (jowar/ragi), berries, apples, papaya, salad cucumbers, olive or mustard oil in moderation.',
      },
      {
        label: 'Avoid Hidden Packaged Sodium',
        guidance: 'Packaged soups, instant noodles, namkeen, and cured meats carry heavy salt loads quietly.',
        foodExamples: 'Swap packaged snacks for unsalted roasted makhana, homemade poha/upma with extra veggies, or plain fruit.',
      },
    ],
  },
  {
    id: 'tier3',
    badge: 'Tier 3',
    title: 'Advanced CKD / High K⁺ or Phosphorus (G3b–G5)',
    shortTitle: 'CKD G3b–G5',
    subtitle: 'Lab-guided limits for potassium, phosphorus & individualized fluids',
    accentHex: '#d97706',
    dailyRule: 'Individualized fluid, protein & mineral limits set directly by your nephrologist & renal dietitian.',
    items: [
      {
        label: 'Low-Potassium Choices & Leaching',
        guidance: 'When potassium runs high, choose lower-K⁺ veggies and leach root vegetables before cooking (peel, soak in warm water 2+ hrs, boil & discard water).',
        foodExamples: 'Bottle gourd (lauki), ridge gourd (turai), pointed gourd (parwal), cabbage, cauliflower, apple, pear, peeled leached potato.',
      },
      {
        label: 'Limit Phosphorus Additives & Colas',
        guidance: 'Food additives labeled “PHOS” absorb nearly 100% into blood, stressing bones and vessels.',
        foodExamples: 'Skip dark packaged colas, processed cheese slices, instant mixes, and bakery phosphates; prefer fresh home-cooked meals.',
      },
      {
        label: 'Mind High-Potassium Swaps',
        guidance: 'Pause heavy potassium boosters unless your latest blood test confirms safe levels.',
        foodExamples: 'Limit bananas, oranges, coconut water, tomato puree, spinach, and salt substitutes containing potassium chloride.',
      },
      {
        label: 'Tailored Fluid & Portion Plan',
        guidance: 'Fluid needs change with swelling and urine output—never copy another patient’s water target.',
        foodExamples: 'Measure daily intake calmly if restricted; use ice chips or chilled lemon mist for dry-mouth comfort.',
      },
    ],
  },
  {
    id: 'tier4',
    badge: 'Tier 4',
    title: 'Post-Operative Recovery',
    shortTitle: 'Post-Op Recovery',
    subtitle: 'Post-RIRS, URS, PCNL, or Nephrectomy gentle healing plan',
    accentHex: '#4f46e5',
    dailyRule: 'Steady gentle hydration + light fiber-rich meals + zero heavy lifting for the advised window.',
    items: [
      {
        label: 'First 24–48 Hours: Soft & Light Meals',
        guidance: 'Anesthesia can slow digestion briefly; ease back in with warm, simple, easy-to-digest foods.',
        foodExamples: 'Warm khichdi, vegetable soup, dalia (porridge), idli, curd rice, applesauce, or soft toast.',
      },
      {
        label: 'Steady Hydration (Flush Stone Dust / Stent)',
        guidance: 'Following stone surgery, steady pale-yellow urine flushes fine dust and keeps a JJ stent comfortable.',
        foodExamples: 'Small frequent glasses of plain water, barley water, or light lime water throughout waking hours.',
      },
      {
        label: 'Prevent Constipation Smoothly',
        guidance: 'Straining increases discomfort after abdominal or flank procedures—combine gentle fiber with water.',
        foodExamples: 'Ripe papaya, pear, oats, warm soups, and light daily hallway walks as cleared by your surgeon.',
      },
      {
        label: 'Activity & Lifting Window',
        guidance: 'Avoid heavy lifting, bending strain, or intense workouts until your surgical follow-up clears you (typically 4–6 weeks for nephrectomy).',
        foodExamples: 'Focus on short comfortable walks, clean dry dressings, and prescribed medicines only.',
      },
    ],
    redFlags: [
      'Fever (≥ 38°C / 100.4°F) or shaking chills',
      'Severe flank or belly pain not calmed by prescribed medicines',
      'Inability to pass urine or heavy bright-red bleeding with clots',
      'Repeated vomiting or redness spreading around any incision',
    ],
  },
];

export const KIDNEY_DIET_TIERS_DATA = {
  tiers: KIDNEY_DIET_TIERS,
  byId: Object.fromEntries(KIDNEY_DIET_TIERS.map((t) => [t.id, t])) as Record<DietTierId, DietTier>,
};

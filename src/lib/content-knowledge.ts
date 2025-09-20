// Advanced Dutch Culinary Knowledge Base for High-Quality Content Generation

export interface IngredientInfo {
  name: string
  season?: string[]
  alternatives?: string[]
  description: string
  dutchOrigin?: boolean
  cookingMethods?: string[]
  pairings?: string[]
}

export interface RecipeStructure {
  baseIngredients: IngredientInfo[]
  seasonality: string
  difficulty: "Makkelijk" | "Gemiddeld" | "Uitdagend" | "Professioneel"
  cookingMethod: string[]
  servingSize: number
  prepTime: number
  cookTime: number
  description: string
}

// Dutch Ingredient Database
export const DUTCH_INGREDIENTS: Record<string, IngredientInfo> = {
  // Autumn/Winter Vegetables
  pompoen: {
    name: "pompoen",
    season: ["september", "oktober", "november", "december"],
    alternatives: ["butternut squash", "hokkaido pompoen"],
    description: "Nederlandse pompoen, rijk aan beta-caroteen en natuurlijke zoetheid",
    dutchOrigin: true,
    cookingMethods: ["roosteren", "stomen", "bakken", "soep maken"],
    pairings: ["kaneel", "nootmuskaat", "gember", "tijm", "rozemarijn"]
  },

  wortelen: {
    name: "Nederlandse winterwortel",
    season: ["oktober", "november", "december", "januari", "februari"],
    alternatives: ["baby worteltjes", "paarse wortelen"],
    description: "Zoete Nederlandse winterwortelen, perfect voor stoofschotels",
    dutchOrigin: true,
    cookingMethods: ["roosteren", "stoven", "glazuren"],
    pairings: ["tijm", "honing", "balsamico", "peterselie"]
  },

  prei: {
    name: "prei",
    season: ["september", "oktober", "november", "december", "januari"],
    description: "Nederlandse prei, mild van smaak en veelzijdig in gebruik",
    dutchOrigin: true,
    cookingMethods: ["sautéren", "stoven", "gratineren"],
    pairings: ["roomsaus", "spek", "kaas", "aardappelen"]
  },

  // Spring/Summer
  asperges: {
    name: "witte asperges",
    season: ["april", "mei", "juni"],
    description: "Nederlandse witte asperges, de 'witte goud' van de lente",
    dutchOrigin: true,
    cookingMethods: ["koken", "stomen", "grilleren"],
    pairings: ["hollandaise saus", "ham", "gekookt ei", "peterselie"]
  },

  aardappelen: {
    name: "Nederlandse aardappelen",
    season: ["alle seizoenen"],
    alternatives: ["Bintje", "Eigenheimer", "Opperdoezer Ronde"],
    description: "Verschillende Nederlandse aardappelvariëteiten",
    dutchOrigin: true,
    cookingMethods: ["koken", "bakken", "roosteren", "pureren"],
    pairings: ["boter", "melk", "bieslook", "spek"]
  },

  // Herbs and Spices
  peterselie: {
    name: "platte peterselie",
    season: ["alle seizoenen"],
    description: "Verse Nederlandse peterselie voor een frisse afdronk",
    dutchOrigin: true,
    cookingMethods: ["garnering", "mengen", "infusie"],
    pairings: ["knoflook", "citroen", "boter"]
  },

  bieslook: {
    name: "bieslook",
    season: ["maart", "april", "mei", "juni", "juli", "augustus"],
    description: "Verse bieslook met milde ui-smaak",
    dutchOrigin: true,
    cookingMethods: ["garnering", "mengen"],
    pairings: ["roomkaas", "eieren", "aardappelen"]
  }
}

// Advanced Recipe Knowledge for specific Dutch dishes
export const DUTCH_RECIPE_KNOWLEDGE: Record<string, RecipeStructure> = {
  pompoensoep: {
    baseIngredients: [DUTCH_INGREDIENTS.pompoen, DUTCH_INGREDIENTS.prei, DUTCH_INGREDIENTS.wortelen],
    seasonality: "Perfect voor de herfst- en wintermaanden",
    difficulty: "Makkelijk",
    cookingMethod: ["roosteren", "sautéren", "pureren"],
    servingSize: 4,
    prepTime: 20,
    cookTime: 45,
    description: "Een klassieke Nederlandse pompoensoep met seizoensgroenten"
  },

  aspergesoep: {
    baseIngredients: [DUTCH_INGREDIENTS.asperges, DUTCH_INGREDIENTS.aardappelen, DUTCH_INGREDIENTS.peterselie],
    seasonality: "Lente specialiteit van april tot juni",
    difficulty: "Gemiddeld",
    cookingMethod: ["koken", "pureren", "passeren"],
    servingSize: 4,
    prepTime: 25,
    cookTime: 35,
    description: "Luxe Nederlandse aspergesoep met verse witte asperges"
  },

  stamppot: {
    baseIngredients: [DUTCH_INGREDIENTS.aardappelen, DUTCH_INGREDIENTS.wortelen],
    seasonality: "Traditioneel wintergerecht",
    difficulty: "Makkelijk",
    cookingMethod: ["koken", "stampen", "mengen"],
    servingSize: 4,
    prepTime: 15,
    cookTime: 30,
    description: "Klassieke Nederlandse stamppot met wintergroenten"
  }
}

// Business insights knowledge base
export const BUSINESS_INSIGHTS = {
  duurzaamheid: {
    trends: ["lokaal inkopen", "seizoensgebonden menu's", "voedselverspilling reduceren"],
    benefits: ["kostenreductie", "klantloyaliteit", "merk differentiatie"],
    implementation: ["leverancier partnerships", "menu engineering", "staff training"],
    metrics: ["food waste percentage", "lokale inkoop ratio", "klant tevredenheid"]
  },

  teamdynamiek: {
    challenges: ["communicatie", "stress management", "efficiency"],
    solutions: ["team building", "training", "duidelijke procedures"],
    benefits: ["verhoogde productiviteit", "lagere verloop", "betere sfeer"],
    measurement: ["medeworker tevredenheid", "productiviteit metrics", "klacht analyse"]
  },

  seizoensgebonden: {
    voorjaar: ["asperges", "verse kruiden", "lam", "jonge groenten"],
    zomer: ["barbecue", "salades", "fruit", "ijs"],
    herfst: ["pompoen", "wild", "paddenstoelen", "appels"],
    winter: ["stamppot", "soepen", "stoofschotels", "comfort food"]
  }
}

// Content quality enhancers
export const WRITING_STYLES = {
  professional: {
    tone: "zakelijk en informatief",
    vocabulary: "professionele culinaire termen",
    structure: "gestructureerd met duidelijke kopjes",
    length: "uitgebreid en gedetailleerd"
  },

  friendly: {
    tone: "warm en toegankelijk",
    vocabulary: "begrijpelijke dagelijkse taal",
    structure: "conversationeel met voorbeelden",
    length: "beknopt en praktisch"
  },

  expert: {
    tone: "authoritative en gedetailleerd",
    vocabulary: "technische culinaire expertise",
    structure: "methodisch en precies",
    length: "zeer uitgebreid met technieken"
  }
}

export const DUTCH_CULINARY_CONTEXT = {
  regions: {
    noord: "Noordelijke specialiteiten zoals erwtensoep en rookworst",
    zuid: "Zuidelijke tradities met Limburgse vlaai en Brabantse worst",
    west: "Westerse innovatie met moderne fusion concepten",
    oost: "Oostelijke tradities met boerenkaas en streekproducten"
  },

  traditions: [
    "Sinterklaas specialiteiten",
    "Koningsdag traktaties",
    "Kerst diners",
    "Paas brunches",
    "Zomer barbecues"
  ],

  techniques: [
    "Nederlandse braadtechnieken",
    "Traditionele conservering",
    "Moderne interpretaties van klassiekers",
    "Seizoensgebonden bereidingen"
  ]
}
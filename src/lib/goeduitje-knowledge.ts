// Goeduitje.nl Activity & Experience Knowledge Base

export type LocationType = "professional_kitchen" | "outdoor_space" | "venue_kitchen" | "mobile" | "studio"
export type ActivityCategory = "workshop" | "teambuilding" | "seasonal" | "business_event" | "trend"
export type DifficultyLevel = "Beginners" | "Gevorderden" | "Alle niveaus" | "Professioneel"
export type Season = "lente" | "zomer" | "herfst" | "winter" | "alle_seizoenen"

export interface ActivityExperience {
  name: string
  category: ActivityCategory
  duration: { min: number, max: number }
  groupSize: { min: number, max: number }
  seasons: Season[]
  location: LocationType
  difficulty: DifficultyLevel
  equipment: string[]
  highlights: string[]
  perfectFor: string[]
  included: string[]
  bookingNotes: string
  uniqueSellingPoints: string[]
}

export interface VenueInfo {
  type: LocationType
  name: string
  description: string
  atmosphere: string
  capacity: { min: number, max: number }
  amenities: string[]
}

// WORKSHOP EXPERIENCES DATABASE
export const WORKSHOP_EXPERIENCES: Record<string, ActivityExperience> = {
  // Italian Cuisine Workshops
  pasta_maken: {
    name: "Authentieke Italiaanse Pasta Workshop",
    category: "workshop",
    duration: { min: 3, max: 4 },
    groupSize: { min: 6, max: 12 },
    seasons: ["alle_seizoenen"],
    location: "professional_kitchen",
    difficulty: "Alle niveaus",
    equipment: ["pasta machine", "professional tools", "aprons"],
    highlights: ["handgemaakte pasta", "traditionele sauzen", "Italiaanse technieken"],
    perfectFor: ["couples", "friends", "date night", "food lovers"],
    included: ["aperitief", "alle ingrediënten", "take-home pasta", "receptenboekje"],
    bookingNotes: "Beschikbaar elke zaterdag, groepen vanaf 6 personen",
    uniqueSellingPoints: ["echte Italiaanse chef", "biologische ingrediënten", "intieme setting"]
  },

  sushi_workshop: {
    name: "Sushi Making Masterclass",
    category: "workshop",
    duration: { min: 3, max: 3.5 },
    groupSize: { min: 8, max: 16 },
    seasons: ["alle_seizoenen"],
    location: "professional_kitchen",
    difficulty: "Gevorderden",
    equipment: ["sushi mats", "Japanese knives", "bamboo tools"],
    highlights: ["verse vis snijden", "perfecte sushi rijst", "traditionele technieken"],
    perfectFor: ["Japanese food lovers", "experienced cooks", "special occasions"],
    included: ["sake proeverij", "verse vis", "take-home sushi set", "technique guide"],
    bookingNotes: "Weekend workshops, advance booking required",
    uniqueSellingPoints: ["Japanese chef instructor", "premium ingredients", "authentic techniques"]
  },

  bakery_workshop: {
    name: "Artisanale Brood Bakkerij Workshop",
    category: "workshop",
    duration: { min: 4, max: 5 },
    groupSize: { min: 4, max: 10 },
    seasons: ["herfst", "winter"],
    location: "professional_kitchen",
    difficulty: "Alle niveaus",
    equipment: ["professional ovens", "dough mixers", "proofing baskets"],
    highlights: ["zuurdesem starter", "verschillende broodsoorten", "bakkers geheimen"],
    perfectFor: ["bread enthusiasts", "weekend warriors", "family activity"],
    included: ["zuurdesem starter", "vers gebakken brood", "bakgids", "lunch"],
    bookingNotes: "Zaterdagochtend workshops, neem bakblik mee",
    uniqueSellingPoints: ["meester bakker", "eigen zuurdesem", "warme bakkerij sfeer"]
  }
}

// TEAM BUILDING ACTIVITIES DATABASE
export const TEAMBUILDING_ACTIVITIES: Record<string, ActivityExperience> = {
  masterchef_challenge: {
    name: "MasterChef Team Challenge",
    category: "teambuilding",
    duration: { min: 4, max: 5 },
    groupSize: { min: 12, max: 24 },
    seasons: ["alle_seizoenen"],
    location: "professional_kitchen",
    difficulty: "Alle niveaus",
    equipment: ["mystery ingredients", "professional kitchen", "judging station"],
    highlights: ["team competition", "mystery box challenge", "professional judging"],
    perfectFor: ["corporate teams", "department outings", "team bonding"],
    included: ["aperitief", "team coaching", "lunch/dinner", "awards ceremony"],
    bookingNotes: "Minimum 12 personen, flexibel in teamgrootte",
    uniqueSellingPoints: ["echte MasterChef ervaring", "team building expert", "competitief element"]
  },

  food_truck_challenge: {
    name: "Food Truck Business Challenge",
    category: "teambuilding",
    duration: { min: 5, max: 6 },
    groupSize: { min: 15, max: 30 },
    seasons: ["lente", "zomer", "herfst"],
    location: "outdoor_space",
    difficulty: "Alle niveaus",
    equipment: ["mobile kitchen", "food truck setup", "business materials"],
    highlights: ["business strategy", "mobile catering", "real customer service"],
    perfectFor: ["sales teams", "management groups", "entrepreneurial teams"],
    included: ["food truck rental", "ingredients", "business coaching", "team lunch"],
    bookingNotes: "Outdoor locatie vereist, afhankelijk van weer",
    uniqueSellingPoints: ["echte business simulatie", "outdoor ervaring", "unieke teamuitdaging"]
  },

  restaurant_simulation: {
    name: "Restaurant Service Simulation",
    category: "teambuilding",
    duration: { min: 4, max: 4.5 },
    groupSize: { min: 10, max: 20 },
    seasons: ["alle_seizoenen"],
    location: "venue_kitchen",
    difficulty: "Alle niveaus",
    equipment: ["restaurant setup", "service materials", "kitchen equipment"],
    highlights: ["keuken en service rollen", "echte restaurant ervaring", "teamwork onder druk"],
    perfectFor: ["service teams", "hospitality training", "communication building"],
    included: ["rollenspel coaching", "restaurant dinner", "team debrief", "certificates"],
    bookingNotes: "Avond workshops mogelijk, restaurant setting",
    uniqueSellingPoints: ["complete restaurant ervaring", "rollenspel element", "hospitality focus"]
  }
}

// SEASONAL ACTIVITIES DATABASE
export const SEASONAL_ACTIVITIES: Record<string, ActivityExperience> = {
  lente_garden_to_table: {
    name: "Garden-to-Table Lente Workshop",
    category: "seasonal",
    duration: { min: 4, max: 5 },
    groupSize: { min: 6, max: 14 },
    seasons: ["lente"],
    location: "outdoor_space",
    difficulty: "Alle niveaus",
    equipment: ["garden tools", "harvest baskets", "outdoor kitchen"],
    highlights: ["verse kruiden plukken", "seizoensgroenten", "farm-to-table concept"],
    perfectFor: ["nature lovers", "health conscious groups", "spring celebrations"],
    included: ["tuin tour", "harvest experience", "outdoor lunch", "plantenset"],
    bookingNotes: "April-juni, afhankelijk van weersomstandigheden",
    uniqueSellingPoints: ["verse tuin ingrediënten", "outdoor cooking", "sustainable concept"]
  },

  zomer_bbq_masterclass: {
    name: "Ultimate BBQ & Grilling Masterclass",
    category: "seasonal",
    duration: { min: 4, max: 6 },
    groupSize: { min: 8, max: 20 },
    seasons: ["zomer"],
    location: "outdoor_space",
    difficulty: "Alle niveaus",
    equipment: ["professional BBQ setups", "grilling tools", "outdoor bar"],
    highlights: ["grill technieken", "marinades en rubs", "outdoor cocktails"],
    perfectFor: ["summer parties", "grill enthusiasts", "outdoor lovers"],
    included: ["BBQ equipment", "premium meats", "craft beer", "recipe cards"],
    bookingNotes: "Mei-september, alleen bij goed weer",
    uniqueSellingPoints: ["professional BBQ setup", "craft beer pairing", "outdoor party sfeer"]
  },

  herfst_comfort_food: {
    name: "Herfst Comfort Food Workshop",
    category: "seasonal",
    duration: { min: 3, max: 4 },
    groupSize: { min: 6, max: 12 },
    seasons: ["herfst"],
    location: "professional_kitchen",
    difficulty: "Alle niveaus",
    equipment: ["slow cookers", "Dutch ovens", "warming stations"],
    highlights: ["stoofschotels", "seizoensproducten", "warme gerechten"],
    perfectFor: ["comfort food lovers", "cold weather activities", "cozy gatherings"],
    included: ["seizoensingrediënten", "take-home portions", "receptenboek", "warme drank"],
    bookingNotes: "September-november, perfecte indoor activiteit",
    uniqueSellingPoints: ["seizoensgebonden menu", "gezellige sfeer", "take-home comfort food"]
  },

  winter_holiday_baking: {
    name: "Holiday Baking & Decorating Workshop",
    category: "seasonal",
    duration: { min: 3, max: 4 },
    groupSize: { min: 4, max: 10 },
    seasons: ["winter"],
    location: "professional_kitchen",
    difficulty: "Alle niveaus",
    equipment: ["baking stations", "decorating tools", "holiday molds"],
    highlights: ["kerstgebak", "decoratie technieken", "holiday tradities"],
    perfectFor: ["holiday celebrations", "family activities", "gift making"],
    included: ["baking ingredients", "decorating supplies", "gift boxes", "hot chocolate"],
    bookingNotes: "December-januari, popular voor groepen",
    uniqueSellingPoints: ["holiday themed", "decorating expertise", "festive atmosphere"]
  }
}

// VENUE INFORMATION DATABASE
export const VENUE_OPTIONS: Record<LocationType, VenueInfo> = {
  professional_kitchen: {
    type: "professional_kitchen",
    name: "Professionele Keuken Studio",
    description: "State-of-the-art keuken faciliteit met alle professionele apparatuur",
    atmosphere: "Modern en professioneel, optimaal voor hands-on leren",
    capacity: { min: 4, max: 16 },
    amenities: ["inductie kookplaten", "combi ovens", "koelruimte", "afwasfaciliteit"]
  },

  outdoor_space: {
    type: "outdoor_space",
    name: "Outdoor Cooking Garden",
    description: "Prachtige buitenruimte met overdekte kookfaciliteiten",
    atmosphere: "Ontspannen en natuurlijk, perfect voor groepsactiviteiten",
    capacity: { min: 8, max: 30 },
    amenities: ["BBQ stations", "outdoor bar", "lounge area", "weather protection"]
  },

  venue_kitchen: {
    type: "venue_kitchen",
    name: "Restaurant Venue",
    description: "Authentieke restaurant setting met complete keuken en dining",
    atmosphere: "Elegant en professioneel, echte restaurant ervaring",
    capacity: { min: 6, max: 24 },
    amenities: ["full restaurant kitchen", "dining room", "bar area", "professional service"]
  },

  mobile: {
    type: "mobile",
    name: "Mobile Cooking Experience",
    description: "Flexibele locatie - wij komen naar jouw gewenste plek",
    atmosphere: "Aanpasbaar aan jouw locatie en voorkeuren",
    capacity: { min: 6, max: 20 },
    amenities: ["transportable equipment", "flexible setup", "location adaptable"]
  },

  studio: {
    type: "studio",
    name: "Culinary Design Studio",
    description: "Moderne studio ruimte met focus op food styling en presentatie",
    atmosphere: "Creatief en inspirerend, perfect voor trendy workshops",
    capacity: { min: 4, max: 12 },
    amenities: ["photo setup", "styling tools", "presentation area", "social media friendly"]
  }
}

// BUSINESS INSIGHTS DATABASE
export const BUSINESS_INSIGHTS = {
  corporate_events: {
    trends: ["team building focus", "experiential rewards", "informal networking"],
    benefits: ["improved collaboration", "employee satisfaction", "company culture"],
    popular_formats: ["half-day workshops", "team challenges", "networking dinners"],
    booking_patterns: ["quarterly team events", "end-of-year celebrations", "project milestones"]
  },

  group_dynamics: {
    optimal_sizes: ["6-8 for intimate learning", "12-16 for team challenges", "20+ for large events"],
    activity_preferences: ["hands-on learning", "competitive elements", "social interaction"],
    success_factors: ["clear instructions", "inclusive activities", "memorable takeaways"]
  },

  seasonal_trends: {
    lente: ["garden activities", "fresh ingredient focus", "outdoor possibilities"],
    zomer: ["BBQ workshops", "outdoor events", "vacation alternatives"],
    herfst: ["comfort food", "team building season", "cozy indoor activities"],
    winter: ["holiday themes", "warm indoor activities", "celebration focus"]
  },

  booking_optimization: {
    advance_booking: "2-4 weeks voor groepen, 6-8 weeks voor corporate",
    popular_days: "Zaterdag voor private, donderdag/vrijdag voor corporate",
    peak_seasons: "September-november voor team building, december voor celebrations",
    pricing_factors: ["group size", "venue choice", "included extras", "season"]
  }
}

// ACTIVITY TRENDS DATABASE
export const ACTIVITY_TRENDS = {
  current_popular: [
    "Plant-based kookworkshops",
    "Instagram-worthy food styling",
    "International cuisine fusion",
    "Zero-waste cooking",
    "Fermentation workshops",
    "Cocktail & food pairing",
    "Sustainable cooking practices"
  ],

  emerging_trends: [
    "Virtual reality cooking experiences",
    "Molecular gastronomy basics",
    "Ancient grain workshops",
    "Mindful cooking sessions",
    "Cultural fusion experiences",
    "Health-focused workshops",
    "Technology-enhanced learning"
  ],

  corporate_favorites: [
    "Team cooking challenges",
    "Wine & dine experiences",
    "Outdoor cooking events",
    "International team building",
    "Creative food competitions",
    "Networking dinner preparations",
    "Leadership through cooking"
  ]
}

// CONTENT PERSONALIZATION DATA
export const PERSONALIZATION_KEYWORDS = {
  teambuilding: ["samenwerking", "communicatie", "teamspirit", "corporate", "collega's"],
  romantic: ["date night", "couples", "romantic", "intimate", "samen"],
  friends: ["vrienden", "gezellig", "fun", "social", "group"],
  corporate: ["business", "bedrijf", "professional", "networking", "team"],
  celebration: ["verjaardag", "feest", "celebration", "special occasion", "anniversary"],
  learning: ["leren", "skills", "techniques", "masterclass", "education"]
}
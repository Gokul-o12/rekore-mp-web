export const MARKETPLACE_CATEGORIES = [
  {
    code: "WASTE",
    label: "Waste",
    subcategories: [
      {
        code: "PLASTIC",
        label: "Plastic",
        subcategories: [
          { code: "PLASTIC", subcategory: "PET", label: "PET" },
          { code: "PLASTIC", subcategory: "HDPE", label: "HDPE" },
          { code: "PLASTIC", subcategory: "PVC", label: "PVC" },
          { code: "PLASTIC", subcategory: "LDPE", label: "LDPE" },
          { code: "PLASTIC", subcategory: "PP", label: "PP" },
          { code: "PLASTIC", subcategory: "PS", label: "PS" },
          { code: "PLASTIC", subcategory: "TETRA_PACK", label: "Tetra Pack" },
          { code: "PLASTIC", subcategory: "OTHERS", label: "Others" }
        ]
      },
      {
        code: "METAL",
        label: "Metal",
        subcategories: [
          { code: "METAL", subcategory: "ALUMINUM", label: "Aluminum" },
          { code: "METAL", subcategory: "COPPER", label: "Copper" },
          { code: "METAL", subcategory: "IRON", label: "Iron" },
          { code: "METAL", subcategory: "STEEL", label: "Steel" },
          { code: "METAL", subcategory: "BRASS", label: "Brass" },
          { code: "METAL", subcategory: "MIXED_SCRAP", label: "Mixed Scrap" }
        ]
      },
      {
        code: "PAPER",
        label: "Paper",
        subcategories: [
          { code: "PAPER", subcategory: "CARDBOARD", label: "Cardboard" },
          { code: "PAPER", subcategory: "KRAFT_PAPER", label: "Kraft Paper" },
          { code: "PAPER", subcategory: "WHITE_PAPER", label: "White Paper" },
          { code: "PAPER", subcategory: "NEWSPRINT", label: "Newsprint" },
          { code: "PAPER", subcategory: "MIXED_PAPER", label: "Mixed Paper" }
        ]
      },
      {
        code: "E_WASTE",
        label: "E-Waste",
        subcategories: [
          { code: "E_WASTE", subcategory: "COMPUTERS", label: "Computers" },
          { code: "E_WASTE", subcategory: "MOBILE_PHONES", label: "Mobile Phones" },
          { code: "E_WASTE", subcategory: "PCB", label: "PCB" },
          { code: "E_WASTE", subcategory: "BATTERIES", label: "Batteries" },
          { code: "E_WASTE", subcategory: "HOME_APPLIANCES", label: "Home Appliances" }
        ]
      },
      {
        code: "ORGANIC",
        label: "Organic",
        subcategories: [
          { code: "ORGANIC", subcategory: "FOOD_WASTE", label: "Food Waste" },
          { code: "ORGANIC", subcategory: "AGRICULTURAL_WASTE", label: "Agricultural Waste" },
          { code: "ORGANIC", subcategory: "GREEN_WASTE", label: "Green Waste" },
          { code: "ORGANIC", subcategory: "COMPOSTABLE", label: "Compostable" }
        ]
      },
      {
        code: "GLASS",
        label: "Glass",
        subcategories: [
          { code: "GLASS", subcategory: "CLEAR_CULLET", label: "Clear Cullet" },
          { code: "GLASS", subcategory: "AMBER_CULLET", label: "Amber Cullet" },
          { code: "GLASS", subcategory: "GREEN_CULLET", label: "Green Cullet" },
          { code: "GLASS", subcategory: "MIXED_GLASS", label: "Mixed Glass" }
        ]
      },
      {
        code: "TEXTILE",
        label: "Textile",
        subcategories: [
          { code: "TEXTILE", subcategory: "COTTON_WASTE", label: "Cotton Waste" },
          { code: "TEXTILE", subcategory: "SYNTHETIC_FIBER", label: "Synthetic Fiber" },
          { code: "TEXTILE", subcategory: "WOOL", label: "Wool" },
          { code: "TEXTILE", subcategory: "LEATHER_SCRAP", label: "Leather Scrap" },
          { code: "TEXTILE", subcategory: "RAGS", label: "Rags" }
        ]
      },
      {
        code: "ANIMAL_WASTE",
        label: "Animal Waste",
        subcategories: []
      }
    ]
  },
  {
    code: "PRODUCTS",
    label: "Products",
    subcategories: [
      { code: "PRODUCTS", label: "Organic Manure", subcategory: "ORGANIC_MANURE" },
      { code: "PRODUCTS", label: "Pyrooil", subcategory: "PYROOIL" }
    ]
  },
  {
    code: "MACHINARIES",
    label: "Machinaries",
    subcategories: [
      { code: "MACHINARIES", label: "Recycling Machinery", subcategory: "RECYCLING_MACHINE" },
      { code: "MACHINARIES", label: "Shredders", subcategory: "SHREDDER" },
      { code: "MACHINARIES", label: "Balers", subcategory: "COMPACTOR" },
      { code: "MACHINARIES", label: "Other Machinery", subcategory: "OTHERS" }
    ]
  },
  {
    code: "SERVICE",
    label: "Service",
    subcategories: [
      { code: "SERVICE", label: "Consulting (Awareness)", subcategory: "CONSULTING_AWARENESS" },
      { code: "SERVICE", label: "Bio Methonization", subcategory: "BIO_METHONIZATION" },
      { code: "SERVICE", label: "Bio Gas", subcategory: "BIO_GAS" }
    ]
  }
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  WASTE: "Waste",
  PLASTIC: "Plastic Waste",
  METAL: "Metal Waste",
  PAPER: "Paper/Cardboard",
  E_WASTE: "E-Waste",
  ORGANIC: "Organic/Bio Waste",
  GLASS: "Glass Waste",
  TEXTILE: "Textile/Fabric",
  ANIMAL_WASTE: "Animal Waste",
  TETRA_PACK: "Tetra Pack",
  PRODUCTS: "Products",
  ORGANIC_MANURE: "Organic Manure",
  PYROOIL: "Pyrooil",
  MACHINARIES: "Machinaries",
  SERVICE: "Service",
  CONSULTING_AWARENESS: "Consulting (Awareness)",
  BIO_METHONIZATION: "Bio Methonization",
  BIO_GAS: "Bio Gas"
};

export const CATEGORY_STORIES: Record<
  string,
  {
    eyebrow: string;
    description: string;
    surfaceClassName: string;
  }
> = {
  PLASTIC: {
    eyebrow: "High-demand polymers",
    description: "Flakes, granules, and post-industrial lots ready for secondary manufacturing.",
    surfaceClassName: "from-[#dce7df] via-[#eef4ef] to-[#f8fbf7]",
  },
  METAL: {
    eyebrow: "Precision recovery",
    description: "Sorted ferrous and non-ferrous inventory for foundries and fabrication units.",
    surfaceClassName: "from-[#ddd8d0] via-[#f0ece6] to-[#faf7f2]",
  },
  PAPER: {
    eyebrow: "Circular fiber streams",
    description: "Clean board, kraft, mixed paper, and bale-ready material in bulk volumes.",
    surfaceClassName: "from-[#efe0cf] via-[#f7efe6] to-[#fcf8f3]",
  },
  E_WASTE: {
    eyebrow: "Controlled sourcing",
    description: "Electronics recovery inventory with clearer condition details and supplier notes.",
    surfaceClassName: "from-[#d9dce7] via-[#eef0f8] to-[#fafbfe]",
  },
  ORGANIC: {
    eyebrow: "Regenerative flows",
    description: "Organic by-products and biomass streams routed for composting and reuse.",
    surfaceClassName: "from-[#dfe8d5] via-[#f0f6ea] to-[#fafcf7]",
  },
  GLASS: {
    eyebrow: "Clean cullet supply",
    description: "Sorted clear, amber, and mixed glass designed for remelting efficiency.",
    surfaceClassName: "from-[#d8e5ea] via-[#eef6f8] to-[#fafdfe]",
  },
  TEXTILE: {
    eyebrow: "Fabric recovery",
    description: "Surplus yarns, cutting waste, and textile lots from verified industrial sources.",
    surfaceClassName: "from-[#ead8db] via-[#f7eef0] to-[#fcf8f9]",
  },
  ANIMAL_WASTE: {
    eyebrow: "Bio-organic waste",
    description: "Animal agricultural by-products and manure for organic manure conversion.",
    surfaceClassName: "from-[#eae7d8] via-[#f7f6ee] to-[#fcfbf9]",
  },
};

export const MARKETPLACE_PROMISES = [
  {
    title: "Verified supplier network",
    description: "Every seller profile goes through a trust and identity review before going live.",
  },
  {
    title: "Transparent pricing",
    description: "Negotiable and fixed-price listings are presented cleanly with comparable detail.",
  },
  {
    title: "Pan-India movement",
    description: "Pickup coordination and assisted logistics keep procurement teams moving quickly.",
  },
  {
    title: "Marketplace support",
    description: "Rekore helps factories, aggregators, and recyclers close the loop with confidence.",
  },
] as const;

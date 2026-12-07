// SinoMart — Department metadata
// Used by app.js for department pages, mega menu, and homepage department grid.

window.SINOMART_DEPARTMENTS = [
  {
    slug: "gaming",
    name: "Gaming",
    tagline: "Level Up Your Game",
    description: "Consoles, PCs, peripherals, and gear for every type of gamer.",
    accentColor: "#0d1b2a",
    heroImage: "https://images.unsplash.com/photo-1593640408182-31c228b851e3?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "RGB-lit gaming setup with monitor, keyboard, and controller",
    icon: "🎮",
    subcategories: [
      {
        name: "Consoles",
        image: "https://images.unsplash.com/photo-1542751371-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Sony PlayStation 5 console on a dark studio background"
      },
      {
        name: "Video Games",
        image: "https://images.unsplash.com/photo-1550745401-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Assorted video game cases arranged on a shelf"
      },
      {
        name: "Gaming PCs & Laptops",
        image: "https://images.unsplash.com/photo-1587573088743-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Mechanical keyboard and gaming PC setup with RGB lighting"
      },
      {
        name: "Controllers & Gamepads",
        image: "https://images.unsplash.com/photo-1612287830153-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Wireless gaming controller resting on a desk"
      },
      {
        name: "Gaming Headsets",
        image: "https://images.unsplash.com/photo-1598550476439-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Over-ear gaming headset with microphone boom"
      },
      {
        name: "Keyboards & Mice",
        image: "https://images.unsplash.com/photo-1587573088743-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Mechanical gaming keyboard with RGB backlight and gaming mouse"
      },
      {
        name: "Gaming Chairs & Desks",
        image: "https://images.unsplash.com/photo-1593640408182-31c228b851e3?auto=format&fit=crop&w=600&q=80",
        alt: "Ergonomic gaming chair in front of a multi-monitor desk setup"
      },
      {
        name: "Streaming Gear",
        image: "https://images.unsplash.com/photo-1598327105854-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Live streaming setup with ring light, webcam, and microphone"
      },
      {
        name: "Accessories",
        image: "https://images.unsplash.com/photo-1612287830153-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Gaming accessories including capture cards, USB hubs, and cable management"
      }
    ],
    brands: ["Sony", "Microsoft", "Nintendo", "Razer", "Logitech", "SteelSeries", "Corsair", "HyperX"],
    promoBanner: {
      text: "New releases every week — free shipping on orders over $75",
      ctaLabel: "Shop Gaming",
      ctaHref: "#/department/gaming"
    }
  },
  {
    slug: "home-kitchen",
    name: "Home & Kitchen",
    tagline: "Make Your House a Home",
    description: "Furniture, appliances, cookware, and decor to transform every room.",
    accentColor: "#1a3a2a",
    heroImage: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Bright modern kitchen with white cabinets, marble countertops, and pendant lighting",
    icon: "🏠",
    subcategories: [
      {
        name: "Furniture",
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
        alt: "Modern gray sofa in a minimalist living room"
      },
      {
        name: "Home Decor",
        image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80",
        alt: "Ceramic vase and dried floral arrangement on a shelf"
      },
      {
        name: "Bedding & Bath",
        image: "https://images.unsplash.com/photo-1582582621979-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Neatly made bed with white linen bedding and stacked pillows"
      },
      {
        name: "Kitchen Appliances",
        image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=600&q=80",
        alt: "Stainless steel kitchen appliances including a coffee maker and blender"
      },
      {
        name: "Cookware & Dining",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
        alt: "Cast iron skillet and copper saucepan set on a kitchen counter"
      },
      {
        name: "Lighting",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
        alt: "Warm-toned table lamp casting soft light on a side table"
      },
      {
        name: "Storage & Organization",
        image: "https://images.unsplash.com/photo-1558618047-3b7a0a9d6e5b?auto=format&fit=crop&w=600&q=80",
        alt: "Neatly organized closet with labeled storage bins and baskets"
      },
      {
        name: "Cleaning Supplies",
        image: "https://images.unsplash.com/photo-1563453392-9a8abf4b5a8e?auto=format&fit=crop&w=600&q=80",
        alt: "Eco-friendly cleaning spray bottles and microfiber cloths"
      }
    ],
    brands: ["Ninja", "KitchenAid", "Dyson", "Instant Pot", "Philips", "OXO", "Le Creuset", "Cuisinart"],
    promoBanner: {
      text: "Free shipping on all furniture orders over $200",
      ctaLabel: "Shop Home & Kitchen",
      ctaHref: "#/department/home-kitchen"
    }
  },
  {
    slug: "electronics",
    name: "Electronics",
    tagline: "Tech That Works for You",
    description: "The latest phones, laptops, audio, cameras, and smart home devices.",
    accentColor: "#0a1628",
    heroImage: "https://images.unsplash.com/photo-1588872657578-7eaee490d336?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Slim laptop open on a clean white desk with minimal accessories",
    icon: "💻",
    subcategories: [
      {
        name: "Phones & Tablets",
        image: "https://images.unsplash.com/photo-1598327105854-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Modern smartphone displaying a home screen on a marble surface"
      },
      {
        name: "Laptops & Computers",
        image: "https://images.unsplash.com/photo-1588872657578-7eaee490d336?auto=format&fit=crop&w=600&q=80",
        alt: "Thin-and-light laptop open on a desk with a coffee cup nearby"
      },
      {
        name: "TVs & Audio",
        image: "https://images.unsplash.com/photo-1593642632515-6e9d0e0b3534?auto=format&fit=crop&w=600&q=80",
        alt: "Large flat-screen TV mounted on a living room wall"
      },
      {
        name: "Headphones & Speakers",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
        alt: "Over-ear noise-cancelling headphones on a wooden surface"
      },
      {
        name: "Cameras",
        image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80",
        alt: "Mirrorless camera with a 50mm lens resting on a table"
      },
      {
        name: "Smart Home",
        image: "https://images.unsplash.com/photo-1558618047-3b7a0a9d6e5b?auto=format&fit=crop&w=600&q=80",
        alt: "Smart speaker on a kitchen counter next to a tablet showing a home automation app"
      },
      {
        name: "Wearables",
        image: "https://images.unsplash.com/photo-1434493789572-2f7a1b0d4e2b?auto=format&fit=crop&w=600&q=80",
        alt: "Smartwatch on a wrist displaying fitness metrics"
      },
      {
        name: "Chargers & Cables",
        image: "https://images.unsplash.com/photo-1583394838336-aef2de1c3b7e?auto=format&fit=crop&w=600&q=80",
        alt: "USB-C charging cables and a multi-port charging hub on a desk"
      }
    ],
    brands: ["Apple", "Samsung", "Sony", "Bose", "Anker", "Google", "LG", "Canon"],
    promoBanner: {
      text: "Up to 20% off selected Apple products this week",
      ctaLabel: "Shop Electronics",
      ctaHref: "#/department/electronics"
    }
  },
  {
    slug: "fashion",
    name: "Fashion",
    tagline: "Style That Moves with You",
    description: "Clothing, shoes, bags, watches, and accessories for every occasion.",
    accentColor: "#1a0a2e",
    heroImage: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Bright fashion boutique interior with curated clothing racks and warm lighting",
    icon: "👗",
    subcategories: [
      {
        name: "Men",
        image: "https://images.unsplash.com/photo-1550246981-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Men's smart casual outfit laid flat on a white background"
      },
      {
        name: "Women",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
        alt: "Women's summer dress collection displayed on a rack"
      },
      {
        name: "Kids",
        image: "https://images.unsplash.com/photo-1522771739849-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Colorful children's clothing items folded on a wooden shelf"
      },
      {
        name: "Shoes",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        alt: "Assorted sneakers and casual shoes arranged on a clean background"
      },
      {
        name: "Bags & Luggage",
        image: "https://images.unsplash.com/photo-1548036161-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Leather tote bag and hardshell luggage set on a marble floor"
      },
      {
        name: "Watches",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        alt: "Classic analog wristwatch on a dark textured surface"
      },
      {
        name: "Jewelry",
        image: "https://images.unsplash.com/photo-1515562429493-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Gold necklace and earrings arranged on a velvet jewelry tray"
      },
      {
        name: "Accessories",
        image: "https://images.unsplash.com/photo-1554995207-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Sunglasses, belt, and scarf arranged as a fashion accessories flatlay"
      }
    ],
    brands: ["Nike", "Adidas", "Zara", "Levi's", "Fossil", "Coach", "Ray-Ban", "Calvin Klein"],
    promoBanner: {
      text: "New season arrivals — up to 30% off selected styles",
      ctaLabel: "Shop Fashion",
      ctaHref: "#/department/fashion"
    }
  },
  {
    slug: "beauty-health",
    name: "Beauty & Health",
    tagline: "Feel Good, Look Great",
    description: "Skincare, makeup, hair care, wellness, and personal care essentials.",
    accentColor: "#2a0a1a",
    heroImage: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Skincare product flatlay with serums, moisturizer, and facial mist on a pastel background",
    icon: "✨",
    subcategories: [
      {
        name: "Skincare",
        image: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80",
        alt: "Skincare routine products including cleanser, toner, and moisturizer"
      },
      {
        name: "Makeup",
        image: "https://images.unsplash.com/photo-1586495777744-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Open makeup palette with eyeshadows and lip products on a vanity"
      },
      {
        name: "Hair Care",
        image: "https://images.unsplash.com/photo-1522337360820-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Hair care products including shampoo, conditioner, and a wide-tooth comb"
      },
      {
        name: "Fragrances",
        image: "https://images.unsplash.com/photo-1585751119651-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Glass perfume bottle with floral accents on a marble shelf"
      },
      {
        name: "Personal Care",
        image: "https://images.unsplash.com/photo-1526045431048-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Personal care essentials including razors, toothbrushes, and deodorant"
      },
      {
        name: "Vitamins & Wellness",
        image: "https://images.unsplash.com/photo-1550411357-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Vitamin supplement bottles and capsules on a light background"
      }
    ],
    brands: ["CeraVe", "The Ordinary", "L'Oréal", "Maybelline", "Dyson", "Neutrogena", "Clinique", "NYX"],
    promoBanner: {
      text: "Buy 2 skincare items, get 15% off",
      ctaLabel: "Shop Beauty & Health",
      ctaHref: "#/department/beauty-health"
    }
  },
  {
    slug: "sports-outdoors",
    name: "Sports & Outdoors",
    tagline: "Built for the Way You Move",
    description: "Fitness gear, activewear, cycling, camping, and water sports equipment.",
    accentColor: "#0a2010",
    heroImage: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Set of fitness dumbbells on a gym floor with natural light",
    icon: "🏋️",
    subcategories: [
      {
        name: "Fitness Equipment",
        image: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80",
        alt: "Rubber hex dumbbells and a kettlebell arranged on a gym rack"
      },
      {
        name: "Activewear",
        image: "https://images.unsplash.com/photo-1571019614242-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Athletic leggings, sports bra, and running shoes laid out flat"
      },
      {
        name: "Cycling",
        image: "https://images.unsplash.com/photo-1546483875-ad9adf616c6b?auto=format&fit=crop&w=600&q=80",
        alt: "Road bicycle leaning against a sunlit wall outdoors"
      },
      {
        name: "Camping & Hiking",
        image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80",
        alt: "Camping tent pitched in a forest clearing at dusk"
      },
      {
        name: "Team Sports",
        image: "https://images.unsplash.com/photo-1529516548-b4b4e3c56b80?auto=format&fit=crop&w=600&q=80",
        alt: "Soccer ball, basketball, and volleyball grouped together on a court"
      },
      {
        name: "Water Sports",
        image: "https://images.unsplash.com/photo-1530053969535-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Surfboard and snorkeling gear on a sandy beach"
      }
    ],
    brands: ["Nike", "Adidas", "Garmin", "Coleman", "Patagonia", "Trek", "Yeti", "Under Armour"],
    promoBanner: {
      text: "Free shipping on all fitness equipment",
      ctaLabel: "Shop Sports & Outdoors",
      ctaHref: "#/department/sports-outdoors"
    }
  },
  {
    slug: "toys-kids",
    name: "Toys & Kids",
    tagline: "Play, Learn, Grow",
    description: "Toys, baby products, board games, and educational items for all ages.",
    accentColor: "#1a1000",
    heroImage: "https://images.unsplash.com/photo-1566576721-d04c14e73f7b?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Colorful LEGO bricks and assembled models on a bright play table",
    icon: "🧸",
    subcategories: [
      {
        name: "Toys",
        image: "https://images.unsplash.com/photo-1566576721-d04c14e73f7b?auto=format&fit=crop&w=600&q=80",
        alt: "Assorted colorful LEGO bricks and figures on a white surface"
      },
      {
        name: "Baby Products",
        image: "https://images.unsplash.com/photo-1619946794135-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Soft baby toys and a rattle arranged in a nursery"
      },
      {
        name: "School Supplies",
        image: "https://images.unsplash.com/photo-1456324504499-4a9a0836d0b4?auto=format&fit=crop&w=600&q=80",
        alt: "Notebook, colored pencils, ruler, and school stationery on a desk"
      },
      {
        name: "Board Games",
        image: "https://images.unsplash.com/photo-1558618047-3b7a0a9d6e5b?auto=format&fit=crop&w=600&q=80",
        alt: "Open board game with colorful pieces and dice on a table"
      },
      {
        name: "Educational Toys",
        image: "https://images.unsplash.com/photo-1503676260503-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Wooden educational puzzle and shape-sorting toys for toddlers"
      }
    ],
    brands: ["LEGO", "Hasbro", "Fisher-Price", "Melissa & Doug", "Crayola", "VTech", "Mattel", "Play-Doh"],
    promoBanner: {
      text: "Up to 25% off LEGO sets this weekend only",
      ctaLabel: "Shop Toys & Kids",
      ctaHref: "#/department/toys-kids"
    }
  },
  {
    slug: "automotive",
    name: "Automotive",
    tagline: "Drive Better, Every Day",
    description: "Car accessories, electronics, tools, motorcycle gear, and car care products.",
    accentColor: "#0d1520",
    heroImage: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Sleek sports car photographed from a low angle against an open road",
    icon: "🚗",
    subcategories: [
      {
        name: "Car Accessories",
        image: "https://images.unsplash.com/photo-1558980394-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Car interior with seat covers, steering wheel cover, and dashboard organizer"
      },
      {
        name: "Car Electronics",
        image: "https://images.unsplash.com/photo-1565043589-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "GPS navigation unit mounted on a car windshield"
      },
      {
        name: "Tools",
        image: "https://images.unsplash.com/photo-1565043589-2f4c9a3d6b1a?auto=format&fit=crop&w=600&q=80",
        alt: "Set of mechanic tools including wrenches and sockets in a tool chest"
      },
      {
        name: "Motorcycle Gear",
        image: "https://images.unsplash.com/photo-1558981403-b8de736a7f28?auto=format&fit=crop&w=600&q=80",
        alt: "Motorcycle helmet and riding jacket on a bike seat"
      },
      {
        name: "Cleaning & Care",
        image: "https://images.unsplash.com/photo-1563453392-9a8abf4b5a8e?auto=format&fit=crop&w=600&q=80",
        alt: "Car detailing sprays, microfiber cloths, and a bucket for washing"
      }
    ],
    brands: ["Garmin", "3M", "Armor All", "DeWalt", "Michelin", "GoPro", "Bosch", "Turtle Wax"],
    promoBanner: {
      text: "Free installation kit with every car electronics purchase",
      ctaLabel: "Shop Automotive",
      ctaHref: "#/department/automotive"
    }
  },
  {
    slug: "office-stationery",
    name: "Office & Stationery",
    tagline: "Work Smarter, Create More",
    description: "Office furniture, printers, notebooks, pens, and desk accessories.",
    accentColor: "#0a1a2a",
    heroImage: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Clean minimal office desk with a laptop, notebook, pen, and plant",
    icon: "🖊️",
    subcategories: [
      {
        name: "Office Furniture",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
        alt: "Ergonomic office chair at a standing desk in a bright home office"
      },
      {
        name: "Printers & Supplies",
        image: "https://images.unsplash.com/photo-1550345332-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "All-in-one inkjet printer on an office desk with printed documents"
      },
      {
        name: "Notebooks & Pens",
        image: "https://images.unsplash.com/photo-1456324504499-4a9a0836d0b4?auto=format&fit=crop&w=600&q=80",
        alt: "Hardcover notebook open beside a fountain pen and coffee cup"
      },
      {
        name: "Desk Accessories",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
        alt: "Desk organizer, stapler, tape dispenser, and pen holder arranged neatly"
      }
    ],
    brands: ["Herman Miller", "HP", "Brother", "Moleskine", "Staedtler", "Logitech", "BenQ", "Fellowes"],
    promoBanner: {
      text: "Free delivery on all office furniture",
      ctaLabel: "Shop Office & Stationery",
      ctaHref: "#/department/office-stationery"
    }
  },
  {
    slug: "pet-supplies",
    name: "Pet Supplies",
    tagline: "Everything Your Pet Loves",
    description: "Food, toys, accessories, and care products for dogs, cats, fish, and more.",
    accentColor: "#1a0a0a",
    heroImage: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Happy golden retriever sitting outdoors in natural sunlight",
    icon: "🐾",
    subcategories: [
      {
        name: "Dog",
        image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=600&q=80",
        alt: "Dog leash, collar, and chew toys on a wooden floor"
      },
      {
        name: "Cat",
        image: "https://images.unsplash.com/photo-1543466835-adf6df55d7d0?auto=format&fit=crop&w=600&q=80",
        alt: "Cat tree and interactive toys for indoor cats"
      },
      {
        name: "Fish & Aquarium",
        image: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80",
        alt: "Planted freshwater aquarium with colorful tropical fish"
      },
      {
        name: "Pet Food",
        image: "https://images.unsplash.com/photo-1558618047-3b7a0a9d6e5b?auto=format&fit=crop&w=600&q=80",
        alt: "Bags of dry pet food and canned food varieties on a shelf"
      },
      {
        name: "Accessories",
        image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=600&q=80",
        alt: "Pet accessories including a harness, bandana, and travel bowl"
      }
    ],
    brands: ["Royal Canin", "Purina", "PetSafe", "Furbo", "Kong", "Tetra", "Whisker", "Blue Buffalo"],
    promoBanner: {
      text: "Subscribe & save 20% on pet food auto-delivery",
      ctaLabel: "Shop Pet Supplies",
      ctaHref: "#/department/pet-supplies"
    }
  },
  {
    slug: "deals",
    name: "Deals & Offers",
    tagline: "Big Savings, Every Day",
    description: "Flash sales, clearance items, bundles, and special price-drop deals.",
    accentColor: "#7a1500",
    heroImage: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=80",
    heroAlt: "Colorful sale tags and shopping bags representing special discounts and offers",
    icon: "🏷️",
    subcategories: [
      {
        name: "Flash Sales",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
        alt: "Bold red sale sign with limited-time offer tags"
      },
      {
        name: "Clearance",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
        alt: "Clearance rack with marked-down price tags on assorted products"
      },
      {
        name: "Bundles",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
        alt: "Product bundle deal with multiple items grouped together"
      },
      {
        name: "Under $20",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
        alt: "Selection of bargain products priced under twenty dollars"
      },
      {
        name: "Under $50",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80",
        alt: "Value picks and best-sellers all priced under fifty dollars"
      }
    ],
    brands: [],
    promoBanner: {
      text: "New deals added every 24 hours — don't miss out",
      ctaLabel: "Shop Deals & Offers",
      ctaHref: "#/department/deals"
    }
  }
];

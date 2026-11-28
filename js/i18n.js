/**
 * Urmi's Approach — Complete Bilingual i18n Engine (English & Bengali / বাংলা)
 * Persists language preference in localStorage and translates all pages + Admin.
 */
(function () {
  const LS_LANG_KEY = 'urmi_lang_v1';

  const DICT = {
    en: {
      // Brand & Nav
      brandSub: 'Beauty & Fashion',
      navHome: 'Home',
      navAbout: 'About Us',
      navCurated: 'Curated Picks',
      navHowToOrder: 'How to Order',
      navShopProducts: 'Shop Products',
      navBag: 'Bag',
      navOrderBill: 'Order Bill',

      // Hero (index.html)
      heroEyebrow: 'Authentic Botanical Curation',
      heroTitleHtml: 'Curated Skincare,<br><em>Thoughtfully Approached</em>',
      heroLead: 'Handpicked Korean, Japanese, and global skincare rituals selected for gentle barrier care, humid climates, and everyday glow—ordered directly with personal care.',
      heroCtaExplore: 'Explore Products →',
      heroCtaStory: 'Meet the Founder',
      metric1Title: '100%',
      metric1Label: 'Authentic Sourced Batches',
      metric2Title: '1-on-1',
      metric2Label: 'WhatsApp Routine Guidance',
      metric3Title: 'Instant',
      metric3Label: 'Transparent Order Bill',
      heroFloatSub: 'Thoughtful self-care',
      heroArchEyebrow: 'Editorial Inspiration',
      heroArchTitle: 'Botanical Barrier & Glow Care',
      heroFloatSide: 'Daily UV Rituals',
      scrollHint: 'Scroll to discover our story',

      // Pillars
      pillar1: 'Genuine Imported Skincare',
      pillar2: 'Carefully Vetted Formulations',
      pillar3: 'Instant Bill Summary',
      pillar4: 'Personal WhatsApp Checkout',

      // Story
      founderBadge: 'Urmi • Founder',
      founderQuote: '“Great skincare doesn\'t need ten harsh steps. It begins with authentic ingredients, honest guidance, and quiet daily consistency.”',
      founderCitePrefix: '—',
      founderCiteSuffix: 'Founder of',
      storyEyebrow: 'About the Business & Founder',
      storyTitleHtml: 'Why I Started <em>Urmi\'s Approach</em>',
      storyP1Html: 'Finding skincare you can truly trust shouldn\'t feel like a gamble. <strong>Urmi\'s Approach — Beauty &amp; Fashion</strong> was born from a simple promise: bringing genuine, gentle, and effective skincare, haircare, and everyday beauty essentials straight to people who care about what touches their skin.',
      storyP2Html: 'Every bottle, cleanser, sunscreen, and fragrance mist added to our shelves is thoughtfully selected by <span data-founder-name>Urmi</span>—focusing on barrier-friendly actives, transparent pricing, and personal WhatsApp support so you always pick what truly suits your skin.',
      storyCard1Title: '100% Authentic',
      storyCard1Desc: 'Trusted original imports with zero guesswork or counterfeit clutter.',
      storyCard2Title: 'Personal Advice',
      storyCard2Desc: 'Direct conversation before confirming your order—ask about your skin type anytime.',
      storyCard3Title: 'Simple Billing',
      storyCard3Desc: 'Build your bag, inspect your exact bill, and send your order in one tap on WhatsApp.',

      // Curated Section
      curatedEyebrow: 'From Our Shelves',
      curatedTitleHtml: 'Curated Skincare <em>Highlights</em>',
      curatedSubtitle: 'Explore our live catalog as products are added—filter by budget, build your bill, and order effortlessly.',
      moodboardPill: 'Fresh Collection Incoming',
      moodboardTitle: 'Our Shelves Are Being Thoughtfully Curated',
      moodboardDesc: 'New authentic skincare, sun care, and beauty essentials are being uploaded by our team. Once added in the Admin Studio, featured picks will appear right here automatically.',
      moodboardBtnProducts: 'Visit Products Page →',
      moodboardBtnAdmin: 'Admin Upload Portal',
      exploreFullCatalog: 'Explore Full Collection ({count}) →',

      // How to Order
      orderEyebrow: 'Effortless Shopping',
      orderTitleHtml: 'How Ordering Works in <em>3 Simple Steps</em>',
      step1Title: 'Browse & Filter by Price',
      step1Desc: 'Visit the Products page to explore available items, filter by category or budget range, and read product details.',
      step2Title: 'Build Your Order Bill',
      step2Desc: 'Add your chosen essentials to your bag and review an instant, transparent bill with subtotal and delivery info.',
      step3Title: 'Proceed on WhatsApp',
      step3Desc: 'Click “Proceed to Buy” and your exact order bill opens straight in WhatsApp—no complex checkout or card gateways needed.',
      waDeskTitle: 'Concierge',
      waDeskSub: 'Direct WhatsApp Order Desk',
      waNoGateway: 'No Payment Gateway Needed',
      waBubbleOut: 'Hello Urmi\'s Approach! Here is my Order Bill from the website. Please confirm availability & delivery.',
      waBubbleIn: 'Hello! Received your order bill. Everything is in stock—we\'ll confirm your dispatch and share routine tips right away!',
      waPreviewPrompt: 'Ready to browse or build your order?',
      waPreviewBtn: 'Go to Products Catalog →',

      // Footer & Floating Widget
      footerCtaEyebrow: 'Personal Skincare Concierge',
      footerCtaTitleHtml: 'Questions about your routine or order? <em>Reach us directly.</em>',
      footerCtaProductsEyebrow: 'Need Help Choosing?',
      footerCtaProductsTitleHtml: 'Ask for skin-type guidance or order help <em>directly.</em>',
      footerBtnWa: 'WhatsApp Us',
      footerBtnFb: 'Facebook Page',
      footerBtnCall: 'Call',
      footerMission: 'Curated authentic skincare, haircare, and self-care essentials chosen personally by Urmi and delivered with care.',
      footerMissionProducts: 'Authentic skincare & self-care essentials ordered directly with transparent billing.',
      footerExplore: 'Explore',
      footerShopBilling: 'Shop & Billing',
      footerSupport: 'Order Support',
      footerAllProducts: 'All Products',
      footerViewBill: 'View Order Bill',
      footerOpenBill: 'Open Order Bill',
      footerChatWa: 'Chat on WhatsApp',
      footerAdminStudio: 'Admin Studio',
      footerContactDetails: 'Contact Details',
      footerPhoneWa: 'Phone & WhatsApp',
      footerFacebook: 'Facebook',
      footerStudio: 'Studio',
      footerRights: 'All rights reserved.',
      footerTagline: '100% Authentic Skincare & Self-Care',
      footerTaglineProducts: 'WhatsApp Direct Ordering',
      floatWa: 'WhatsApp',
      floatFb: 'Facebook',
      floatCall: 'Call Us',

      // Products Page
      breadcrumbHome: 'Home',
      breadcrumbProducts: 'Products',
      catalogTitleHtml: 'The Curated <em>Collection</em>',
      catalogSubtitle: 'Filter by category or budget, build your transparent order bill, and send it straight to WhatsApp when ready.',
      loadingCatalog: 'Loading catalog…',
      loadingCatalogGrid: 'Loading curated skincare collection…',
      loadingHighlights: 'Loading curated highlights…',
      searchPlaceholder: 'Search by product name, brand, or skin concern…',
      sortFeatured: 'Sort: Featured First',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortNewest: 'Newest Added',
      priceRangeLabel: 'Price Range:',
      minPlaceholder: 'Min',
      maxPlaceholder: 'Max',
      allPrices: 'All Prices',
      underPrice: 'Under {sym}1,000',
      midPrice: '{sym}1,000 – {sym}2,000',
      abovePrice: 'Above {sym}2,000',
      upToPrice: 'Up to {price}',
      allLabel: 'All',
      productsCountZero: '0 Products Uploaded',
      productsCountAvailable: '{count} {unit} Available',
      productSingular: 'Product',
      productPlural: 'Products',
      emptyCatalogEyebrow: 'Fresh Shelves Incoming',
      emptyCatalogTitle: 'No Products Listed Yet',
      emptyCatalogDesc: 'Our skincare & beauty catalog is waiting for the store admin to upload products with photos, prices, and descriptions.',
      emptyCatalogBtnAdmin: 'Upload Products in Admin Studio →',
      emptyCatalogBtnHome: 'Back to Home',
      noMatchTitle: 'No products match these filters',
      noMatchDesc: 'Try clearing your search or widening the price range.',
      resetFiltersBtn: 'Reset All Filters',
      inStock: 'In Stock',
      outOfStock: 'Out of Stock',
      currentlyOutOfStock: 'Currently Out of Stock',
      addToBag: '+ Add to Bag',
      addToBagShort: 'Add to Bag',
      addToOrderBill: 'Add to Order Bill',
      buyNow: 'Buy Now',
      inBagQty: '{qty} in bag',
      eachLabel: 'each',
      removeLabel: 'Remove',

      // Category names
      cat_All: 'All',
      cat_Cleansers: 'Cleansers',
      cat_Serums: 'Serums',
      cat_Moisturizers: 'Moisturizers',
      cat_Sunscreens: 'Sunscreens',
      'cat_Kits & Sets': 'Kits & Sets',
      'cat_Hair & Body': 'Hair & Body',
      'cat_Fragrance & Lip': 'Fragrance & Lip',
      cat_Skincare: 'Other Skincare',

      // Bill Drawer
      billTitle: 'Your Order Bill',
      billItemsSelected: '{count} {unit} selected',
      itemSingular: 'item',
      itemPlural: 'items',
      mobileBagSummary: '{count} item(s) • {total}',
      mobileViewBill: 'View Bill & Buy →',
      emptyBillTitle: 'Your Order Bill is Empty',
      emptyBillDesc: 'Add products from the catalog to build your itemized bill and send it on WhatsApp.',
      continueBrowsing: 'Continue Browsing',
      deliveryDetailsTitle: 'Delivery Details (Included in WhatsApp Bill)',
      custNameLabel: 'Your Name',
      custNamePh: 'e.g., Samira Rahman',
      custPhoneLabel: 'Phone / WhatsApp',
      custPhonePh: 'e.g., 017XXXXXXXX',
      custAddressLabel: 'Delivery Address',
      custAddressPh: 'House, Road, Area, City',
      custNotesLabel: 'Skin Type or Note (Optional)',
      custNotesPh: 'Any questions or preferred delivery time?',
      itemsSubtotal: 'Items Subtotal',
      deliveryCharge: 'Delivery Charge',
      freeAboveNote: '(Free above {amount})',
      freeLabel: 'Free',
      totalBill: 'Total Bill',
      proceedWhatsappBtn: 'Proceed to Buy on WhatsApp →',
      copyBillBtn: 'Copy Bill Text',
      clearBagBtn: 'Clear Bag',
      toastAdded: 'Added "{name}" to your bill',
      toastCopied: 'Order bill copied to clipboard!',
      toastReadyWa: 'Ready to send via WhatsApp',

      // WhatsApp Order Text
      waGreeting: 'Hello *{business}*! I would like to place an order:',
      waBillHeader: '*ORDER BILL*',
      waQtyLine: '   Qty: {qty} × {unit} = {total}',
      waSubtotal: 'Subtotal: {amount}',
      waDelivery: 'Delivery: {amount}',
      waTotalPayable: '*Total Payable: {amount}*',
      waCustHeader: '*CUSTOMER DETAILS*',
      waCustName: 'Name: {val}',
      waCustPhone: 'Phone: {val}',
      waCustAddr: 'Address: {val}',
      waCustNote: 'Skin / Order Note: {val}',
      waClosing: 'Please confirm availability and payment details. Thank you!',

      // Page Loaders
      loaderOpeningStore: "Opening Urmi's Approach…",
      loaderOpeningProducts: 'Opening Curated Products…',
      loaderOpeningAdmin: 'Opening Admin Studio…',
      loaderReturningHome: 'Returning Home…',
      loaderCheckingSession: 'Checking Admin Session…',
      loaderSigningOut: 'Signing out…',

      // Admin Studio
      adminBrandSub: 'Inventory & Store Admin',
      modeCloud: 'Supabase Cloud Connected',
      modeLocal: 'Local Preview Mode',
      viewProductsPage: 'View Products Page →',
      signOut: 'Sign Out',
      authEyebrow: 'Store Owner Portal',
      authTitle: 'Admin Studio Sign In',
      authSubCloud: 'Sign in with your Supabase Admin email & password to manage products and images.',
      authSubLocal: 'Running in Local Preview Mode. Connect Supabase in js/config.js anytime for live cloud storage.',
      authEmailLabel: 'Admin Email',
      authPassLabel: 'Password',
      authLocalPassLabel: 'Local Admin Passcode (default: urmi2026)',
      authPassPh: 'Enter password',
      authUnlockBtn: 'Unlock Admin Studio →',
      authSigningIn: 'Signing in…',
      kpiTotal: 'Total Products',
      kpiInStock: 'In Stock',
      kpiFeatured: 'Featured on Landing',
      kpiWaDesk: 'WhatsApp Order Desk',
      tabInventory: 'Inventory',
      tabAddProduct: '+ Add Product',
      tabEditProduct: '✎ Edit Product',
      tabSettings: 'Settings',
      formAddHeading: 'Add New Product',
      formEditHeading: 'Edit Product',
      clearBtn: 'Clear',
      formSubDesc: 'Upload a photo and fill in details. Changes update the live storefront immediately.',
      prodNameLabel: 'Product Name *',
      prodNamePh: 'e.g., Madagascar Centella Ampoule',
      prodBrandLabel: 'Brand',
      prodBrandPh: 'e.g., SKIN1004',
      prodCategoryLabel: 'Category *',
      prodPriceLabel: 'Price *',
      prodCompareLabel: 'Original Price (Optional)',
      prodSizeLabel: 'Size / Volume',
      prodSizePh: 'e.g., 50 ml',
      prodConcernLabel: 'Skin Concern / Tag',
      prodConcernPh: 'e.g., Barrier Repair',
      prodBadgeLabel: 'Highlight Badge (Optional)',
      prodBadgePh: 'e.g., Best Seller / New Arrival',
      prodDescLabel: 'Short Description',
      prodDescPh: 'Key ingredients, skin type suitability, and how it feels…',
      prodPhotoLabel: 'Product Photo *',
      uploadHintDefault: 'Upload from device or paste an image URL below',
      uploadInProgress: 'Uploading image…',
      uploadDoneCloud: 'Uploaded to Supabase Storage!',
      uploadDoneLocal: 'Ready (compressed local preview)',
      uploadFailPrefix: 'Upload failed: ',
      prodImageUrlPh: 'Image URL or path (auto-filled on upload)',
      toggleFeaturedLabel: 'Feature on Landing Page',
      toggleInStockLabel: 'In Stock & Visible to Customers',
      saveProductBtn: 'Save Product to Catalog',
      savingProductBtn: 'Saving…',
      invHeading: 'Catalog Inventory',
      invSubDesc: 'Manage uploaded items, toggle stock or featured picks, or delete products.',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      adminSearchPh: 'Search inventory by name, brand, or category…',
      allCategoriesOpt: 'All Categories',
      loadingInventory: 'Loading inventory…',
      emptyInvTitle: 'No Products Uploaded Yet',
      emptyInvMatchTitle: 'No Matching Products',
      emptyInvDesc: 'Use the Add Product form to upload your first product and photo.',
      addFirstProdBtn: '+ Add First Product',
      markInStock: 'Mark In Stock',
      markOutStock: 'Mark Out',
      settingsHeading: 'Store & WhatsApp Settings',
      settingsDesc: 'Configure where customer order bills are sent on WhatsApp and set your currency & delivery fee.',
      setBusinessLabel: 'Business Name',
      setFounderLabel: 'Founder Name',
      setWaLabel: 'WhatsApp Number (with country code)',
      setCurrencyLabel: 'Currency Symbol',
      setDeliveryLabel: 'Delivery Fee',
      setFreeThresholdLabel: 'Free Delivery Above (0 = none)',
      saveSettingsBtn: 'Save Store Settings',
      toastProdUpdated: 'Product updated!',
      toastProdAdded: 'Product added to catalog!',
      toastProdRemoved: 'Product removed.',
      toastStockIn: 'Marked as In Stock!',
      toastStockOut: 'Marked as Out of Stock',
      toastFeatAdd: 'Featured on Landing Page!',
      toastFeatRem: 'Removed from Landing Page highlights',
      toastSettingsSaved: 'Store & WhatsApp settings saved!',
      toastImported: 'Imported {count} product(s)!',
      confirmDelete: 'Delete "{name}" from the catalog?'
    },

    bn: {
      // Brand & Nav
      brandSub: 'বিউটি অ্যান্ড ফ্যাশন',
      navHome: 'হোম',
      navAbout: 'আমাদের সম্পর্কে',
      navCurated: 'বাছাইকৃত পণ্য',
      navHowToOrder: 'অর্ডার প্রক্রিয়া',
      navShopProducts: 'সকল পণ্য দেখুন',
      navBag: 'ব্যাগ',
      navOrderBill: 'অর্ডার বিল',

      // Hero (index.html)
      heroEyebrow: 'খাঁটি বোটানিক্যাল স্কিনকেয়ার সংগ্রহ',
      heroTitleHtml: 'যত্নে বাছাইকৃত স্কিনকেয়ার,<br><em>আপনার ত্বকের সঠিক সঙ্গী</em>',
      heroLead: 'সংবেদনশীল ও আর্দ্র আবহাওয়ার উপযোগী আসল কোরিয়ান, জাপানিজ ও বিশ্বমানের স্কিনকেয়ার পণ্য—সরাসরি ব্যক্তিগত পরামর্শ ও সহজ অর্ডার সুবিধাসহ।',
      heroCtaExplore: 'পণ্য দেখুন →',
      heroCtaStory: 'প্রতিষ্ঠাতার গল্প',
      metric1Title: '১০০%',
      metric1Label: 'আসল ও যাচাইকৃত পণ্য',
      metric2Title: '১-অন-১',
      metric2Label: 'হোয়াটসঅ্যাপ রুটিন পরামর্শ',
      metric3Title: 'তাৎক্ষণিক',
      metric3Label: 'স্বচ্ছ অর্ডার বিল',
      heroFloatSub: 'যত্নশীল সেলফ-কেয়ার',
      heroArchEyebrow: 'বিশেষ অনুপ্রেরণা',
      heroArchTitle: 'স্কিন ব্যারিয়ার ও গ্লো কেয়ার',
      heroFloatSide: 'দৈনিক সান প্রোটেকশন',
      scrollHint: 'আমাদের গল্প জানতে নিচে স্ক্রল করুন',

      // Pillars
      pillar1: '১০০% আসল আমদানিকৃত স্কিনকেয়ার',
      pillar2: 'যত্নসহকারে যাচাইকৃত ফর্মুলা',
      pillar3: 'তাৎক্ষণিক অর্ডার বিল সামারি',
      pillar4: 'সহজ হোয়াটসঅ্যাপ অর্ডার',

      // Story
      founderBadge: 'উর্মি • প্রতিষ্ঠাতা',
      founderQuote: '“সুন্দর ত্বকের জন্য ১০টি কঠিন ধাপের প্রয়োজন নেই। প্রয়োজন শুধু খাঁটি উপাদান, সঠিক পরামর্শ এবং প্রতিদিনের নিয়মিত যত্ন।”',
      founderCitePrefix: '—',
      founderCiteSuffix: 'প্রতিষ্ঠাতা,',
      storyEyebrow: 'ব্যবসা ও প্রতিষ্ঠাতার পরিচিতি',
      storyTitleHtml: 'কেন শুরু করলাম <em>Urmi\'s Approach</em>',
      storyP1Html: 'নির্ভরযোগ্য স্কিনকেয়ার খুঁজে পাওয়া কখনোই অনিশ্চয়তার বিষয় হওয়া উচিত নয়। <strong>Urmi\'s Approach — Beauty &amp; Fashion</strong>-এর জন্ম একটি সহজ প্রতিশ্রুতি থেকে—আসল, কোমল এবং কার্যকর স্কিনকেয়ার, হেয়ারকেয়ার ও বিউটি পণ্য সবার কাছে পৌঁছে দেওয়া।',
      storyP2Html: 'আমাদের শেলফের প্রতিটি ক্লিনজার, সিরাম, সানস্ক্রিন ও সুগন্ধি <span data-founder-name>উর্মি</span> নিজেই যাচাই করে নির্বাচন করেন—যাতে সঠিক দাম ও হোয়াটসঅ্যাপে ব্যক্তিগত পরামর্শের মাধ্যমে আপনি আপনার ত্বকের জন্য সেরা পণ্যটি বেছে নিতে পারেন।',
      storyCard1Title: '১০০% আসল পণ্য',
      storyCard1Desc: 'নকল বা মানহীন পণ্যের কোনো ঝুঁকি ছাড়া বিশ্বস্ত ও আসল কালেকশন।',
      storyCard2Title: 'ব্যক্তিগত পরামর্শ',
      storyCard2Desc: 'অর্ডার নিশ্চিত করার আগে সরাসরি ত্বকের ধরন অনুযায়ী পরামর্শ নিন।',
      storyCard3Title: 'সহজ বিলিং ব্যবস্থা',
      storyCard3Desc: 'পণ্য ব্যাগে যোগ করুন, স্পষ্ট বিল দেখুন এবং এক ক্লিকে হোয়াটসঅ্যাপে অর্ডার পাঠান।',

      // Curated Section
      curatedEyebrow: 'আমাদের কালেকশন',
      curatedTitleHtml: 'বাছাইকৃত <em>বিশেষ পণ্য</em>',
      curatedSubtitle: 'নতুন পণ্য যোগ হওয়ার সাথে সাথে এখানে দেখুন—বাজেট অনুযায়ী ফিল্টার করুন এবং সহজেই বিল তৈরি করুন।',
      moodboardPill: 'নতুন কালেকশন আসছে',
      moodboardTitle: 'আমাদের শেলফ যত্নসহকারে সাজানো হচ্ছে',
      moodboardDesc: 'নতুন আসল স্কিনকেয়ার, সানস্ক্রিন ও বিউটি পণ্য শীঘ্রই অ্যাডমিন স্টুডিও থেকে আপলোড করা হবে। আপলোড হলেই নির্বাচিত পণ্যগুলো এখানে দেখা যাবে।',
      moodboardBtnProducts: 'পণ্য পেজে যান →',
      moodboardBtnAdmin: 'অ্যাডমিন প্যানেল',
      exploreFullCatalog: 'সম্পূর্ণ কালেকশন দেখুন ({count}) →',

      // How to Order
      orderEyebrow: 'সহজ শপিং অভিজ্ঞতা',
      orderTitleHtml: 'মাত্র <em>৩টি সহজ ধাপে</em> অর্ডার করুন',
      step1Title: 'পণ্য দেখুন ও দাম ফিল্টার করুন',
      step1Desc: 'পণ্য পেজে গিয়ে ক্যাটাগরি বা আপনার বাজেট অনুযায়ী পছন্দের স্কিনকেয়ার পণ্য খুঁজে নিন।',
      step2Title: 'অর্ডার বিল তৈরি করুন',
      step2Desc: 'পছন্দের পণ্য ব্যাগে যোগ করে ডেলিভারি চার্জসহ স্বচ্ছ অর্ডার বিল দেখে নিন।',
      step3Title: 'হোয়াটসঅ্যাপে অর্ডার পাঠান',
      step3Desc: '“হোয়াটসঅ্যাপে কিনুন” বাটনে ক্লিক করলেই আপনার সম্পূর্ণ বিল সরাসরি হোয়াটসঅ্যাপে চলে যাবে—কোনো পেমেন্ট গেটওয়ে ঝামেলা নেই।',
      waDeskTitle: 'কনসিয়ার্জ',
      waDeskSub: 'সরাসরি হোয়াটসঅ্যাপ অর্ডার ডেস্ক',
      waNoGateway: 'পেমেন্ট গেটওয়ে প্রয়োজন নেই',
      waBubbleOut: 'হ্যালো Urmi\'s Approach! ওয়েবসাইট থেকে আমার অর্ডার বিলটি পাঠালাম। অনুগ্রহ করে স্টক ও ডেলিভারি নিশ্চিত করবেন।',
      waBubbleIn: 'হ্যালো! আপনার অর্ডার বিল পেয়েছি। সব পণ্য স্টকে আছে—আমরা দ্রুত ডেলিভারি ও ব্যবহারের পরামর্শ জানিয়ে দিচ্ছি!',
      waPreviewPrompt: 'পণ্য দেখতে বা অর্ডার বিল তৈরি করতে প্রস্তুত?',
      waPreviewBtn: 'সকল পণ্য দেখুন →',

      // Footer & Floating Widget
      footerCtaEyebrow: 'ব্যক্তিগত স্কিনকেয়ার কনসিয়ার্জ',
      footerCtaTitleHtml: 'রুটিন বা অর্ডার নিয়ে কোনো প্রশ্ন আছে? <em>সরাসরি যোগাযোগ করুন।</em>',
      footerCtaProductsEyebrow: 'সঠিক পণ্য বেছে নিতে সাহায্য চাই?',
      footerCtaProductsTitleHtml: 'ত্বকের ধরন অনুযায়ী পরামর্শ বা অর্ডারের জন্য <em>সরাসরি কথা বলুন।</em>',
      footerBtnWa: 'হোয়াটসঅ্যাপ করুন',
      footerBtnFb: 'ফেসবুক পেজ',
      footerBtnCall: 'কল করুন',
      footerMission: 'উর্মির নিজ হাতে বাছাইকৃত খাঁটি স্কিনকেয়ার, হেয়ারকেয়ার ও সেলফ-কেয়ার পণ্য।',
      footerMissionProducts: 'স্বচ্ছ বিল ও সরাসরি হোয়াটসঅ্যাপ অর্ডার সুবিধাসহ আসল স্কিনকেয়ার পণ্য।',
      footerExplore: 'অন্বেষণ করুন',
      footerShopBilling: 'শপ ও বিলিং',
      footerSupport: 'অর্ডার সহায়তা',
      footerAllProducts: 'সকল পণ্য',
      footerViewBill: 'অর্ডার বিল দেখুন',
      footerOpenBill: 'অর্ডার বিল খুলুন',
      footerChatWa: 'হোয়াটসঅ্যাপে চ্যাট করুন',
      footerAdminStudio: 'অ্যাডমিন স্টুডিও',
      footerContactDetails: 'যোগাযোগের তথ্য',
      footerPhoneWa: 'ফোন ও হোয়াটসঅ্যাপ',
      footerFacebook: 'ফেসবুক',
      footerStudio: 'স্টুডিও',
      footerRights: 'সর্বস্বত্ব সংরক্ষিত।',
      footerTagline: '১০০% আসল স্কিনকেয়ার ও সেলফ-কেয়ার',
      footerTaglineProducts: 'সরাসরি হোয়াটসঅ্যাপ অর্ডার',
      floatWa: 'হোয়াটসঅ্যাপ',
      floatFb: 'ফেসবুক',
      floatCall: 'কল করুন',

      // Products Page
      breadcrumbHome: 'হোম',
      breadcrumbProducts: 'সকল পণ্য',
      catalogTitleHtml: 'আমাদের বাছাইকৃত <em>কালেকশন</em>',
      catalogSubtitle: 'ক্যাটাগরি বা বাজেট অনুযায়ী ফিল্টার করুন, আপনার অর্ডার বিল তৈরি করুন এবং সরাসরি হোয়াটসঅ্যাপে পাঠান।',
      loadingCatalog: 'ক্যাটালগ লোড হচ্ছে…',
      loadingCatalogGrid: 'বাছাইকৃত স্কিনকেয়ার কালেকশন লোড হচ্ছে…',
      loadingHighlights: 'নির্বাচিত পণ্য লোড হচ্ছে…',
      searchPlaceholder: 'পণ্যের নাম, ব্র্যান্ড বা ত্বকের ধরন দিয়ে খুঁজুন…',
      sortFeatured: 'সাজান: বিশেষ পণ্য আগে',
      sortPriceAsc: 'দাম: কম থেকে বেশি',
      sortPriceDesc: 'দাম: বেশি থেকে কম',
      sortNewest: 'নতুন যোগকৃত',
      priceRangeLabel: 'দামের সীমা:',
      minPlaceholder: 'সর্বনিম্ন',
      maxPlaceholder: 'সর্বোচ্চ',
      allPrices: 'সব দাম',
      underPrice: '{sym}১,০০০-এর নিচে',
      midPrice: '{sym}১,০০০ – {sym}২,০০০',
      abovePrice: '{sym}২,০০০-এর উপরে',
      upToPrice: 'সর্বোচ্চ {price}',
      allLabel: 'সবগুলো',
      productsCountZero: '০টি পণ্য আপলোড করা হয়েছে',
      productsCountAvailable: '{count}টি পণ্য পাওয়া যাচ্ছে',
      productSingular: 'পণ্য',
      productPlural: 'পণ্য',
      emptyCatalogEyebrow: 'নতুন শেলফ সাজানো হচ্ছে',
      emptyCatalogTitle: 'এখনো কোনো পণ্য যোগ করা হয়নি',
      emptyCatalogDesc: 'আমাদের অ্যাডমিন প্যানেল থেকে ছবি, দাম ও বিবরণসহ পণ্য আপলোড করা হলে এখানে দেখা যাবে।',
      emptyCatalogBtnAdmin: 'অ্যাডমিন স্টুডিওতে পণ্য আপলোড করুন →',
      emptyCatalogBtnHome: 'হোমে ফিরে যান',
      noMatchTitle: 'এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি',
      noMatchDesc: 'সার্চ পরিবর্তন করুন বা দামের সীমা বাড়িয়ে দেখুন।',
      resetFiltersBtn: 'সব ফিল্টার রিসেট করুন',
      inStock: 'স্টকে আছে',
      outOfStock: 'স্টক শেষ',
      currentlyOutOfStock: 'বর্তমানে স্টকে নেই',
      addToBag: '+ ব্যাগে যোগ করুন',
      addToBagShort: 'ব্যাগে যোগ করুন',
      addToOrderBill: 'অর্ডার বিলে যোগ করুন',
      buyNow: 'এখনই কিনুন',
      inBagQty: 'ব্যাগে {qty}টি',
      eachLabel: 'প্রতিটি',
      removeLabel: 'মুছুন',

      // Category names
      cat_All: 'সবগুলো',
      cat_Cleansers: 'ক্লিনজার',
      cat_Serums: 'সিরাম',
      cat_Moisturizers: 'ময়েশ্চারাইজার',
      cat_Sunscreens: 'সানস্ক্রিন',
      'cat_Kits & Sets': 'কিট ও সেট',
      'cat_Hair & Body': 'হেয়ার ও বডি',
      'cat_Fragrance & Lip': 'সুগন্ধি ও লিপ',
      cat_Skincare: 'অন্যান্য স্কিনকেয়ার',

      // Bill Drawer
      billTitle: 'আপনার অর্ডার বিল',
      billItemsSelected: '{count}টি পণ্য নির্বাচিত',
      itemSingular: 'টি',
      itemPlural: 'টি',
      mobileBagSummary: '{count}টি পণ্য • {total}',
      mobileViewBill: 'বিল দেখুন ও কিনুন →',
      emptyBillTitle: 'আপনার অর্ডার বিল খালি',
      emptyBillDesc: 'ক্যাটালগ থেকে পণ্য যোগ করে আপনার অর্ডার বিল তৈরি করুন এবং হোয়াটসঅ্যাপে পাঠান।',
      continueBrowsing: 'আরও পণ্য দেখুন',
      deliveryDetailsTitle: 'ডেলিভারির তথ্য (হোয়াটসঅ্যাপ বিলে যুক্ত হবে)',
      custNameLabel: 'আপনার নাম',
      custNamePh: 'যেমন: সামিরা রহমান',
      custPhoneLabel: 'ফোন / হোয়াটসঅ্যাপ নম্বর',
      custPhonePh: 'যেমন: 017XXXXXXXX',
      custAddressLabel: 'ডেলিভারির ঠিকানা',
      custAddressPh: 'বাসা, রোড, এলাকা, শহর',
      custNotesLabel: 'ত্বকের ধরন বা নোট (ঐচ্ছিক)',
      custNotesPh: 'কোনো প্রশ্ন বা ডেলিভারির সময় থাকলে লিখুন…',
      itemsSubtotal: 'পণ্যের মোট মূল্য',
      deliveryCharge: 'ডেলিভারি চার্জ',
      freeAboveNote: '({amount}-এর উপরে ফ্রি)',
      freeLabel: 'ফ্রি',
      totalBill: 'সর্বমোট বিল',
      proceedWhatsappBtn: 'হোয়াটসঅ্যাপে অর্ডার নিশ্চিত করুন →',
      copyBillBtn: 'বিল টেক্সট কপি করুন',
      clearBagBtn: 'ব্যাগ খালি করুন',
      toastAdded: '"{name}" আপনার বিলে যোগ হয়েছে',
      toastCopied: 'অর্ডার বিল কপি করা হয়েছে!',
      toastReadyWa: 'হোয়াটসঅ্যাপে পাঠানোর জন্য প্রস্তুত',

      // WhatsApp Order Text
      waGreeting: 'হ্যালো *{business}*! আমি নিচের অর্ডারটি করতে চাই:',
      waBillHeader: '*অর্ডার বিল*',
      waQtyLine: '   পরিমাণ: {qty} × {unit} = {total}',
      waSubtotal: 'পণ্যের মোট: {amount}',
      waDelivery: 'ডেলিভারি চার্জ: {amount}',
      waTotalPayable: '*সর্বমোট প্রদেয়: {amount}*',
      waCustHeader: '*ক্রেতার তথ্য*',
      waCustName: 'নাম: {val}',
      waCustPhone: 'ফোন: {val}',
      waCustAddr: 'ঠিকানা: {val}',
      waCustNote: 'নোট: {val}',
      waClosing: 'অনুগ্রহ করে পণ্যের প্রাপ্যতা ও পেমেন্ট তথ্য জানাবেন। ধন্যবাদ!',

      // Page Loaders
      loaderOpeningStore: "Urmi's Approach খোলা হচ্ছে…",
      loaderOpeningProducts: 'কালেকশন লোড হচ্ছে…',
      loaderOpeningAdmin: 'অ্যাডমিন স্টুডিও খোলা হচ্ছে…',
      loaderReturningHome: 'হোম পেজে ফেরা হচ্ছে…',
      loaderCheckingSession: 'অ্যাডমিন সেশন যাচাই হচ্ছে…',
      loaderSigningOut: 'সাইন আউট হচ্ছে…',

      // Admin Studio
      adminBrandSub: 'ইনভেন্টরি ও স্টোর অ্যাডমিন',
      modeCloud: 'সুপাবেজ ক্লাউড সংযুক্ত',
      modeLocal: 'লোকাল প্রিভিউ মোড',
      viewProductsPage: 'পণ্য পেজ দেখুন →',
      signOut: 'সাইন আউট',
      authEyebrow: 'স্টোর মালিক পোর্টাল',
      authTitle: 'অ্যাডমিন স্টুডিও লগইন',
      authSubCloud: 'পণ্য ও ছবি পরিচালনা করতে আপনার সুপাবেজ অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।',
      authSubLocal: 'লোকাল প্রিভিউ মোডে চলছে। ক্লাউড ডেটাবেজের জন্য js/config.js-এ সুপাবেজ যুক্ত করুন।',
      authEmailLabel: 'অ্যাডমিন ইমেইল',
      authPassLabel: 'পাসওয়ার্ড',
      authLocalPassLabel: 'লোকাল অ্যাডমিন পাসকোড (ডিফল্ট: urmi2026)',
      authPassPh: 'পাসওয়ার্ড লিখুন',
      authUnlockBtn: 'অ্যাডমিন স্টুডিও খুলুন →',
      authSigningIn: 'লগইন হচ্ছে…',
      kpiTotal: 'মোট পণ্য',
      kpiInStock: 'স্টকে আছে',
      kpiFeatured: 'হোম পেজে নির্বাচিত',
      kpiWaDesk: 'হোয়াটসঅ্যাপ অর্ডার নম্বর',
      tabInventory: 'ইনভেন্টরি',
      tabAddProduct: '+ পণ্য যোগ',
      tabEditProduct: '✎ সম্পাদনা',
      tabSettings: 'সেটিংস',
      formAddHeading: 'নতুন পণ্য যোগ করুন',
      formEditHeading: 'পণ্য সম্পাদনা করুন',
      clearBtn: 'খালি করুন',
      formSubDesc: 'ছবি আপলোড করুন ও পণ্যের তথ্য দিন। সেভ করার সাথে সাথে স্টোরে আপডেট হবে।',
      prodNameLabel: 'পণ্যের নাম *',
      prodNamePh: 'যেমন: Madagascar Centella Ampoule',
      prodBrandLabel: 'ব্র্যান্ড',
      prodBrandPh: 'যেমন: SKIN1004',
      prodCategoryLabel: 'ক্যাটাগরি *',
      prodPriceLabel: 'দাম *',
      prodCompareLabel: 'পূর্বের দাম (ঐচ্ছিক)',
      prodSizeLabel: 'সাইজ / পরিমাণ',
      prodSizePh: 'যেমন: ৫০ মিলি',
      prodConcernLabel: 'ত্বকের ধরন / ট্যাগ',
      prodConcernPh: 'যেমন: ব্যারিয়ার রিপেয়ার',
      prodBadgeLabel: 'হাইলাইট ব্যাজ (ঐচ্ছিক)',
      prodBadgePh: 'যেমন: বেস্ট সেলার / নতুন',
      prodDescLabel: 'সংক্ষিপ্ত বিবরণ',
      prodDescPh: 'মূল উপাদান, কোন ত্বকের জন্য উপযোগী এবং ব্যবহারের অনুভূতি…',
      prodPhotoLabel: 'পণ্যের ছবি *',
      uploadHintDefault: 'ডিভাইস থেকে ছবি আপলোড করুন অথবা নিচে লিংক দিন',
      uploadInProgress: 'ছবি আপলোড হচ্ছে…',
      uploadDoneCloud: 'সুপাবেজ স্টোরেজে আপলোড সম্পন্ন!',
      uploadDoneLocal: 'প্রস্তুত (লোকাল প্রিভিউ)',
      uploadFailPrefix: 'আপলোড ব্যর্থ: ',
      prodImageUrlPh: 'ছবির লিংক (আপলোড করলে স্বয়ংক্রিয়ভাবে পূরণ হবে)',
      toggleFeaturedLabel: 'হোম পেজে হাইলাইট করুন',
      toggleInStockLabel: 'স্টকে আছে (ক্রেতাদের জন্য দৃশ্যমান)',
      saveProductBtn: 'ক্যাটালগে পণ্য সেভ করুন',
      savingProductBtn: 'সেভ হচ্ছে…',
      invHeading: 'পণ্যের ইনভেন্টরি',
      invSubDesc: 'আপলোডকৃত পণ্য দেখুন, স্টক বা হাইলাইট পরিবর্তন করুন বা মুছে ফেলুন।',
      exportJson: 'JSON এক্সপোর্ট',
      importJson: 'JSON ইমপোর্ট',
      adminSearchPh: 'নাম, ব্র্যান্ড বা ক্যাটাগরি দিয়ে খুঁজুন…',
      allCategoriesOpt: 'সব ক্যাটাগরি',
      loadingInventory: 'ইনভেন্টরি লোড হচ্ছে…',
      emptyInvTitle: 'এখনো কোনো পণ্য আপলোড হয়নি',
      emptyInvMatchTitle: 'কোনো মিল খুঁজে পাওয়া যায়নি',
      emptyInvDesc: 'প্রথম পণ্য ও ছবি যোগ করতে "+ পণ্য যোগ" ফর্মটি ব্যবহার করুন।',
      addFirstProdBtn: '+ প্রথম পণ্য যোগ করুন',
      markInStock: 'স্টকে আনুন',
      markOutStock: 'স্টক শেষ করুন',
      settingsHeading: 'স্টোর ও হোয়াটসঅ্যাপ সেটিংস',
      settingsDesc: 'ক্রেতার অর্ডার বিল কোন হোয়াটসঅ্যাপ নম্বরে যাবে এবং কারেন্সি ও ডেলিভারি চার্জ নির্ধারণ করুন।',
      setBusinessLabel: 'ব্যবসার নাম',
      setFounderLabel: 'প্রতিষ্ঠাতার নাম',
      setWaLabel: 'হোয়াটসঅ্যাপ নম্বর (কান্ট্রি কোডসহ)',
      setCurrencyLabel: 'কারেন্সি চিহ্ন',
      setDeliveryLabel: 'ডেলিভারি চার্জ',
      setFreeThresholdLabel: 'ফ্রি ডেলিভারি সীমা (০ = নেই)',
      saveSettingsBtn: 'স্টোর সেটিংস সেভ করুন',
      toastProdUpdated: 'পণ্য আপডেট হয়েছে!',
      toastProdAdded: 'পণ্য ক্যাটালগে যোগ হয়েছে!',
      toastProdRemoved: 'পণ্য মুছে ফেলা হয়েছে।',
      toastStockIn: 'স্টকে আছে হিসেবে চিহ্নিত!',
      toastStockOut: 'স্টক শেষ হিসেবে চিহ্নিত',
      toastFeatAdd: 'হোম পেজে যুক্ত হয়েছে!',
      toastFeatRem: 'হোম পেজ থেকে সরানো হয়েছে',
      toastSettingsSaved: 'স্টোর ও হোয়াটসঅ্যাপ সেটিংস সেভ হয়েছে!',
      toastImported: '{count}টি পণ্য ইমপোর্ট হয়েছে!',
      confirmDelete: '"{name}" পণ্যটি কি ক্যাটালগ থেকে মুছে ফেলবেন?'
    }
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(LS_LANG_KEY);
      if (saved === 'bn' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  }

  function t(key, vars = {}) {
    const lang = getLang();
    let str = (DICT[lang] && DICT[lang][key]) ?? (DICT.en && DICT.en[key]) ?? key;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((k) => {
        str = str.replaceAll(`{${k}}`, String(vars[k]));
      });
    }
    return str;
  }

  function tCat(cat) {
    if (!cat) return '';
    const key = `cat_${cat}`;
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || cat;
  }

  function applyTranslations(root = document) {
    const lang = getLang();
    document.documentElement.lang = lang;

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    // Update all language switcher buttons
    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      btn.innerHTML = lang === 'bn'
        ? '<span class="lang-opt">EN</span><span class="lang-sep">/</span><span class="lang-opt active">বাংলা</span>'
        : '<span class="lang-opt active">EN</span><span class="lang-sep">/</span><span class="lang-opt">বাংলা</span>';
    });
  }

  function setLang(lang) {
    const next = lang === 'bn' ? 'bn' : 'en';
    try {
      localStorage.setItem(LS_LANG_KEY, next);
    } catch {
      // ignore
    }
    applyTranslations();
    window.dispatchEvent(new CustomEvent('urmi:lang-changed', { detail: next }));
  }

  function toggleLang() {
    setLang(getLang() === 'en' ? 'bn' : 'en');
  }

  function init() {
    applyTranslations();
    document.querySelectorAll('[data-lang-switch]').forEach((btn) => {
      btn.addEventListener('click', toggleLang);
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  window.UrmiI18n = {
    getLang,
    setLang,
    toggleLang,
    t,
    tCat,
    applyTranslations
  };
})();

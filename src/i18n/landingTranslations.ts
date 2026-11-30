import type { ActiveLanguage } from '../types.ts';

export interface LandingCopy {
  navHome: string;
  navAbout: string;
  navFeatures: string;
  navHowItWorks: string;
  chooseLanguageShort: string;
  loginBtn: string;
  signUpBtn: string;
  heroTagline: string;
  heroTitle: string;
  heroSubtitle: string;
  getStartedBtn: string;
  exploreFeaturesBtn: string;
  heroMeta: [string, string, string];
  aboutKicker: string;
  aboutTitle: string;
  aboutParagraphs: [string, string, string, string];
  aboutClosing: string;
  featuresKicker: string;
  featuresTitle: string;
  features: [
    { title: string; description: string; footerText: string },
    { title: string; description: string; statuses: [string, string, string] },
    { title: string; description: string; tags: [string, string, string, string] },
    { title: string; description: string; footerText: string },
  ];
  howItWorksKicker: string;
  howItWorksTitle: string;
  steps: [
    { step: string; title: string; description: string },
    { step: string; title: string; description: string },
    { step: string; title: string; description: string },
    { step: string; title: string; description: string },
  ];
  communityKicker: string;
  communityTitle: string;
  communitySubtitle: string;
  workTypes: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string },
  ];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaBtn: string;
  footerDesc: string;
  footerExploreTitle: string;
  footerAccountTitle: string;
  privacyPolicyBtn: string;
  footerBottomNote: string;
  privacyModalTitle: string;
  privacyPoints: Array<{ heading: string; body: string }>;
  closeBtn: string;
}

const enLanding: LandingCopy = {
  navHome: 'Home',
  navAbout: 'About Us',
  navFeatures: 'Features',
  navHowItWorks: 'How It Works',
  chooseLanguageShort: 'Choose Your Language',
  loginBtn: 'Login',
  signUpBtn: 'Sign Up',
  heroTagline: 'आपका काम, आपका हिसाब।',
  heroTitle: 'Your Work. Your Money. Your Hisaab.',
  heroSubtitle:
    'Whether you run a shop, provide services, sell products or manage a small business, Hisaab Bol helps you track your daily work, customer payments, earnings and expenses — simply by using your voice.',
  getStartedBtn: 'Get Started',
  exploreFeaturesBtn: 'Explore Features',
  heroMeta: ['Voice & text entry', '11 languages supported', 'Private personal ledger'],
  aboutKicker: 'About Hisaab Bol',
  aboutTitle: 'A Smarter Way to Keep Your Hisaab',
  aboutParagraphs: [
    'Hisaab Bol was created for people who work hard every day to build their livelihoods and businesses.',
    'Small shop owners, independent workers, service providers, vendors and entrepreneurs often depend on memory or notebooks to track their work, earnings, expenses and customer payments.',
    'Hisaab Bol makes everyday recordkeeping simpler. Just speak about the work you completed, the payment you received or the expense you made. Your information is organised in your personal dashboard.',
    'Know what you earned, what you received, what you spent and what customers still owe you.',
  ],
  aboutClosing: "Because every person's hard work deserves to be counted.",
  featuresKicker: 'Features',
  featuresTitle: 'Everything Your Business Needs, In One Place',
  features: [
    {
      title: '1. Voice-Powered Hisaab',
      description: 'Speak naturally and record your daily work without typing lengthy entries.',
      footerText: 'Tap Speak → Record work, payment, or expense',
    },
    {
      title: '2. Customer Payment Tracking',
      description: 'Know who paid, who paid partially and who still owes you money.',
      statuses: ['Fully Paid', 'Partially Paid', 'Not Paid'],
    },
    {
      title: '3. Daily Earnings and Expenses',
      description: 'Track your income, business expenses and outstanding payments.',
      tags: ['Agreed Work Value', 'Collections', 'Expenses', 'Pending Dues'],
    },
    {
      title: '4. Your Personal Dashboard',
      description: 'See your records organised in one place whenever you log in.',
      footerText: 'Private account · Customer & Business Finance views',
    },
  ],
  howItWorksKicker: 'How It Works',
  howItWorksTitle: 'Simple as Speaking',
  steps: [
    { step: '01', title: 'SPEAK', description: 'Tell Hisaab Bol about your completed work, payment or expense.' },
    { step: '02', title: 'CONFIRM', description: 'Review the customer, amount and details before saving.' },
    { step: '03', title: 'SAVE', description: 'Your entry is stored in your personal account.' },
    { step: '04', title: 'TRACK', description: 'Check your earnings, payments, expenses and pending balances.' },
  ],
  communityKicker: 'Built for Everyone',
  communityTitle: 'Made for Every Kind of Work',
  communitySubtitle:
    'Whatever your work, however you earn, Hisaab Bol helps you keep track of your money. Anyone who manages customers, earnings, expenses, or daily payments is welcome here.',
  workTypes: [
    { title: 'Shopkeepers', description: 'Track daily counter sales, regular customer credit (udhaar), and supplier bills effortlessly.' },
    { title: 'Small business owners', description: 'Keep orders, customer payments, and business expenses organised in one personal ledger.' },
    { title: 'Independent professionals', description: 'Record client fees, advance payments, and pending balances right after finishing a job.' },
    { title: 'Vendors and sellers', description: 'Log daily sales, stock costs, and collections by speaking in seconds—even on busy days.' },
    { title: 'Service providers', description: 'Remember every visit, repair charge, partial payment, and material expense without paper slips.' },
    { title: 'Home-based entrepreneurs', description: 'Manage orders, materials, and customer balances clearly alongside your daily routine.' },
  ],
  ctaTitle: 'Your Hard Work Deserves a Hisaab.',
  ctaSubtitle: 'Start organising your work and money, one voice entry at a time.',
  ctaBtn: 'Create Your Free Account',
  footerDesc:
    "A multilingual, voice-first personal work, customer payment, and business expense diary designed for India's small businesses and independent workers.",
  footerExploreTitle: 'Explore',
  footerAccountTitle: 'Account & Privacy',
  privacyPolicyBtn: 'Privacy Policy',
  footerBottomNote: 'Personal business diary · Records remain private to your signed-in account.',
  privacyModalTitle: 'Privacy Policy',
  privacyPoints: [
    {
      heading: 'Private Per-Account Records',
      body: 'Every work entry, customer ledger, payment history item, and business expense is linked strictly to your authenticated user account and never shared with other users.',
    },
    {
      heading: 'Voice Processing',
      body: 'Audio recordings are sent only when you tap Speak to transcribe and extract your hisaab entry in your chosen language.',
    },
    {
      heading: 'Personal Diary Notice',
      body: 'Hisaab Bol is a personal work and earnings diary for small-business tracking—not an official tax filing or legal receipt service.',
    },
    {
      heading: 'Storage Notice',
      body: 'Account credentials and diary files are currently stored on the application server without an external cloud support mailbox configured.',
    },
  ],
  closeBtn: 'Close',
};

const hiLanding: LandingCopy = {
  navHome: 'होम',
  navAbout: 'हमारे बारे में',
  navFeatures: 'विशेषताएं',
  navHowItWorks: 'कैसे काम करता है',
  chooseLanguageShort: 'अपनी भाषा चुनें',
  loginBtn: 'लॉगिन',
  signUpBtn: 'साइन अप',
  heroTagline: 'आपका काम, आपका हिसाब।',
  heroTitle: 'आपका काम। आपका पैसा। आपका हिसाब।',
  heroSubtitle:
    'चाहे आप दुकान चलाते हों, सेवाएं देते हों, सामान बेचते हों या कोई छोटा व्यवसाय संभालते हों — हिसाब बोल आपकी रोज़ाना की कमाई, ग्राहक भुगतान और खर्च का हिसाब सिर्फ बोलकर रखने में मदद करता है।',
  getStartedBtn: 'शुरू करें',
  exploreFeaturesBtn: 'विशेषताएं देखें',
  heroMeta: ['बोलकर और लिखकर एंट्री', '11 भाषाएं उपलब्ध', 'निजी और सुरक्षित डायरी'],
  aboutKicker: 'हिसाब बोल के बारे में',
  aboutTitle: 'अपना हिसाब रखने का आसान और समझदार तरीका',
  aboutParagraphs: [
    'हिसाब बोल उन सभी लोगों के लिए बनाया गया है जो रोज़ मेहनत करके अपना काम और व्यवसाय आगे बढ़ाते हैं।',
    'छोटे दुकानदार, स्वतंत्र कामगार, सेवा प्रदाता, विक्रेता और उद्यमी अक्सर अपने काम, कमाई, खर्च और ग्राहकों के पैसों को याद रखने के लिए याददाश्त या कागज़-कॉपी पर निर्भर रहते हैं।',
    'हिसाब बोल रोज़ के हिसाब को आसान बनाता है। बस अपने पूरे हुए काम, मिले हुए पैसों या किए गए खर्च के बारे में बोलिए। सारी जानकारी आपके निजी डैशबोर्ड में व्यवस्थित हो जाती है।',
    'जानिए आपने कितना कमाया, कितना पैसा मिला, कितना खर्च हुआ और ग्राहकों पर कितना बाकी है।',
  ],
  aboutClosing: 'क्योंकि हर इंसान की मेहनत का सही हिसाब होना ज़रूरी है।',
  featuresKicker: 'विशेषताएं',
  featuresTitle: 'आपके व्यवसाय की हर ज़रूरत, एक ही जगह',
  features: [
    {
      title: '1. बोलकर हिसाब लिखें',
      description: 'लंबे फॉर्म भरे बिना स्वाभाविक रूप से बोलकर अपना रोज़ाना का काम दर्ज करें।',
      footerText: 'माइक दबाएं → काम, पेमेंट या खर्च जोड़ें',
    },
    {
      title: '2. ग्राहक भुगतान ट्रैकिंग',
      description: 'जानें किस ग्राहक ने पूरा पैसा दिया, किसने आधा दिया और किस पर कितना बाकी है।',
      statuses: ['पूरे मिले', 'आधे मिले', 'बाकी (0 मिले)'],
    },
    {
      title: '3. रोज़ की कमाई और खर्च',
      description: 'अपनी आय, व्यापारिक खर्च और बकाया पैसों का पूरा हिसाब रखें।',
      tags: ['कुल तय रकम', 'मिले पैसे', 'खर्च', 'बाकी उधारी'],
    },
    {
      title: '4. आपका निजी डैशबोर्ड',
      description: 'जब भी लॉगिन करें, अपने सारे रिकॉर्ड एक ही जगह व्यवस्थित देखें।',
      footerText: 'निजी खाता · ग्राहक और बिजनेस हिसाब',
    },
  ],
  howItWorksKicker: 'कैसे काम करता है',
  howItWorksTitle: 'बोलने जितना आसान',
  steps: [
    { step: '01', title: 'बोलें', description: 'अपने पूरे हुए काम, मिले पैसों या खर्च के बारे में बोलें।' },
    { step: '02', title: 'पक्का करें', description: 'सेव करने से पहले ग्राहक, रकम और विवरण की जांच करें।' },
    { step: '03', title: 'सेव करें', description: 'आपकी एंट्री आपके निजी खाते में सुरक्षित सेव हो जाती है।' },
    { step: '04', title: 'ट्रैक करें', description: 'अपनी कमाई, पेमेंट, खर्च और बाकी बकाया कभी भी देखें।' },
  ],
  communityKicker: 'सभी के लिए बना',
  communityTitle: 'हर तरह के काम के लिए उपयोगी',
  communitySubtitle:
    'आपका काम कुछ भी हो और आप किसी भी तरह कमाते हों, हिसाब बोल आपके पैसों का हिसाब रखने में मदद करता है।',
  workTypes: [
    { title: 'दुकानदार', description: 'काउंटर की रोज़ाना बिक्री, ग्राहकों की उधारी और सप्लायर बिल आसानी से लिखें।' },
    { title: 'छोटे व्यवसायी', description: 'ऑर्डर, ग्राहक भुगतान और व्यापारिक खर्च एक ही निजी बहीखाते में रखें।' },
    { title: 'स्वतंत्र पेशेवर', description: 'काम पूरा होते ही फीस, एडवांस और बकाया रकम तुरंत दर्ज करें।' },
    { title: 'विक्रेता और फेरीवाले', description: 'व्यस्त दिनों में भी कुछ सेकंड बोलकर बिक्री और माल का खर्च जोड़ें।' },
    { title: 'सेवा प्रदाता', description: 'हर विज़िट, मरम्मत शुल्क, आंशिक पेमेंट और सामग्री खर्च बिना पर्ची खोए याद रखें।' },
    { title: 'घरेलू उद्यमी', description: 'अपनी दिनचर्या के साथ ऑर्डर, सामान और ग्राहकों का बकाया साफ़-साफ़ संभालें।' },
  ],
  ctaTitle: 'आपकी मेहनत का हिसाब होना ही चाहिए।',
  ctaSubtitle: 'एक-एक बोलकर की गई एंट्री से अपने काम और पैसों को व्यवस्थित करना शुरू करें।',
  ctaBtn: 'अपना मुफ़्त खाता बनाएं',
  footerDesc:
    'भारत के छोटे व्यवसायों और स्वतंत्र कामगारों के लिए कई भारतीय भाषाओं में बोलकर चलने वाली काम, पेमेंट और खर्च की निजी डायरी।',
  footerExploreTitle: 'जानकारी',
  footerAccountTitle: 'खाता और गोपनीयता',
  privacyPolicyBtn: 'गोपनीयता नीति',
  footerBottomNote: 'निजी बिजनेस डायरी · आपका सारा डेटा केवल आपके लॉगिन खाते में सुरक्षित रहता है।',
  privacyModalTitle: 'गोपनीयता नीति',
  privacyPoints: [
    {
      heading: 'निजी खाता रिकॉर्ड',
      body: 'हर काम, ग्राहक बही, पेमेंट और बिजनेस खर्च केवल आपके लॉगिन खाते से जुड़ा रहता है और किसी अन्य उपयोगकर्ता को नहीं दिखता।',
    },
    {
      heading: 'आवाज़ की प्रक्रिया',
      body: 'जब आप बोलें बटन दबाते हैं, तभी आपकी आवाज़ को लिखने और हिसाब समझने के लिए भेजा जाता है।',
    },
    {
      heading: 'निजी डायरी सूचना',
      body: 'हिसाब बोल रोज़ के काम और कमाई का हिसाब रखने के लिए एक निजी डायरी है — यह कोई कानूनी या टैक्स रसीद सेवा नहीं है।',
    },
    {
      heading: 'डेटा स्टोरेज सूचना',
      body: 'इस संस्करण में खाता और डायरी डेटा एप्लिकेशन सर्वर पर सुरक्षित रखा जाता है और कोई बाहरी सहायता ईमेल या फ़ोन कॉन्फ़िगर नहीं है।',
    },
  ],
  closeBtn: 'बंद करें',
};

const bnLanding: LandingCopy = {
  navHome: 'হোম',
  navAbout: 'আমাদের সম্পর্কে',
  navFeatures: 'বৈশিষ্ট্য',
  navHowItWorks: 'কীভাবে কাজ করে',
  chooseLanguageShort: 'ভাষা বেছে নিন',
  loginBtn: 'লগইন',
  signUpBtn: 'সাইন আপ',
  heroTagline: 'আপনার কাজ, আপনার হিসাব।',
  heroTitle: 'আপনার কাজ। আপনার টাকা। আপনার হিসাব।',
  heroSubtitle:
    'আপনি দোকান চালান, সেবা দেন, পণ্য বিক্রি করেন বা ছোট ব্যবসা পরিচালনা করেন — হিসাব বল শুধু কথা বলেই আপনার প্রতিদিনের কাজ, গ্রাহকের পেমেন্ট, আয় ও খরচের হিসাব রাখতে সাহায্য করে।',
  getStartedBtn: 'শুরু করুন',
  exploreFeaturesBtn: 'বৈশিষ্ট্য দেখুন',
  heroMeta: ['বলে ও লিখে এন্ট্রি', '১১টি ভাষা চালু আছে', 'ব্যক্তিগত ও সুরক্ষিত খাতা'],
  aboutKicker: 'হিসাব বল সম্পর্কে',
  aboutTitle: 'আপনার হিসাব রাখার আরও সহজ উপায়',
  aboutParagraphs: [
    'প্রতিদিন যাঁরা কঠোর পরিশ্রম করে নিজেদের জীবিকা ও ব্যবসা গড়ে তোলেন, তাঁদের জন্যই হিসাব বল তৈরি করা হয়েছে।',
    'ছোট দোকানদার, স্বাধীন কর্মী, সেবা প্রদানকারী, বিক্রেতা ও উদ্যোক্তারা প্রায়ই কাজ, আয়, খরচ ও গ্রাহকদের পাওনা মনে রাখতে স্মৃতি বা খাতার ওপর নির্ভর করেন।',
    'হিসাব বল প্রতিদিনের হিসাব রাখা সহজ করে দেয়। আপনার সম্পন্ন করা কাজ, পাওয়া টাকা বা খরচের কথা শুধু বলুন। সব তথ্য আপনার ব্যক্তিগত ড্যাশবোর্ডে গুছিয়ে রাখা হবে।',
    'জেনে নিন আপনি কত আয় করেছেন, কত টাকা পেয়েছেন, কত খরচ করেছেন এবং গ্রাহকদের কাছে কত পাওনা আছে।',
  ],
  aboutClosing: 'কারণ প্রতিটি মানুষের পরিশ্রমের সঠিক হিসাব থাকা উচিত।',
  featuresKicker: 'বৈশিষ্ট্য',
  featuresTitle: 'আপনার ব্যবসার প্রয়োজনীয় সবকিছু, এক জায়গায়',
  features: [
    {
      title: '১. কথা বলেই হিসাব',
      description: 'বড় লেখা টাইপ না করেই স্বাভাবিকভাবে কথা বলে প্রতিদিনের কাজ লিখে রাখুন।',
      footerText: 'মাইক চাপুন → কাজ, পেমেন্ট বা খরচ যোগ করুন',
    },
    {
      title: '২. গ্রাহকের পেমেন্ট ট্র্যাকিং',
      description: 'কে পুরো টাকা দিয়েছে, কে আংশিক দিয়েছে আর কার কাছে কত বাকি আছে সহজেই জানুন।',
      statuses: ['পুরো মিটেছে', 'আংশিক মিটেছে', 'বাকি আছে'],
    },
    {
      title: '৩. দৈনিক আয় ও খরচ',
      description: 'আপনার আয়, ব্যবসার খরচ এবং বকেয়া পাওনা সবসময় নজরে রাখুন।',
      tags: ['মোট কাজের মূল্য', 'সংগ্রহ', 'ব্যবসার খরচ', 'বকেয়া পাওনা'],
    },
    {
      title: '৪. আপনার ব্যক্তিগত ড্যাশবোর্ড',
      description: 'যখনই লগইন করবেন, আপনার সব হিসাব এক জায়গায় সাজানো দেখতে পাবেন।',
      footerText: 'ব্যক্তিগত অ্যাকাউন্ট · গ্রাহক ও ব্যবসার হিসাব',
    },
  ],
  howItWorksKicker: 'কীভাবে কাজ করে',
  howItWorksTitle: 'কথা বলার মতোই সহজ',
  steps: [
    { step: '০১', title: 'বলুন', description: 'আপনার সম্পন্ন কাজ, পাওয়া টাকা বা খরচের কথা বলুন।' },
    { step: '০২', title: 'নিশ্চিত করুন', description: 'সেভ করার আগে গ্রাহক, পরিমাণ ও বিবরণ দেখে নিন।' },
    { step: '০৩', title: 'সেভ করুন', description: 'আপনার এন্ট্রি ব্যক্তিগত অ্যাকাউন্টে সংরক্ষিত হবে।' },
    { step: '০৪', title: 'হিসাব দেখুন', description: 'যেকোনো সময় আপনার আয়, পেমেন্ট, খরচ ও বাকি টাকা দেখুন।' },
  ],
  communityKicker: 'সবার জন্য তৈরি',
  communityTitle: 'সব ধরনের কাজের জন্য উপযোগী',
  communitySubtitle:
    'আপনার কাজ যা-ই হোক, যেভাবেই উপার্জন করুন না কেন, হিসাব বল আপনার টাকার হিসাব রাখতে সাহায্য করে।',
  workTypes: [
    { title: 'দোকানদার', description: 'প্রতিদিনের বিক্রি, নিয়মিত গ্রাহকদের বাকি ও সরবরাহকারীর বিল সহজেই রাখুন।' },
    { title: 'ছোট ব্যবসার মালিক', description: 'অর্ডার, গ্রাহকের পেমেন্ট ও ব্যবসার খরচ এক ব্যক্তিগত খাতায় গুছিয়ে রাখুন।' },
    { title: 'স্বাধীন পেশাজীবী', description: 'কাজ শেষ হওয়ার সঙ্গে সঙ্গেই ফি, অগ্রিম ও বকেয়া টাকা লিখে রাখুন।' },
    { title: 'বিক্রেতা ও হকার', description: 'ব্যস্ত দিনেও কয়েক সেকেন্ড কথা বলে বিক্রি ও মাল কেনার খরচ যোগ করুন।' },
    { title: 'সেবা প্রদানকারী', description: 'প্রতিটি সার্ভিস চার্জ, আংশিক পেমেন্ট ও যন্ত্রাংশের খরচ মনে রাখুন।' },
    { title: 'গৃহভিত্তিক উদ্যোক্তা', description: 'দৈনন্দিন কাজের পাশাপাশি অর্ডার, কাঁচামাল ও গ্রাহকের পাওনা সহজে সামলান।' },
  ],
  ctaTitle: 'আপনার পরিশ্রমের একটি সঠিক হিসাব থাকা দরকার।',
  ctaSubtitle: 'একটি করে ভয়েস এন্ট্রির মাধ্যমে আপনার কাজ ও টাকার হিসাব গোছানো শুরু করুন।',
  ctaBtn: 'বিনামূল্যে অ্যাকাউন্ট খুলুন',
  footerDesc:
    'ভারতের ছোট ব্যবসা ও স্বাধীন কর্মীদের জন্য বহুভাষিক, ভয়েস-প্রথম ব্যক্তিগত কাজ, পেমেন্ট ও খরচের ডায়েরি।',
  footerExploreTitle: 'দেখুন',
  footerAccountTitle: 'অ্যাকাউন্ট ও গোপনীয়তা',
  privacyPolicyBtn: 'গোপনীয়তা নীতি',
  footerBottomNote: 'ব্যক্তিগত ব্যবসার ডায়েরি · আপনার হিসাব শুধু আপনার অ্যাকাউন্টেই সুরক্ষিত থাকে।',
  privacyModalTitle: 'গোপনীয়তা নীতি',
  privacyPoints: [
    {
      heading: 'ব্যক্তিগত অ্যাকাউন্ট রেকর্ড',
      body: 'প্রতিটি কাজ, গ্রাহকের হিসাব, পেমেন্ট ও ব্যবসার খরচ শুধু আপনার লগইন করা অ্যাকাউন্টের সাথে যুক্ত থাকে এবং অন্য কারও সাথে শেয়ার করা হয় না।',
    },
    {
      heading: 'ভয়েস প্রক্রিয়াকরণ',
      body: 'আপনি বলুন বোতামে চাপ দিলে তবেই আপনার ভয়েস আপনার নির্বাচিত ভাষায় লেখা ও হিসাব বের করার জন্য পাঠানো হয়।',
    },
    {
      heading: 'ব্যক্তিগত ডায়েরি বিজ্ঞপ্তি',
      body: 'হিসাব বল ছোট ব্যবসার দৈনন্দিন হিসাব রাখার একটি ব্যক্তিগত ডায়েরি — এটি কোনো সরকারি কর বা আইনি রসিদ পরিষেবা নয়।',
    },
    {
      heading: 'স্টোরেজ তথ্য',
      body: 'অ্যাকাউন্ট ও ডায়েরির তথ্য অ্যাপ্লিকেশন সার্ভারে সংরক্ষিত আছে এবং কোনো বাহ্যিক সাপোর্ট ইমেইল বা ফোন নম্বর যুক্ত নেই।',
    },
  ],
  closeBtn: 'বন্ধ করুন',
};

const guLanding: LandingCopy = {
  ...enLanding,
  navHome: 'હોમ',
  navAbout: 'અમારા વિશે',
  navFeatures: 'સુવિધાઓ',
  navHowItWorks: 'કેવી રીતે કામ કરે છે',
  chooseLanguageShort: 'તમારી ભાષા પસંદ કરો',
  loginBtn: 'લૉગિન',
  signUpBtn: 'સાઇન અપ',
  heroTagline: 'તમારું કામ, તમારો હિસાબ.',
  heroTitle: 'તમારું કામ. તમારા પૈસા. તમારો હિસાબ.',
  heroSubtitle:
    'તમે દુકાન ચલાવતા હો, સેવા આપતા હો, વસ્તુઓ વેચતા હો કે નાનો વ્યવસાય ચલાવતા હો — હિસાબ બોલ માત્ર અવાજથી તમારા દૈનિક કામ, ગ્રાહક ચુકવણી, કમાણી અને ખર્ચનો હિસાબ રાખવામાં મદદ કરે છે.',
  getStartedBtn: 'શરૂ કરો',
  exploreFeaturesBtn: 'સુવિધાઓ જુઓ',
  heroMeta: ['અવાજ અને લખાણથી એન્ટ્રી', '11 ભાષાઓ ઉપલબ્ધ', 'ખાનગી વ્યક્તિગત ખાતું'],
  aboutKicker: 'હિસાબ બોલ વિશે',
  aboutTitle: 'તમારો હિસાબ રાખવાની સરળ અને સ્માર્ટ રીત',
  aboutParagraphs: [
    'હિસાબ બોલ એવા લોકો માટે બનાવવામાં આવ્યું છે જેઓ પોતાની આજીવિકા અને વ્યવસાય બનાવવા દરરોજ સખત મહેનત કરે છે.',
    'નાના દુકાનદારો, સ્વતંત્ર કામદારો, સેવા પ્રદાતાઓ, વિક્રેતાઓ અને ઉદ્યોગસાહસિકો ઘણીવાર કામ, કમાણી, ખર્ચ અને ગ્રાહકોના પૈસા યાદ રાખવા માટે યાદશક્તિ કે નોટબુક પર આધાર રાખે છે.',
    'હિસાબ બોલ રોજિંદો હિસાબ સરળ બનાવે છે. તમે કરેલું કામ, મળેલા પૈસા કે કરેલા ખર્ચ વિશે બસ બોલો. તમારી માહિતી તમારા અંગત ડેશબોર્ડમાં ગોઠવાઈ જશે.',
    'જાણો તમે કેટલું કમાયા, કેટલા પૈસા મળ્યા, કેટલો ખર્ચ કર્યો અને ગ્રાહકો પાસે કેટલા બાકી છે.',
  ],
  aboutClosing: 'કારણ કે દરેક વ્યક્તિની મહેનતની સાચી ગણતરી થવી જ જોઈએ.',
  featuresKicker: 'સુવિધાઓ',
  featuresTitle: 'તમારા વ્યવસાયની દરેક જરૂરિયાત, એક જ જગ્યાએ',
  features: [
    {
      title: '1. અવાજથી ચાલતો હિસાબ',
      description: 'લાંબુ લખ્યા વિના સહજતાથી બોલીને તમારું દૈનિક કામ નોંધો.',
      footerText: 'બોલો દબાવો → કામ, ચુકવણી અથવા ખર્ચ નોંધો',
    },
    {
      title: '2. ગ્રાહક ચુકવણી ટ્રેકિંગ',
      description: 'જાણો કોણે પૂરા પૈસા આપ્યા, કોણે અડધા આપ્યા અને કોના પૈસા બાકી છે.',
      statuses: ['પૂરા મળ્યા', 'અડધા મળ્યા', 'બાકી'],
    },
    {
      title: '3. દૈનિક કમાણી અને ખર્ચ',
      description: 'તમારી આવક, વ્યવસાયિક ખર્ચ અને બાકી લેણાંનો પૂરો હિસાબ રાખો.',
      tags: ['નક્કી કરેલ રકમ', 'મળેલ રકમ', 'ખર્ચ', 'બાકી લેણાં'],
    },
    {
      title: '4. તમારું અંગત ડેશબોર્ડ',
      description: 'જ્યારે પણ લૉગિન કરો ત્યારે તમારા બધા રેકોર્ડ એક જ જગ્યાએ ગોઠવાયેલા જુઓ.',
      footerText: 'ખાનગી ખાતું · ગ્રાહક અને વ્યવસાય હિસાબ',
    },
  ],
  howItWorksKicker: 'કેવી રીતે કામ કરે છે',
  howItWorksTitle: 'બોલવા જેટલું સરળ',
  steps: [
    { step: '01', title: 'બોલો', description: 'હિસાબ બોલને તમારા પૂર્ણ કરેલા કામ, ચુકવણી અથવા ખર્ચ વિશે જણાવો.' },
    { step: '02', title: 'ખાતરી કરો', description: 'સેવ કરતા પહેલા ગ્રાહક, રકમ અને વિગતો તપાસો.' },
    { step: '03', title: 'સેવ કરો', description: 'તમારી એન્ટ્રી તમારા અંગત ખાતામાં સુરક્ષિત રહે છે.' },
    { step: '04', title: 'ટ્રેક કરો', description: 'તમારી કમાણી, ચુકવણી, ખર્ચ અને બાકી રકમ તપાસો.' },
  ],
  communityKicker: 'દરેક માટે બનાવેલ',
  communityTitle: 'દરેક પ્રકારના કામ માટે ઉપયોગી',
  communitySubtitle:
    'તમારું કામ ગમે તે હોય, તમે ગમે તે રીતે કમાતા હો, હિસાબ બોલ તમારા પૈસાનો હિસાબ રાખવામાં મદદ કરે છે.',
  workTypes: [
    { title: 'દુકાનદારો', description: 'દૈનિક વેચાણ, નિયમિત ગ્રાહકોની ઉધારી અને સપ્લાયર બિલ સરળતાથી રાખો.' },
    { title: 'નાના વ્યવસાય માલિકો', description: 'ઓર્ડર, ગ્રાહક ચુકવણી અને વ્યવસાય ખર્ચ એક અંગત ખાતામાં સાચવો.' },
    { title: 'સ્વતંત્ર વ્યાવસાયિકો', description: 'કામ પૂરું થતાં જ ફી, એડવાન્સ અને બાકી રકમ નોંધો.' },
    { title: 'વિક્રેતાઓ અને ફેરિયાઓ', description: 'વ્યસ્ત દિવસોમાં પણ થોડી સેકન્ડ બોલીને વેચાણ અને ખર્ચ નોંધો.' },
    { title: 'સેવા પ્રદાતાઓ', description: 'દરેક મુલાકાત, રિપેરિંગ ચાર્જ અને સામાનનો ખર્ચ કાગળની ચિઠ્ઠી વિના યાદ રાખો.' },
    { title: 'ઘરેથી ચાલતા ઉદ્યોગો', description: 'તમારી દિનચર્યા સાથે ઓર્ડર, સામગ્રી અને ગ્રાહક હિસાબ સ્પષ્ટ રીતે સંભાળો.' },
  ],
  ctaTitle: 'તમારી સખત મહેનતનો હિસાબ હોવો જ જોઈએ.',
  ctaSubtitle: 'એક-એક અવાજની એન્ટ્રીથી તમારા કામ અને પૈસાની વ્યવસ્થા શરૂ કરો.',
  ctaBtn: 'તમારું મફત ખાતું બનાવો',
  footerBottomNote: 'અંગત વ્યવસાય ડાયરી · તમારો ડેટા ફક્ત તમારા ખાતામાં જ ખાનગી રહે છે.',
  privacyPolicyBtn: 'ગોપનીયતા નીતિ',
  privacyModalTitle: 'ગોપનીયતા નીતિ',
  closeBtn: 'બંધ કરો',
};

const mrLanding: LandingCopy = {
  ...enLanding,
  navHome: 'होम',
  navAbout: 'आमच्याबद्दल',
  navFeatures: 'वैशिष्ट्ये',
  navHowItWorks: 'कसे काम करते',
  chooseLanguageShort: 'तुमची भाषा निवडा',
  loginBtn: 'लॉगिन',
  signUpBtn: 'साइन अप',
  heroTagline: 'तुमचे काम, तुमचा हिशोब.',
  heroTitle: 'तुमचे काम. तुमचे पैसे. तुमचा हिशोब.',
  heroSubtitle:
    'तुम्ही दुकान चालवत असाल, सेवा देत असाल, वस्तू विकत असाल किंवा छोटा व्यवसाय सांभाळत असाल — हिसाब् बोल तुमच्या रोजच्या कामाचा, ग्राहक पेमेंटचा, कमाईचा आणि खर्चाचा हिशोब फक्त बोलून ठेवण्यास मदत करते.',
  getStartedBtn: 'सुरू करा',
  exploreFeaturesBtn: 'वैशिष्ट्ये पहा',
  heroMeta: ['बोलून आणि लिहून नोंद', '11 भाषा उपलब्ध', 'खाजगी वैयक्तिक डायरी'],
  aboutKicker: 'हिसाब् बोल बद्दल',
  aboutTitle: 'तुमचा हिशोब ठेवण्याचा अधिक स्मार्ट मार्ग',
  aboutParagraphs: [
    'हिसाब् बोल हे अशा लोकांसाठी तयार केले आहे जे आपले जीवनमान आणि व्यवसाय उभारण्यासाठी दररोज मेहनत घेतात.',
    'छोटे दुकानदार, स्वतंत्र कामगार, सेवा प्रदाते, विक्रेते आणि उद्योजक अनेकदा काम, कमाई, खर्च आणि ग्राहकांच्या पैशांचा मागोवा ठेवण्यासाठी स्मरणशक्ती किंवा वहीवर अवलंबून राहतात.',
    'हिसाब् बोल रोजच्या नोंदी सोप्या करते. पूर्ण झालेले काम, मिळालेले पैसे किंवा केलेल्या खर्चाबद्दल फक्त बोला. तुमची माहिती तुमच्या वैयक्तिक डॅशबोर्डमध्ये व्यवस्थित जतन केली जाते.',
    'तुम्ही किती कमावले, किती मिळाले, किती खर्च केले आणि ग्राहकांकडून किती येणे बाकी आहे ते सहज पहा.',
  ],
  aboutClosing: 'कारण प्रत्येक व्यक्तीच्या मेहनतीची योग्य नोंद व्हायलाच हवी.',
  featuresKicker: 'वैशिष्ट्ये',
  featuresTitle: 'तुमच्या व्यवसायासाठी आवश्यक सर्व काही, एकाच ठिकाणी',
  features: [
    {
      title: '1. बोलून हिशोब नोंदवा',
      description: 'लांबलचक नोंदी टाइप न करता सहजपणे बोलून तुमचे रोजचे काम नोंदवा.',
      footerText: 'बोला दाबा → काम, पेमेंट किंवा खर्च नोंदवा',
    },
    {
      title: '2. ग्राहक पेमेंट ट्रॅकिंग',
      description: 'कोणी पूर्ण पैसे दिले, कोणी अर्धे दिले आणि कोणाकडे किती बाकी आहे ते जाणून घ्या.',
      statuses: ['पूर्ण मिळाले', 'अर्धे मिळाले', 'बाकी'],
    },
    {
      title: '3. दैनंदिन कमाई आणि खर्च',
      description: 'तुमचे उत्पन्न, व्यावसायिक खर्च आणि येणे बाकी रकमेचा हिशोब ठेवा.',
      tags: ['ठरलेली रक्कम', 'मिळालेले पैसे', 'खर्च', 'येणे बाकी'],
    },
    {
      title: '4. तुमचा वैयक्तिक डॅशबोर्ड',
      description: 'प्रत्येक वेळी लॉगिन केल्यावर तुमच्या सर्व नोंदी एकाच ठिकाणी व्यवस्थित पहा.',
      footerText: 'खाजगी खाते · ग्राहक आणि व्यवसाय हिशोब',
    },
  ],
  howItWorksKicker: 'कसे काम करते',
  howItWorksTitle: 'बोलण्याइतके सोपे',
  steps: [
    { step: '01', title: 'बोला', description: 'तुमच्या पूर्ण झालेल्या कामाबद्दल, मिळालेल्या पैशांबद्दल किंवा खर्चाबद्दल बोला.' },
    { step: '02', title: 'खात्री करा', description: 'सेव्ह करण्यापूर्वी ग्राहक, रक्कम आणि तपशील तपासा.' },
    { step: '03', title: 'सेव्ह करा', description: 'तुमची नोंद तुमच्या वैयक्तिक खात्यात जतन केली जाते.' },
    { step: '04', title: 'ट्रॅक करा', description: 'तुमची कमाई, पेमेंट, खर्च आणि बाकी रक्कम कधीही तपासा.' },
  ],
  communityKicker: 'प्रत्येकासाठी बनवलेले',
  communityTitle: 'प्रत्येक प्रकारच्या कामासाठी उपयुक्त',
  communitySubtitle:
    'तुमचे काम कोणतेही असो, कमाई कशीही असो, हिसाब् बोल तुम्हाला तुमच्या पैशांचा हिशोब ठेवण्यास मदत करते.',
  workTypes: [
    { title: 'दुकानदार', description: 'रोजची विक्री, नियमित ग्राहकांची उधारी आणि पुरवठादारांची बिले सहज नोंदवा.' },
    { title: 'लघु व्यवसाय मालक', description: 'ऑर्डर, ग्राहक पेमेंट आणि व्यवसाय खर्च एका वैयक्तिक खात्यात ठेवा.' },
    { title: 'स्वतंत्र व्यावसायिक', description: 'काम पूर्ण होताच फी, अ‍ॅडव्हान्स आणि बाकी रक्कम लगेच नोंदवा.' },
    { title: 'विक्रेते आणि फेरीवाले', description: 'गर्दीच्या दिवशीही काही सेकंद बोलून विक्री आणि मालाचा खर्च नोंदवा.' },
    { title: 'सेवा प्रदाते', description: 'प्रत्येक भेट, दुरुस्ती शुल्क आणि साहित्याचा खर्च कागदी चिट्ठ्यांशिवाय लक्षात ठेवा.' },
    { title: 'घरगुती उद्योजक', description: 'तुमच्या दैनंदिन वेळापत्रकासोबत ऑर्डर, साहित्य आणि ग्राहकांचा हिशोब स्पष्ट ठेवा.' },
  ],
  ctaTitle: 'तुमच्या मेहनतीचा योग्य हिशोब असायलाच हवा.',
  ctaSubtitle: 'एक-एक बोलून केलेल्या नोंदीतून तुमचे काम आणि पैसे व्यवस्थित ठेवण्यास सुरुवात करा.',
  ctaBtn: 'तुमचे मोफत खाते तयार करा',
  footerBottomNote: 'वैयक्तिक व्यवसाय डायरी · तुमच्या नोंदी फक्त तुमच्या खात्यात खाजगी राहतात.',
  privacyPolicyBtn: 'गोपनीयता धोरण',
  privacyModalTitle: 'गोपनीयता धोरण',
  closeBtn: 'बंद करा',
};

const taLanding: LandingCopy = {
  ...enLanding,
  navHome: 'முகப்பு',
  navAbout: 'எங்களைப் பற்றி',
  navFeatures: 'சிறப்பம்சங்கள்',
  navHowItWorks: 'எப்படி வேலை செய்கிறது',
  chooseLanguageShort: 'மொழியைத் தேர்ந்தெடுக்கவும்',
  loginBtn: 'உள்நுழைக',
  signUpBtn: 'பதிவு செய்க',
  heroTagline: 'உங்கள் வேலை, உங்கள் கணக்கு.',
  heroTitle: 'உங்கள் வேலை. உங்கள் பணம். உங்கள் கணக்கு.',
  heroSubtitle:
    'நீங்கள் கடை நடத்தினாலும், சேவை செய்தாலும், பொருட்கள் விற்றாலும் அல்லது சிறு தொழில் செய்தாலும் — ஹிசாப் போல் உங்கள் குரல் மூலம் தினசரி வேலை, வாடிக்கையாளர் பணம், வருமானம் மற்றும் செலவுகளை எளிதாகக் கணக்கிட உதவுகிறது.',
  getStartedBtn: 'தொடங்குங்கள்',
  exploreFeaturesBtn: 'சிறப்பம்சங்களைப் பார்க்க',
  heroMeta: ['குரல் மற்றும் தட்டச்சு பதிவு', '11 மொழிகள் உள்ளன', 'தனிப்பட்ட பாதுகாப்பான கணக்கு'],
  aboutKicker: 'ஹிசாப் போல் பற்றி',
  aboutTitle: 'உங்கள் கணக்கை வைத்திருக்க சிறந்த வழி',
  aboutParagraphs: [
    'தங்கள் வாழ்வாதாரத்தையும் தொழிலையும் உருவாக்க தினமும் கடினமாக உழைக்கும் அனைவருக்காகவும் ஹிசாப் போல் உருவாக்கப்பட்டது.',
    'சிறு கடைக்காரர்கள், சுயதொழிலாளர்கள், சேவை வழங்குநர்கள், வியாபாரிகள் மற்றும் தொழில்முனைவோர் வேலை, வருமானம், செலவு மற்றும் வாடிக்கையாளர் நிலுவையை நினைவில் வைத்திருக்க நோட்டுப் புத்தகங்களை நம்பியிருக்கிறார்கள்.',
    'ஹிசாப் போல் அன்றாட கணக்குப் பதிவை எளிதாக்குகிறது. நீங்கள் முடித்த வேலை, பெற்ற பணம் அல்லது செய்த செலவைப் பற்றிப் பேசுங்கள். உங்கள் தனிப்பட்ட டாஷ்போர்டில் எல்லாம் ஒழுங்கமைக்கப்படும்.',
    'எவ்வளவு சம்பாதித்தீர்கள், எவ்வளவு கிடைத்தது, எவ்வளவு செலவழித்தீர்கள், வாடிக்கையாளர்கள் இன்னும் எவ்வளவு தர வேண்டும் என்பதை அறிந்துகொள்ளுங்கள்.',
  ],
  aboutClosing: 'ஒவ்வொருவரின் கடின உழைப்பும் கணக்கில் வர வேண்டும் என்பதற்காக.',
  featuresKicker: 'சிறப்பம்சங்கள்',
  featuresTitle: 'உங்கள் தொழிலுக்குத் தேவையான அனைத்தும் ஒரே இடத்தில்',
  features: [
    {
      title: '1. குரல் மூலம் கணக்கு',
      description: 'நீண்ட வரிகளைத் தட்டச்சு செய்யாமல் இயல்பாகப் பேசி அன்றாட வேலையைப் பதிவு செய்யுங்கள்.',
      footerText: 'பேசு என்பதைத் தட்டி → வேலை, பணம் அல்லது செலவைப் பதிவிடுங்கள்',
    },
    {
      title: '2. வாடிக்கையாளர் பணக் கண்காணிப்பு',
      description: 'யார் முழுமையாகப் பணம் கொடுத்தார்கள், யார் பகுதி கொடுத்தார்கள், யார் இன்னும் பாக்கி வைத்துள்ளார்கள் என்பதை அறிந்துகொள்ளுங்கள்.',
      statuses: ['முழுதும் பெற்றது', 'பாதி பெற்றது', 'பாக்கி'],
    },
    {
      title: '3. தினசரி வருமானம் மற்றும் செலவுகள்',
      description: 'உங்கள் வருமானம், தொழில் செலவுகள் மற்றும் நிலுவைத் தொகைகளைக் கண்காணியுங்கள்.',
      tags: ['பேசிய தொகை', 'பெற்ற பணம்', 'செலவுகள்', 'பாக்கி தொகை'],
    },
    {
      title: '4. உங்கள் தனிப்பட்ட டாஷ்போர்டு',
      description: 'உள்நுழையும்போதெல்லாம் உங்கள் பதிவுகள் அனைத்தும் ஒரே இடத்தில் ஒழுங்கமைக்கப்பட்டிருப்பதைப் பாருங்கள்.',
      footerText: 'தனிப்பட்ட கணக்கு · வாடிக்கையாளர் & தொழில் நிதிப் பார்வை',
    },
  ],
  howItWorksKicker: 'எப்படி வேலை செய்கிறது',
  howItWorksTitle: 'பேசுவது போல எளிமை',
  steps: [
    { step: '01', title: 'பேசுங்கள்', description: 'முடித்த வேலை, பெற்ற பணம் அல்லது செலவு பற்றி ஹிசாப் போலியிடம் சொல்லுங்கள்.' },
    { step: '02', title: 'உறுதி செய்யுங்கள்', description: 'சேமிப்பதற்கு முன் வாடிக்கையாளர், தொகை மற்றும் விவரங்களைச் சரிபார்க்கவும்.' },
    { step: '03', title: 'சேமியுங்கள்', description: 'உங்கள் பதிவு உங்கள் தனிப்பட்ட கணக்கில் பாதுகாப்பாகச் சேமிக்கப்படும்.' },
    { step: '04', title: 'கண்காணியுங்கள்', description: 'உங்கள் வருமானம், பணம், செலவுகள் மற்றும் பாக்கி தொகையைப் பாருங்கள்.' },
  ],
  communityKicker: 'அனைவருக்கும் உருவாக்கப்பட்டது',
  communityTitle: 'எல்லா வகையான வேலைகளுக்கும் ஏற்றது',
  communitySubtitle:
    'உங்கள் வேலை எதுவாக இருந்தாலும், எப்படிச் சம்பாதித்தாலும், ஹிசாப் போல் உங்கள் பணக் கணக்கை வைத்திருக்க உதவுகிறது.',
  ctaTitle: 'உங்கள் கடின உழைப்புக்கு ஒரு சரியான கணக்கு தேவை.',
  ctaSubtitle: 'ஒரு குரல் பதிவில் தொடங்கி உங்கள் வேலையையும் பணத்தையும் ஒழுங்கமைக்கத் தொடங்குங்கள்.',
  ctaBtn: 'இலவச கணக்கைத் தொடங்குங்கள்',
  privacyPolicyBtn: 'தனியுரிமைக் கொள்கை',
  privacyModalTitle: 'தனியுரிமைக் கொள்கை',
  closeBtn: 'மூடு',
};

const teLanding: LandingCopy = {
  ...enLanding,
  navHome: 'హోమ్',
  navAbout: 'మా గురించి',
  navFeatures: 'ఫీచర్లు',
  navHowItWorks: 'ఇది ఎలా పనిచేస్తుంది',
  chooseLanguageShort: 'మీ భాషను ఎంచుకోండి',
  loginBtn: 'లాగిన్',
  signUpBtn: 'సైన్ అప్',
  heroTagline: 'మీ పని, మీ లెక్క.',
  heroTitle: 'మీ పని. మీ డబ్బు. మీ హిసాబ్.',
  heroSubtitle:
    'మీరు దుకాణం నడుపుతున్నా, సేవలు అందిస్తున్నా, వస్తువులు అమ్ముతున్నా లేదా చిన్న వ్యాపారం చేస్తున్నా — హిసాబ్ బోల్ మీ మాటల ద్వారానే రోజువారీ పని, కస్టమర్ చెల్లింపులు, ఆదాయం మరియు ఖర్చులను ట్రాక్ చేయడంలో సహాయపడుతుంది.',
  getStartedBtn: 'ప్రారంభించండి',
  exploreFeaturesBtn: 'ఫీచర్లు చూడండి',
  heroMeta: ['వాయిస్ & టెక్స్ట్ ఎంట్రీ', '11 భాషలు అందుబాటులో', 'వ్యక్తిగత సురక్షిత ఖాతా'],
  aboutKicker: 'హిసాబ్ బోల్ గురించి',
  aboutTitle: 'మీ లెక్కలు ఉంచుకోవడానికి సులభమైన మార్గం',
  aboutClosing: 'ఎందుకంటే ప్రతి ఒక్కరి కష్టానికి సరైన లెక్క ఉండాలి.',
  featuresKicker: 'ఫీచర్లు',
  featuresTitle: 'మీ వ్యాపారానికి కావలసినవన్నీ ఒకే చోట',
  howItWorksKicker: 'ఎలా పనిచేస్తుంది',
  howItWorksTitle: 'మాట్లాడినంత సులభం',
  communityKicker: 'అందరి కోసం',
  communityTitle: 'ప్రతి రకమైన పనికి అనువైనది',
  ctaTitle: 'మీ కష్టానికి సరైన హిసాబ్ ఉండాలి.',
  ctaSubtitle: 'ఒక్క వాయిస్ ఎంట్రీతో మీ పని మరియు డబ్బును క్రమబద్ధీకరించడం ప్రారంభించండి.',
  ctaBtn: 'మీ ఉచిత ఖాతాను సృష్టించండి',
  privacyPolicyBtn: 'గోప్యతా విధానం',
  privacyModalTitle: 'గోప్యతా విధానం',
  closeBtn: 'మూసివేయి',
};

const knLanding: LandingCopy = {
  ...enLanding,
  navHome: 'ಹೋಮ್',
  navAbout: 'ನಮ್ಮ ಬಗ್ಗೆ',
  navFeatures: 'ವೈಶಿಷ್ಟ್ಯಗಳು',
  navHowItWorks: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  chooseLanguageShort: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆರಿಸಿ',
  loginBtn: 'ಲಾಗಿನ್',
  signUpBtn: 'ಸೈನ್ ಅಪ್',
  heroTagline: 'ನಿಮ್ಮ ಕೆಲಸ, ನಿಮ್ಮ ಲೆಕ್ಕ.',
  heroTitle: 'ನಿಮ್ಮ ಕೆಲಸ. ನಿಮ್ಮ ಹಣ. ನಿಮ್ಮ ಹಿಸಾಬ್.',
  heroSubtitle:
    'ನೀವು ಅಂಗಡಿ ನಡೆಸುತ್ತಿರಲಿ, ಸೇವೆ ನೀಡುತ್ತಿರಲಿ, ಉತ್ಪನ್ನಗಳನ್ನು ಮಾರುತ್ತಿರಲಿ ಅಥವಾ ಸಣ್ಣ ವ್ಯಾಪಾರ ಮಾಡುತ್ತಿರಲಿ — ಹಿಸಾಬ್ ಬೋಲ್ ನಿಮ್ಮ ಧ್ವನಿಯ ಮೂಲಕವೇ ದೈನಂದಿನ ಕೆಲಸ, ಗ್ರಾಹಕರ ಪಾವತಿಗಳು, ಆದಾಯ ಮತ್ತು ವೆಚ್ಚಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
  getStartedBtn: 'ಪ್ರಾರಂಭಿಸಿ',
  exploreFeaturesBtn: 'ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ನೋಡಿ',
  heroMeta: ['ಧ್ವನಿ ಮತ್ತು ಪಠ್ಯ ನಮೂದು', '11 ಭಾಷೆಗಳು ಲಭ್ಯ', 'ಖಾಸಗಿ ವೈಯಕ್ತಿಕ ಖಾತೆ'],
  aboutKicker: 'ಹಿಸಾಬ್ ಬೋಲ್ ಬಗ್ಗೆ',
  aboutTitle: 'ನಿಮ್ಮ ಲೆಕ್ಕವನ್ನು ಇಟ್ಟುಕೊಳ್ಳಲು ಸುಲಭವಾದ ಮಾರ್ಗ',
  aboutClosing: 'ಏಕೆಂದರೆ ಪ್ರತಿಯೊಬ್ಬರ ಕಷ್ಟದ ಕೆಲಸಕ್ಕೂ ಸರಿಯಾದ ಲೆಕ್ಕ ಇರಬೇಕು.',
  featuresKicker: 'ವೈಶಿಷ್ಟ್ಯಗಳು',
  featuresTitle: 'ನಿಮ್ಮ ವ್ಯಾಪಾರಕ್ಕೆ ಬೇಕಾದುದೆಲ್ಲವೂ ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ',
  howItWorksKicker: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  howItWorksTitle: 'ಮಾತನಾಡಿದಷ್ಟೇ ಸುಲಭ',
  communityKicker: 'ಎಲ್ಲರಿಗಾಗಿ',
  communityTitle: 'ಪ್ರತಿಯೊಂದು ರೀತಿಯ ಕೆಲಸಕ್ಕೂ ಸೂಕ್ತ',
  ctaTitle: 'ನಿಮ್ಮ ಕಷ್ಟದ ಕೆಲಸಕ್ಕೆ ಒಂದು ಹಿಸಾಬ್ ಬೇಕು.',
  ctaSubtitle: 'ಒಂದೇ ಧ್ವನಿ ನಮೂದಿನೊಂದಿಗೆ ನಿಮ್ಮ ಕೆಲಸ ಮತ್ತು ಹಣವನ್ನು ವ್ಯವಸ್ಥಿತಗೊಳಿಸಲು ಪ್ರಾರಂಭಿಸಿ.',
  ctaBtn: 'ನಿಮ್ಮ ಉಚಿತ ಖಾತೆಯನ್ನು ರಚಿಸಿ',
  privacyPolicyBtn: 'ಗೌಪ್ಯತಾ ನೀತಿ',
  privacyModalTitle: 'ಗೌಪ್ಯತಾ ನೀತಿ',
  closeBtn: 'ಮುಚ್ಚಿ',
};

const mlLanding: LandingCopy = {
  ...enLanding,
  navHome: 'ഹോം',
  navAbout: 'ഞങ്ങളെക്കുറിച്ച്',
  navFeatures: 'സവിശേഷതകൾ',
  navHowItWorks: 'പ്രവർത്തന രീതി',
  chooseLanguageShort: 'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',
  loginBtn: 'ലോഗിൻ',
  signUpBtn: 'സൈൻ അപ്പ്',
  heroTagline: 'നിങ്ങളുടെ ജോലി, നിങ്ങളുടെ കണക്ക്.',
  heroTitle: 'നിങ്ങളുടെ ജോലി. നിങ്ങളുടെ പണം. നിങ്ങളുടെ ഹിസാബ്.',
  heroSubtitle:
    'നിങ്ങൾ കട നടത്തുന്നയാളോ, സേവനം നൽകുന്നയാളോ, ഉൽപ്പന്നങ്ങൾ വിൽക്കുന്നയാളോ, ചെറുകിട ബിസിനസ്സ് നടത്തുന്നയാളോ ആകട്ടെ — ശബ്ദത്തിലൂടെ തന്നെ ദൈനംദിന ജോലികളും ഇടപാടുകാരുടെ പണമടയ്ക്കലുകളും വരുമാനവും ചെലവുകളും രേഖപ്പെടുത്താൻ ഹിസാബ് ബോൽ സഹായിക്കുന്നു.',
  getStartedBtn: 'ആരംഭിക്കുക',
  exploreFeaturesBtn: 'സവിശേഷതകൾ കാണുക',
  heroMeta: ['ശബ്ദത്തിലൂടെയും ടൈപ്പ് ചെയ്തും', '11 ഭാഷകൾ ലഭ്യം', 'സ്വകാര്യ അക്കൗണ്ട്'],
  aboutKicker: 'ഹിസാബ് ബോലിനെക്കുറിച്ച്',
  aboutTitle: 'കണക്കുകൾ സൂക്ഷിക്കാൻ കൂടുതൽ മികച്ച വഴി',
  aboutClosing: 'കാരണം ഓരോരുത്തരുടെയും അധ്വാനം കൃത്യമായി കണക്കാക്കപ്പെടേണ്ടതാണ്.',
  featuresKicker: 'സവിശേഷതകൾ',
  featuresTitle: 'നിങ്ങളുടെ ബിസിനസ്സിന് ആവശ്യമായതെല്ലാം ഒരിടത്ത്',
  howItWorksKicker: 'പ്രവർത്തന രീതി',
  howItWorksTitle: 'സംസാരിക്കുന്നതുപോലെ ലളിതം',
  communityKicker: 'എല്ലാവർക്കുമായി',
  communityTitle: 'എല്ലാത്തരം ജോലികൾക്കും അനുയോജ്യം',
  ctaTitle: 'നിങ്ങളുടെ കഠിനാധ്വാനത്തിന് കൃത്യമായ കണക്കുണ്ടാകണം.',
  ctaSubtitle: 'ഓരോ ശബ്ദ രേഖപ്പെടുത്തലിലൂടെയും നിങ്ങളുടെ ജോലിയും പണവും ക്രമീകരിച്ചു തുടങ്ങൂ.',
  ctaBtn: 'സൗജന്യ അക്കൗണ്ട് തുടങ്ങുക',
  privacyPolicyBtn: 'സ്വകാര്യതാ നയം',
  privacyModalTitle: 'സ്വകാര്യതാ നയം',
  closeBtn: 'അടയ്ക്കുക',
};

const orLanding: LandingCopy = {
  ...enLanding,
  navHome: 'ହୋମ୍',
  navAbout: 'ଆମ ବିଷୟରେ',
  navFeatures: 'ବୈଶିଷ୍ଟ୍ୟ',
  navHowItWorks: 'କିପରି କାମ କରେ',
  chooseLanguageShort: 'ଆପଣଙ୍କ ଭାଷା ବାଛନ୍ତୁ',
  loginBtn: 'ଲଗଇନ୍',
  signUpBtn: 'ସାଇନ୍ ଅପ୍',
  heroTagline: 'ଆପଣଙ୍କ କାମ, ଆପଣଙ୍କ ହିସାବ।',
  heroTitle: 'ଆପଣଙ୍କ କାମ। ଆପଣଙ୍କ ଟଙ୍କା। ଆପଣଙ୍କ ହିସାବ।',
  heroSubtitle:
    'ଆପଣ ଦୋକାନ ଚଳାନ୍ତୁ, ସେବା ଦିଅନ୍ତୁ, ଜିନିଷ ବିକ୍ରି କରନ୍ତୁ କିମ୍ବା ଛୋଟ ବ୍ୟବସାୟ କରନ୍ତୁ — ହିସାବ ବୋଲ୍ କେବଳ କଥା କହି ଆପଣଙ୍କ ଦୈନନ୍ଦିନ କାମ, ଗ୍ରାହକ ଦେୟ, ଆୟ ଏବଂ ଖର୍ଚ୍ଚର ହିସାବ ରଖିବାରେ ସାହାଯ୍ୟ କରେ।',
  getStartedBtn: 'ଆରମ୍ଭ କରନ୍ତୁ',
  exploreFeaturesBtn: 'ବୈଶିଷ୍ଟ୍ୟ ଦେଖନ୍ତୁ',
  heroMeta: ['ଭଏସ୍ ଓ ଲେଖା ଏଣ୍ଟ୍ରି', '୧୧ଟି ଭାଷା ଉପଲବ୍ଧ', 'ବ୍ୟକ୍ତିଗତ ସୁରକ୍ଷିତ ଖାତା'],
  aboutKicker: 'ହିସାବ ବୋଲ୍ ବିଷୟରେ',
  aboutTitle: 'ଆପଣଙ୍କ ହିସାବ ରଖିବାର ସହଜ ଉପାୟ',
  aboutClosing: 'କାରଣ ପ୍ରତ୍ୟେକ ବ୍ୟକ୍ତିଙ୍କ ପରିଶ୍ରମର ସଠିକ୍ ହିସାବ ହେବା ଉଚିତ।',
  featuresKicker: 'ବୈଶିଷ୍ଟ୍ୟ',
  featuresTitle: 'ଆପଣଙ୍କ ବ୍ୟବସାୟ ପାଇଁ ସବୁକିଛି ଗୋଟିଏ ସ୍ଥାନରେ',
  howItWorksKicker: 'କିପରି କାମ କରେ',
  howItWorksTitle: 'କଥା କହିବା ପରି ସହଜ',
  communityKicker: 'ସମସ୍ତଙ୍କ ପାଇଁ',
  communityTitle: 'ପ୍ରତ୍ୟେକ ପ୍ରକାରର କାମ ପାଇଁ ଉପଯୁକ୍ତ',
  ctaTitle: 'ଆପଣଙ୍କ ପରିଶ୍ରମର ସଠିକ୍ ହିସାବ ରହିବା ଉଚିତ।',
  ctaSubtitle: 'ଗୋଟିଏ ଭଏସ୍ ଏଣ୍ଟ୍ରିରୁ ଆପଣଙ୍କ କାମ ଏବଂ ଟଙ୍କାକୁ ସଜାଡ଼ିବା ଆରମ୍ଭ କରନ୍ତୁ।',
  ctaBtn: 'ମାଗଣା ଆକାଉଣ୍ଟ ଖୋଲନ୍ତୁ',
  privacyPolicyBtn: 'ଗୋପନୀୟତା ନୀତି',
  privacyModalTitle: 'ଗୋପନୀୟତା ନୀତି',
  closeBtn: 'ବନ୍ଦ କରନ୍ତୁ',
};

const paLanding: LandingCopy = {
  ...enLanding,
  navHome: 'ਹੋਮ',
  navAbout: 'ਸਾਡੇ ਬਾਰੇ',
  navFeatures: 'ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ',
  navHowItWorks: 'ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ',
  chooseLanguageShort: 'ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ',
  loginBtn: 'ਲੌਗਇਨ',
  signUpBtn: 'ਸਾਈਨ ਅੱਪ',
  heroTagline: 'ਤੁਹਾਡਾ ਕੰਮ, ਤੁਹਾਡਾ ਹਿਸਾਬ।',
  heroTitle: 'ਤੁਹਾਡਾ ਕੰਮ। ਤੁਹਾਡਾ ਪੈਸਾ। ਤੁਹਾਡਾ ਹਿਸਾਬ।',
  heroSubtitle:
    'ਚਾਹੇ ਤੁਸੀਂ ਦੁਕਾਨ ਚਲਾਉਂਦੇ ਹੋ, ਸੇਵਾਵਾਂ ਦਿੰਦੇ ਹੋ, ਸਮਾਨ ਵੇਚਦੇ ਹੋ ਜਾਂ ਛੋਟਾ ਕਾਰੋਬਾਰ ਕਰਦੇ ਹੋ — ਹਿਸਾਬ ਬੋਲ ਸਿਰਫ਼ ਬੋਲ ਕੇ ਤੁਹਾਡੇ ਰੋਜ਼ਾਨਾ ਦੇ ਕੰਮ, ਗਾਹਕ ਭੁਗਤਾਨ, ਕਮਾਈ ਅਤੇ ਖਰਚਿਆਂ ਦਾ ਹਿਸਾਬ ਰੱਖਣ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ।',
  getStartedBtn: 'ਸ਼ੁਰੂ ਕਰੋ',
  exploreFeaturesBtn: 'ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ ਦੇਖੋ',
  heroMeta: ['ਬੋਲ ਕੇ ਅਤੇ ਲਿਖ ਕੇ ਐਂਟਰੀ', '11 ਭਾਸ਼ਾਵਾਂ ਉਪਲਬਧ', 'ਨਿੱਜੀ ਸੁਰੱਖਿਅਤ ਖਾਤਾ'],
  aboutKicker: 'ਹਿਸਾਬ ਬੋਲ ਬਾਰੇ',
  aboutTitle: 'ਆਪਣਾ ਹਿਸਾਬ ਰੱਖਣ ਦਾ ਵਧੀਆ ਤਰੀਕਾ',
  aboutClosing: 'ਕਿਉਂਕਿ ਹਰ ਇਨਸਾਨ ਦੀ ਮਿਹਨਤ ਦੀ ਸਹੀ ਗਿਣਤੀ ਹੋਣੀ ਜ਼ਰੂਰੀ ਹੈ।',
  featuresKicker: 'ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ',
  featuresTitle: 'ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਦੀ ਹਰ ਲੋੜ, ਇੱਕੋ ਥਾਂ',
  howItWorksKicker: 'ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ',
  howItWorksTitle: 'ਬੋਲਣ ਜਿੰਨਾ ਸੌਖਾ',
  communityKicker: 'ਸਭ ਲਈ ਬਣਿਆ',
  communityTitle: 'ਹਰ ਤਰ੍ਹਾਂ ਦੇ ਕੰਮ ਲਈ ਢੁੱਕਵਾਂ',
  ctaTitle: 'ਤੁਹਾਡੀ ਮਿਹਨਤ ਦਾ ਸਹੀ ਹਿਸਾਬ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
  ctaSubtitle: 'ਇੱਕ-ਇੱਕ ਬੋਲ ਕੇ ਕੀਤੀ ਐਂਟਰੀ ਨਾਲ ਆਪਣੇ ਕੰਮ ਅਤੇ ਪੈਸੇ ਨੂੰ ਸੰਭਾਲਣਾ ਸ਼ੁਰੂ ਕਰੋ।',
  ctaBtn: 'ਆਪਣਾ ਮੁਫ਼ਤ ਖਾਤਾ ਬਣਾਓ',
  privacyPolicyBtn: 'ਗੋਪਨੀਯਤਾ ਨੀਤੀ',
  privacyModalTitle: 'ਗੋਪਨੀਯਤਾ ਨੀਤੀ',
  closeBtn: 'ਬੰਦ ਕਰੋ',
};

const LANDING_BUNDLES: Record<ActiveLanguage, LandingCopy> = {
  en: enLanding,
  hi: hiLanding,
  bn: bnLanding,
  gu: guLanding,
  mr: mrLanding,
  ta: taLanding,
  te: teLanding,
  kn: knLanding,
  ml: mlLanding,
  or: orLanding,
  pa: paLanding,
};

export function getLandingCopy(lang: ActiveLanguage): LandingCopy {
  return LANDING_BUNDLES[lang] ?? enLanding;
}

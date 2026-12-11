export type LandingLang = "tl" | "en";

export const landingCopy: Record<
  LandingLang,
  {
    start: string;
    headline: string;
    body: string;
    heroCta: string;
    demoTitle: string;
    tryApp: string;
    demoBody: string;
    play: string;
    pause: string;
    openScreen: string;
    installTitle: string;
    installLead: string;
    installDetail: string;
    opensInBrowser: string;
    early: string;
    quickLinks: string;
    home: string;
    features: string;
    demonstration: string;
    download: string;
    faq: string;
    scannerTitle: string;
    scannerIndex: string;
    scannerScan: string;
    scannerRead: string;
    downloadAndroid: string;
    downloadIos: string;
    legal: string;
    terms: string;
    privacy: string;
  }
> = {
  tl: {
    start: "Simulan Matuto",
    headline: "Matutunan ang Baybayin,\nLahat sa Isang App!",
    body: "Matuto, Mag-practice, Scan, Translate, at tuklasin lahat nang madali at mabilis! simulan ang iyong Baybayin journey ngayon! 😁",
    heroCta: "Tuklasin at\nI-download!",
    demoTitle: "Demonstrayon",
    tryApp: "Subukan ang App",
    demoBody:
      "Panoorin kung paano mag-scan, mag-translate, at matuto ng Baybayin gamit ang BaybayInscribe.",
    play: "i-play ang video",
    pause: "I-pause",
    openScreen: "Buksan ang screen na ito",
    installTitle: "I-download ang App",
    installLead: "Simulan ang paglalakbay sa Baybayin.",
    installDetail: "Buksan ito sa telepono o sa computer. Walang ekstrang i-install.",
    opensInBrowser: "Bubukas sa browser",
    early: "Maging Unang Makaranas ng App!",
    quickLinks: "Quick Links",
    home: "Home",
    features: "Features",
    demonstration: "Demonstration",
    download: "Download App",
    faq: "Mga Tanong",
    scannerTitle: "Iskaner ng Baybayin",
    scannerIndex: "Ika-2 sa 7 na feature",
    scannerScan: "Mabilis na pag-scan ng teksto",
    scannerRead: "Mabilis na pagkilala ng titik",
    downloadAndroid: "I-download para sa Android",
    downloadIos: "I-download para sa iOS",
    legal: "Legal",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
  },
  en: {
    start: "Start learning",
    headline: "Learn Baybayin,\nall in one app!",
    body: "Learn, practice, scan, translate, and explore it quickly and easily. Start your Baybayin journey now! 😁",
    heroCta: "Explore and\ndownload!",
    demoTitle: "Demonstration",
    tryApp: "Try the app",
    demoBody: "See how scanning, translation, and Baybayin lessons work in BaybayInscribe.",
    play: "Play the video",
    pause: "Pause",
    openScreen: "Open this screen",
    installTitle: "Download the app",
    installLead: "Start the Baybayin journey.",
    installDetail: "Open it on a phone or a computer. Nothing extra to install.",
    opensInBrowser: "Opens in the browser",
    early: "Be the first to try the app!",
    quickLinks: "Quick Links",
    home: "Home",
    features: "Features",
    demonstration: "Demonstration",
    download: "Download App",
    faq: "FAQ",
    scannerTitle: "Baybayin Scanner",
    scannerIndex: "Feature 2 out of 7",
    scannerScan: "Instant text scanning",
    scannerRead: "Quick character recognition",
    downloadAndroid: "Download for Android",
    downloadIos: "Download for iOS",
    legal: "Legal",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
  },
};

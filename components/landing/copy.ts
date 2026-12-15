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
    featuresList: readonly {
      title: string;
      href: string;
      image: string;
      caption: string;
      points: readonly [string, string];
    }[];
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
    demoBody: "Panoorin ang mga aralin, isang aralin, at kung paano isinusulat ang bata.",
    play: "i-play ang video",
    pause: "I-pause",
    openScreen: "Buksan ang screen na ito",
    installTitle: "I-download ang App",
    installLead: "Simulan ang paglalakbay sa Baybayin.",
    installDetail: "Buksan ito sa telepono o sa computer. Walang ekstrang i-install.",
    opensInBrowser: "Bubukas sa browser",
    early: "Buksan ang app",
    quickLinks: "Quick Links",
    home: "Home",
    features: "Features",
    demonstration: "Demonstration",
    download: "Download App",
    faq: "Mga Tanong",
    featuresList: [
      {
        title: "Mga Aralin",
        href: "/learn",
        image: "/landing/screens/learn.png",
        caption: "Pantig at kudlit",
        points: ["Ang bawat titik ay isang pantig", "Ang kudlit ay nasa taas o baba"],
      },
      {
        title: "Transliterasyon",
        href: "/transliterator",
        image: "/landing/screens/translate.png",
        caption: "Latin at Baybayin",
        points: ["Ang bata ay ᜊᜆ", "Hindi ipinapasok ang ᜀ sa loob ng pantig"],
      },
      {
        title: "Iskaner ng Baybayin",
        href: "/ai/vision",
        image: "/landing/screens/scanner.png",
        caption: "Larawan ng titik",
        points: ["Mag-upload ng larawan ng titik", "Ang pagkilala ay nasa device"],
      },
    ],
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
    demoBody: "Watch the lessons, one lesson, and how bata is written.",
    play: "Play the video",
    pause: "Pause",
    openScreen: "Open this screen",
    installTitle: "Download the app",
    installLead: "Start the Baybayin journey.",
    installDetail: "Open it on a phone or a computer. Nothing extra to install.",
    opensInBrowser: "Opens in the browser",
    early: "Open the app",
    quickLinks: "Quick Links",
    home: "Home",
    features: "Features",
    demonstration: "Demonstration",
    download: "Download App",
    faq: "FAQ",
    featuresList: [
      {
        title: "Lessons",
        href: "/learn",
        image: "/landing/screens/learn.png",
        caption: "Syllables and kudlit",
        points: ["Each character is one syllable", "A kudlit sits above or below"],
      },
      {
        title: "Transliterator",
        href: "/transliterator",
        image: "/landing/screens/translate.png",
        caption: "Latin and Baybayin",
        points: ["bata is ᜊᜆ", "ᜀ is not inserted inside a syllable"],
      },
      {
        title: "Baybayin Scanner",
        href: "/ai/vision",
        image: "/landing/screens/scanner.png",
        caption: "A photo of a character",
        points: ["Upload a photo of a character", "Recognition runs on the device"],
      },
    ],
    downloadAndroid: "Download for Android",
    downloadIos: "Download for iOS",
    legal: "Legal",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
  },
};

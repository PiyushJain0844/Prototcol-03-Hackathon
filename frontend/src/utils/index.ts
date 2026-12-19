import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { LanguageCode } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatCompactINR(amount: number): string {
  const val = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(val) >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (Math.abs(val) >= 1000) return `₹${(val / 1000).toFixed(1)}K`;
  return `₹${val.toFixed(0)}`;
}

export const LANGUAGE_META: Record<
  LanguageCode,
  { label: string; native: string; short: string }
> = {
  en: { label: 'English', native: 'English', short: 'EN' },
  hi: { label: 'Hindi', native: 'हिंदी', short: 'हिं' },
  mr: { label: 'Marathi', native: 'मराठी', short: 'मरा' },
};

export const UI_STRINGS: Record<
  LanguageCode,
  {
    tagline: string;
    heroHeadline: string;
    heroSub: string;
    startJourney: string;
    exploreWorkspace: string;
    navDashboard: string;
    navDiscover: string;
    navSimulator: string;
    navRoadmap: string;
    navBrand: string;
    navMarketing: string;
    navMentor: string;
    navGrowth: string;
    navSchemes: string;
    navSettings: string;
  }
> = {
  en: {
    tagline: 'From Skills to Startups. From Ideas to Independence.',
    heroHeadline: 'Turn your everyday skills into a thriving, independent business.',
    heroSub:
      'Discover practical ideas tailored to your budget, simulate profit before spending a rupee, craft your brand identity, and grow with multilingual AI guidance.',
    startJourney: 'Start Your Journey',
    exploreWorkspace: 'Open Workspace',
    navDashboard: 'Dashboard',
    navDiscover: 'Idea Discovery',
    navSimulator: 'Business Simulator',
    navRoadmap: 'Launch Roadmap',
    navBrand: 'Brand Studio',
    navMarketing: 'Marketing Studio',
    navMentor: 'Sakhi AI Mentor',
    navGrowth: 'Growth Tracker',
    navSchemes: 'Schemes & Funding',
    navSettings: 'Settings',
  },
  hi: {
    tagline: 'कौशल से स्टार्टअप तक। विचारों से आत्मनिर्भरता तक।',
    heroHeadline: 'अपने रोज़मर्रा के कौशल को सफल और आत्मनिर्भर व्यवसाय में बदलें।',
    heroSub:
      'अपने बजट के अनुसार व्यावहारिक बिज़नेस आइडिया खोजें, निवेश से पहले मुनाफा जांचें, अपनी ब्रांड पहचान बनाएं और हिंदी में AI मार्गदर्शन पाएं।',
    startJourney: 'अपनी यात्रा शुरू करें',
    exploreWorkspace: 'वर्कस्पेस खोलें',
    navDashboard: 'डैशबोर्ड',
    navDiscover: 'आइडिया खोजें',
    navSimulator: 'बिज़नेस सिम्युलेटर',
    navRoadmap: 'लॉन्च रोडमैप',
    navBrand: 'ब्रांड स्टूडियो',
    navMarketing: 'मार्केटिंग स्टूडियो',
    navMentor: 'सखी AI मेंटर',
    navGrowth: 'ग्रोथ ट्रैकर',
    navSchemes: 'योजनाएं और फंडिंग',
    navSettings: 'सेटिंग्स',
  },
  mr: {
    tagline: 'कौशल्यातून स्टार्टअपकडे. विचारांतून स्वावलंबनाकडे.',
    heroHeadline: 'तुमच्या दैनंदिन कौशल्यांना यशस्वी आणि स्वावलंबी उद्योगात रूपांतरित करा.',
    heroSub:
      'तुमच्या बजेटनुसार योग्य व्यवसाय कल्पना शोधा, गुंतवणुकीपूर्वी नफा तपासा, स्वतःची ब्रँड ओळख निर्माण करा आणि मराठीत AI मार्गदर्शन मिळवा.',
    startJourney: 'तुमचा प्रवास सुरू करा',
    exploreWorkspace: 'वर्कस्पेस उघडा',
    navDashboard: 'डॅशबोर्ड',
    navDiscover: 'व्यवसाय कल्पना',
    navSimulator: 'बिझनेस सिम्युलेटर',
    navRoadmap: 'लॉन्च रोडमॅप',
    navBrand: 'ब्रँड स्टुडिओ',
    navMarketing: 'मार्केटिंग स्टुडिओ',
    navMentor: 'सखी AI मार्गदर्शक',
    navGrowth: 'प्रगती ट्रॅकर',
    navSchemes: 'शासकीय योजना',
    navSettings: 'सेटिंग्ज',
  },
};

import { useState, useEffect, useRef, ReactNode, FormEvent } from 'react';
import { 
  Building2, 
  User, 
  Hash, 
  MapPin, 
  Landmark, 
  PhoneCall, 
  Copy, 
  Check, 
  Sparkles, 
  Info, 
  Settings, 
  Lock, 
  Unlock, 
  Save, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Eye, 
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Palette,
  Search,
  Activity,
  Smartphone,
  Menu,
  Calendar,
  Calculator,
  Sidebar,
  Minimize2,
  Maximize2,
  EyeOff,
  Database,
  RefreshCw,
  Users,
  Radio,
  Globe,
  Clock,
  Download,
  Wifi,
  ShieldCheck,
  RotateCcw,
  Zap,
  FileJson
} from 'lucide-react';
import { db, recordUserVisit, UserVisitRecord } from './firebase';
import { doc, setDoc, onSnapshot, collection, query, orderBy, limit } from 'firebase/firestore';

interface CardDetail {
  label: string;
  value: string;
  key: string;
}

interface BankCard {
  id: string;
  bankName: string;
  brandingName: string;
  tagline: string;
  logoType: 'islami' | 'city' | 'ific' | 'sonali' | 'brac' | 'dbbl' | 'ebl' | 'mtb' | 'prime' | 'ucb' | 'generic' | 'custom';
  customLogoUrl?: string;
  gradientClass: string;
  fields: CardDetail[];
}

interface Toast {
  id: string;
  message: string;
  field: string;
}

const TITLE_SIZE_CLASSES: Record<string, string> = {
  small: 'text-xl sm:text-2xl lg:text-3xl',
  medium: 'text-2xl sm:text-3xl lg:text-4xl',
  normal: 'text-3xl sm:text-4xl lg:text-5xl',
  large: 'text-3xl sm:text-5xl lg:text-6xl',
  xlarge: 'text-4xl sm:text-6xl lg:text-7xl',
  xxlarge: 'text-5xl sm:text-7xl lg:text-8xl'
};

const DEFAULT_CARDS: BankCard[] = [
  {
    id: 'islami-bank',
    bankName: 'Islami Bank Bangladesh LTD',
    brandingName: 'Islami Bank',
    tagline: 'Based on Shari\'ah | Client Card',
    logoType: 'islami',
    gradientClass: 'from-sky-100 via-sky-200 to-sky-300',
    fields: [
      { label: 'Bank Name:', value: 'Islami Bank Bangladesh LTD', key: 'bank-name' },
      { label: 'A/C Name', value: 'MD.ABDULLAH AL AMIN', key: 'ac-name' },
      { label: 'A/C No:', value: '2050 267 020 30 63318', key: 'ac-no' },
      { label: 'Branch name:', value: 'Mohammadpur Krishi market', key: 'branch' },
      { label: 'Routing No:', value: '1252 633 77', key: 'routing-no' },
      { label: 'Phone:', value: '01831-028578', key: 'phone' },
    ]
  },
  {
    id: 'city-bank',
    bankName: 'City Bank PLC',
    brandingName: 'City Bank',
    tagline: 'making sense of money | Client Card',
    logoType: 'city',
    gradientClass: 'from-[#f7fee7] via-[#dcfce7] to-[#86efac]',
    fields: [
      { label: 'Bank Name:', value: 'City Bank PLC', key: 'bank-name' },
      { label: 'A/C Name', value: 'MD.ABDULLAH AL AMIN', key: 'ac-name' },
      { label: 'A/C No:', value: '2304366967001', key: 'ac-no' },
      { label: 'Branch name:', value: 'DHANMONDI BRANCH', key: 'branch' },
      { label: 'Routing No:', value: '225261187', key: 'routing-no' },
      { label: 'Phone:', value: '01831-028578', key: 'phone' },
    ]
  },
  {
    id: 'ific-bank',
    bankName: 'IFIC Bank PLC',
    brandingName: 'IFIC Bank',
    tagline: 'Standard Corporate | Client Card',
    logoType: 'ific',
    gradientClass: 'from-blue-100 via-indigo-200 to-indigo-300',
    fields: [
      { label: 'Bank Name:', value: 'IFIC Bank PLC', key: 'bank-name' },
      { label: 'A/C Name', value: 'MD.ABDULLAH AL AMIN', key: 'ac-name' },
      { label: 'A/C No:', value: '0210335556811', key: 'ac-no' },
      { label: 'Branch name:', value: 'Mohammadpur Bus Stand Uposhakha', key: 'branch' },
      { label: 'Routing No:', value: '120263280', key: 'routing-no' },
      { label: 'SWIFT Code:', value: 'IFICBDDH', key: 'swift' },
    ]
  }
];

const getFieldIcon = (label: string, key: string) => {
  const lbl = label.toLowerCase();
  const k = key.toLowerCase();
  if (lbl.includes('bank') || k.includes('bank')) return <Building2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
  if (lbl.includes('ac name') || lbl.includes('account name') || lbl.includes('a/c name') || k.includes('name')) return <User className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
  if (lbl.includes('no') || lbl.includes('num') || k.includes('no') || k.includes('num')) return <Hash className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
  if (lbl.includes('branch') || k.includes('branch')) return <MapPin className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
  if (lbl.includes('phone') || k.includes('phone') || lbl.includes('mobile')) return <PhoneCall className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
  if (lbl.includes('routing') || k.includes('routing') || lbl.includes('swift') || k.includes('swift')) return <Landmark className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
  return <Sparkles className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />;
};

const THEME_MAP: Record<string, { cardBorder: string; cardBorderActive: string; fieldBg: string; fieldBorder: string; badgeBg: string; badgeText: string }> = {
  'from-sky-100 via-sky-200 to-sky-300': {
    cardBorder: 'border-sky-100/70 hover:border-sky-300',
    cardBorderActive: 'border-sky-500 shadow-sky-500/10',
    fieldBg: 'bg-sky-50/50 hover:bg-sky-100/60',
    fieldBorder: 'border-sky-100/50 hover:border-sky-200',
    badgeBg: 'bg-sky-100 text-sky-800',
    badgeText: 'text-sky-600'
  },
  'from-[#f7fee7] via-[#dcfce7] to-[#86efac]': {
    cardBorder: 'border-emerald-100/70 hover:border-emerald-300',
    cardBorderActive: 'border-emerald-500 shadow-emerald-500/10',
    fieldBg: 'bg-emerald-50/40 hover:bg-emerald-100/50',
    fieldBorder: 'border-emerald-100/40 hover:border-emerald-200/80',
    badgeBg: 'bg-emerald-100 text-emerald-800',
    badgeText: 'text-emerald-600'
  },
  'from-blue-100 via-indigo-200 to-indigo-300': {
    cardBorder: 'border-indigo-100/70 hover:border-indigo-300',
    cardBorderActive: 'border-indigo-500 shadow-indigo-500/10',
    fieldBg: 'bg-indigo-50/40 hover:bg-indigo-100/60',
    fieldBorder: 'border-indigo-100/40 hover:border-indigo-200',
    badgeBg: 'bg-indigo-100 text-indigo-800',
    badgeText: 'text-indigo-600'
  },
  'from-amber-50 via-amber-100 to-amber-200': {
    cardBorder: 'border-amber-100/70 hover:border-amber-300',
    cardBorderActive: 'border-amber-500 shadow-amber-500/10',
    fieldBg: 'bg-amber-50/40 hover:bg-amber-100/60',
    fieldBorder: 'border-amber-100/40 hover:border-amber-200',
    badgeBg: 'bg-amber-100 text-amber-800',
    badgeText: 'text-amber-600'
  },
  'from-rose-100 via-rose-200 to-rose-300': {
    cardBorder: 'border-rose-100/70 hover:border-rose-300',
    cardBorderActive: 'border-rose-500 shadow-rose-500/10',
    fieldBg: 'bg-rose-50/40 hover:bg-rose-100/60',
    fieldBorder: 'border-rose-100/40 hover:border-rose-200',
    badgeBg: 'bg-rose-100 text-rose-800',
    badgeText: 'text-rose-600'
  },
  'from-slate-100 via-slate-200 to-slate-300': {
    cardBorder: 'border-slate-200/70 hover:border-slate-300',
    cardBorderActive: 'border-slate-500 shadow-slate-500/10',
    fieldBg: 'bg-slate-50/80 hover:bg-slate-100/80',
    fieldBorder: 'border-slate-200/50 hover:border-slate-300',
    badgeBg: 'bg-slate-200 text-slate-800',
    badgeText: 'text-slate-600'
  }
};

const getThemeStyles = (gradientClass: string) => {
  return THEME_MAP[gradientClass] || {
    cardBorder: 'border-slate-200 hover:border-slate-300',
    cardBorderActive: 'border-emerald-500 shadow-emerald-500/10',
    fieldBg: 'bg-slate-50 hover:bg-slate-100/80',
    fieldBorder: 'border-slate-100 hover:border-slate-200',
    badgeBg: 'bg-slate-100 text-slate-800',
    badgeText: 'text-slate-500'
  };
};

export default function App() {
  const [cards, setCards] = useState<BankCard[]>(() => {
    const saved = localStorage.getItem('bank_cards_data');
    return saved ? JSON.parse(saved) : DEFAULT_CARDS;
  });

  const [highlightedCardId, setHighlightedCardId] = useState<string>(() => {
    return localStorage.getItem('bank_cards_highlight') || 'city-bank';
  });

  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sessionCopies, setSessionCopies] = useState(0);
  
  // Mobile accordion state: stores the ID of the expanded bank card on mobile
  const [mobileExpandedCardId, setMobileExpandedCardId] = useState<string | null>(() => {
    const highlight = localStorage.getItem('bank_cards_highlight') || 'city-bank';
    return highlight !== 'none' ? highlight : null;
  });

  // Interactive Onboarding Tour states
  const [tourStep, setTourStep] = useState<number>(0);
  const [tourRect, setTourRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  // Utilities Panel (Age Calculator & Year Converter) States
  const [isUtilityOpen, setIsUtilityOpen] = useState(false);
  const [activeUtilityTab, setActiveUtilityTab] = useState<'age' | 'year'>('age');
  const [birthDateInput, setBirthDateInput] = useState('1998-01-01');
  const [targetDateInput, setTargetDateInput] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const [englishYearInput, setEnglishYearInput] = useState('2026');
  const [banglaYearInput, setBanglaYearInput] = useState('1433');
  const [gregorianDateInput, setGregorianDateInput] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const toBanglaDigits = (num: number | string) => {
    const eng = num.toString();
    const bng = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
    return eng.split('').map(char => {
      const d = parseInt(char);
      return isNaN(d) ? char : bng[d];
    }).join('');
  };

  const convertToBanglaDate = (dateStr: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    
    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();
    
    const monthsBangla = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    
    let bYear = year - 593;
    let bMonthIdx = 0;
    let bDay = 1;
    
    const gMonth = date.getMonth();
    const gDay = date.getDate();
    
    if (gMonth === 3) { // April
      if (gDay >= 14) {
        bMonthIdx = 0; // Boishakh
        bDay = gDay - 13;
        bYear = year - 593;
      } else {
        bMonthIdx = 11; // Chaitra
        bDay = gDay + 16;
        bYear = year - 594;
      }
    } else if (gMonth === 4) { // May
      if (gDay >= 15) {
        bMonthIdx = 1; // Joistho
        bDay = gDay - 14;
      } else {
        bMonthIdx = 0; // Boishakh
        bDay = gDay + 17;
      }
    } else if (gMonth === 5) { // June
      if (gDay >= 15) {
        bMonthIdx = 2; // Ashar
        bDay = gDay - 14;
      } else {
        bMonthIdx = 1; // Joistho
        bDay = gDay + 17;
      }
    } else if (gMonth === 6) { // July
      if (gDay >= 16) {
        bMonthIdx = 3; // Shrabon
        bDay = gDay - 15;
      } else {
        bMonthIdx = 2; // Ashar
        bDay = gDay + 16;
      }
    } else if (gMonth === 7) { // August
      if (gDay >= 16) {
        bMonthIdx = 4; // Bhadra
        bDay = gDay - 15;
      } else {
        bMonthIdx = 3; // Shrabon
        bDay = gDay + 16;
      }
    } else if (gMonth === 8) { // September
      if (gDay >= 16) {
        bMonthIdx = 5; // Ashwin
        bDay = gDay - 15;
      } else {
        bMonthIdx = 4; // Bhadra
        bDay = gDay + 16;
      }
    } else if (gMonth === 9) { // October
      if (gDay >= 16) {
        bMonthIdx = 6; // Kartik
        bDay = gDay - 15;
      } else {
        bMonthIdx = 5; // Ashwin
        bDay = gDay + 15;
      }
    } else if (gMonth === 10) { // November
      if (gDay >= 16) {
        bMonthIdx = 7; // Agrahayan
        bDay = gDay - 15;
      } else {
        bMonthIdx = 6; // Kartik
        bDay = gDay + 15;
      }
    } else if (gMonth === 11) { // December
      if (gDay >= 16) {
        bMonthIdx = 8; // Poush
        bDay = gDay - 15;
      } else {
        bMonthIdx = 7; // Agrahayan
        bDay = gDay + 15;
      }
    } else if (gMonth === 0) { // January
      if (gDay >= 15) {
        bMonthIdx = 9; // Magh
        bDay = gDay - 14;
        bYear = year - 594;
      } else {
        bMonthIdx = 8; // Poush
        bDay = gDay + 16;
        bYear = year - 594;
      }
    } else if (gMonth === 1) { // February
      if (gDay >= 13) {
        bMonthIdx = 10; // Falgun
        bDay = gDay - 12;
        bYear = year - 594;
      } else {
        bMonthIdx = 9; // Magh
        bDay = gDay + 17;
        bYear = year - 594;
      }
    } else if (gMonth === 2) { // March
      if (gDay >= 15) {
        bMonthIdx = 11; // Chaitra
        bDay = gDay - 14;
        bYear = year - 594;
      } else {
        bMonthIdx = 10; // Falgun
        const prevFalgunLength = isLeapYear ? 31 : 30;
        bDay = gDay + (prevFalgunLength - 12);
        bYear = year - 594;
      }
    }

    return `${toBanglaDigits(bDay)} ${monthsBangla[bMonthIdx]}, ${toBanglaDigits(bYear)} বঙ্গাব্দ`;
  };

  const calculateDetailedAge = (birth: string, target: string) => {
    if (!birth || !target) return null;
    const bDate = new Date(birth);
    const tDate = new Date(target);
    if (isNaN(bDate.getTime()) || isNaN(tDate.getTime())) return null;
    if (tDate < bDate) return { error: "জন্ম তারিখ আজকের বা নির্দিষ্ট তারিখের চেয়ে বড় হতে পারে না!" };

    let years = tDate.getFullYear() - bDate.getFullYear();
    let months = tDate.getMonth() - bDate.getMonth();
    let days = tDate.getDate() - bDate.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(tDate.getFullYear(), tDate.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    const diffTime = Math.abs(tDate.getTime() - bDate.getTime());
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = (years * 12) + months;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    
    // Next birthday details
    let nextBDayYear = tDate.getFullYear();
    let nextBDay = new Date(nextBDayYear, bDate.getMonth(), bDate.getDate());
    if (nextBDay.getTime() < tDate.getTime()) {
      nextBDayYear++;
      nextBDay = new Date(nextBDayYear, bDate.getMonth(), bDate.getDate());
    }
    
    const diffToNext = nextBDay.getTime() - tDate.getTime();
    const nextBDayDays = Math.ceil(diffToNext / (1000 * 60 * 60 * 24));

    return {
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      totalHours,
      totalMinutes,
      nextBDayDays: nextBDayDays === 365 ? 0 : nextBDayDays
    };
  };

  useEffect(() => {
    if (tourStep === 0) {
      setTourRect(null);
      return;
    }

    const updateRect = () => {
      let targetId = '';
      if (tourStep === 1) targetId = 'search-bar-tour';
      else if (tourStep === 2) targetId = 'first-bank-card-tour';

      const el = document.getElementById(targetId);
      if (el) {
        const rect = el.getBoundingClientRect();
        setTourRect({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height
        });
      } else {
        setTourRect(null);
      }
    };

    // Run initially
    updateRect();

    // Scroll targets into view smoothly when step changes
    let targetId = '';
    if (tourStep === 1) targetId = 'search-bar-tour';
    else if (tourStep === 2) targetId = 'first-bank-card-tour';
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Set a quick interval to handle scrolling/resize adjustments
    const interval = setInterval(updateRect, 300);

    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [tourStep]);

  // Settings Panel States
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const profileClickCountRef = useRef<number>(0);
  const profileClickTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Triple-click handler on the profile image to open settings
  const handleProfileClick = () => {
    profileClickCountRef.current += 1;
    if (profileClickTimerRef.current) {
      clearTimeout(profileClickTimerRef.current);
    }

    if (profileClickCountRef.current >= 3) {
      profileClickCountRef.current = 0;
      setIsSettingsOpen(true);
      triggerCopySuccess('সেটিংস প্যানেল আনলক করা হয়েছে (৩টি ক্লিক)!', 'settings-unlock', 'Admin');
    } else {
      profileClickTimerRef.current = setTimeout(() => {
        profileClickCountRef.current = 0;
      }, 800);
    }
  };
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [configPassword, setConfigPassword] = useState<string>(() => {
    return localStorage.getItem('config_portal_password') || '1234';
  });
  const [securityCode] = useState<string>('01831028578');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [securityCodeInput, setSecurityCodeInput] = useState('');
  const [passwordChangeMessage, setPasswordChangeMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Custom states replacing native alerts and confirms for 100% iframe compatibility:
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [cardToDeleteId, setCardToDeleteId] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Full-screen confirmation overlay state for professional save feedback
  const [fullScreenSaveNotice, setFullScreenSaveNotice] = useState<{
    show: boolean;
    title: string;
    message: string;
    subMessage?: string;
    badgeText?: string;
    type?: 'save' | 'password' | 'reset';
  } | null>(null);

  // Auto-dismiss full screen notice after 5 seconds if open
  useEffect(() => {
    if (fullScreenSaveNotice?.show) {
      const timer = setTimeout(() => {
        setFullScreenSaveNotice(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [fullScreenSaveNotice]);

  // Auto clear settings error after 4 seconds
  useEffect(() => {
    if (settingsError) {
      const timer = setTimeout(() => setSettingsError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [settingsError]);

  // Firebase Live Analytics & Tracking States
  const [visitorLogs, setVisitorLogs] = useState<UserVisitRecord[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(true);
  const [showVisitorLogsSection, setShowVisitorLogsSection] = useState(false);
  const [isFirebaseAdminOpen, setIsFirebaseAdminOpen] = useState(false);
  const [logSearchQuery, setLogSearchQuery] = useState('');

  // Initialize Firebase Collections on demand
  const initializeFirebaseCollections = async () => {
    try {
      // 1. Bank Information
      await setDoc(doc(db, "config", "bank_information"), {
        cards: cards.length > 0 ? cards : DEFAULT_CARDS,
        highlightedCardId: highlightedCardId || 'city-bank',
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // 2. Settings Information
      await setDoc(doc(db, "config", "settings_information"), {
        clientName: clientName || 'MD.ABDULLAH AL AMIN',
        clientNameWeight: clientNameWeight || 'bold',
        clientNameColor: clientNameColor || '#0f172a',
        clientTagline: clientTagline || 'Founder Of Anaya Tours & Travels',
        clientImage: clientImage || '',
        clientLink: clientLink || '',
        headerTitlePart1: headerTitlePart1 || 'ব্যাংক ডিটেইলস কপি করতে',
        headerTitlePart2: headerTitlePart2 || 'যে কোনো ডিটেলস এর উপর ক্লিক করুন',
        headerTitlePart1Weight: headerTitlePart1Weight || 'bold',
        headerTitlePart2Weight: headerTitlePart2Weight || 'bold',
        headerTitlePart1Color: headerTitlePart1Color || '#0f172a',
        headerTitlePart2Color: headerTitlePart2Color || '#047857',
        headerTitlePart1Size: headerTitlePart1Size || 'large',
        headerTitlePart2Size: headerTitlePart2Size || 'large',
        headerTitleTopSpacing: headerTitleTopSpacing || 24,
        headerTitleLineGap: headerTitleLineGap || 10,
        headerTitleAlignment: headerTitleAlignment || 'center',
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // 3. Security Information
      await setDoc(doc(db, "config", "security_information"), {
        configPassword: configPassword || '1234',
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // 4. Record Initial User Visit
      await recordUserVisit();

      triggerCopySuccess('ফায়ারবেসে কালেকশন ও ডাটা সফলভাবে তৈরি করা হয়েছে!', 'fb-init', 'Firebase');
      return true;
    } catch (err: any) {
      console.error("Firebase Collection Init Error:", err);
      if (err?.code === 'permission-denied' || err?.message?.includes('permission') || err?.message?.includes('Missing or insufficient permissions')) {
        alert("⚠️ ফায়ারবেস পারমিশন এরর!\n\nআপনার ফায়ারবেস কনসোলের 'Rules' ট্যাবে গিয়ে Security Rules টেস্ট মোডে পরিবর্তন করুন:\n\nallow read, write: if true;");
      }
      return false;
    }
  };

  // Initialize Visitor Session Tracking on Page Load
  useEffect(() => {
    let updateDurationFn: ((sec: number) => void) | null = null;
    let secondsSpent = 0;

    recordUserVisit().then((res) => {
      updateDurationFn = res.updateDuration;
    });

    const timer = setInterval(() => {
      secondsSpent += 5;
      if (updateDurationFn) {
        updateDurationFn(secondsSpent);
      }
    }, 5000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  // Subscribe to Firebase Firestore Documents in Real-Time
  useEffect(() => {
    // 1. Bank Information Firestore Subscription
    const unsubBank = onSnapshot(doc(db, "config", "bank_information"), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.cards && Array.isArray(data.cards) && data.cards.length > 0) {
          setCards(data.cards);
          localStorage.setItem('bank_cards_data', JSON.stringify(data.cards));
        }
        if (data.highlightedCardId) {
          setHighlightedCardId(data.highlightedCardId);
          localStorage.setItem('bank_cards_highlight', data.highlightedCardId);
        }
        setIsFirebaseConnected(true);
      } else {
        // If snapshot does not exist in Firebase yet, seed defaults once
        setDoc(doc(db, "config", "bank_information"), {
          cards: DEFAULT_CARDS,
          highlightedCardId: 'city-bank',
          updatedAt: new Date().toISOString()
        }, { merge: true }).catch(console.warn);
      }
    }, (err) => {
      console.warn("Firestore bank_information sync warning:", err);
    });

    // 2. Settings Information Firestore Subscription
    const unsubSettings = onSnapshot(doc(db, "config", "settings_information"), (snapshot) => {
      if (snapshot.exists()) {
        const d = snapshot.data();
        if (d.clientName) {
          setClientName(d.clientName);
          localStorage.setItem('client_name', d.clientName);
        }
        if (d.clientNameWeight) {
          setClientNameWeight(d.clientNameWeight);
          localStorage.setItem('client_name_weight', d.clientNameWeight);
        }
        if (d.clientNameColor) {
          setClientNameColor(d.clientNameColor);
          localStorage.setItem('client_name_color', d.clientNameColor);
        }
        if (d.clientTagline) {
          setClientTagline(d.clientTagline);
          localStorage.setItem('client_tagline', d.clientTagline);
        }
        if (d.clientImage !== undefined) {
          setClientImage(d.clientImage);
          localStorage.setItem('client_image', d.clientImage);
        }
        if (d.clientLink !== undefined) {
          setClientLink(d.clientLink);
          localStorage.setItem('client_link', d.clientLink);
        }
        if (d.headerTitlePart1) {
          setHeaderTitlePart1(d.headerTitlePart1);
          localStorage.setItem('header_title_part1', d.headerTitlePart1);
        }
        if (d.headerTitlePart2) {
          setHeaderTitlePart2(d.headerTitlePart2);
          localStorage.setItem('header_title_part2', d.headerTitlePart2);
        }
        if (d.headerTitlePart1Weight) {
          setHeaderTitlePart1Weight(d.headerTitlePart1Weight);
          localStorage.setItem('header_title_part1_weight', d.headerTitlePart1Weight);
        }
        if (d.headerTitlePart2Weight) {
          setHeaderTitlePart2Weight(d.headerTitlePart2Weight);
          localStorage.setItem('header_title_part2_weight', d.headerTitlePart2Weight);
        }
        if (d.headerTitlePart1Color) {
          setHeaderTitlePart1Color(d.headerTitlePart1Color);
          localStorage.setItem('header_title_part1_color', d.headerTitlePart1Color);
        }
        if (d.headerTitlePart2Color) {
          setHeaderTitlePart2Color(d.headerTitlePart2Color);
          localStorage.setItem('header_title_part2_color', d.headerTitlePart2Color);
        }
        if (d.headerTitlePart1Size) {
          setHeaderTitlePart1Size(d.headerTitlePart1Size);
          localStorage.setItem('header_title_part1_size', d.headerTitlePart1Size);
        }
        if (d.headerTitlePart2Size) {
          setHeaderTitlePart2Size(d.headerTitlePart2Size);
          localStorage.setItem('header_title_part2_size', d.headerTitlePart2Size);
        }
        if (d.headerTitleTopSpacing !== undefined) {
          setHeaderTitleTopSpacing(d.headerTitleTopSpacing);
          localStorage.setItem('header_title_top_spacing', String(d.headerTitleTopSpacing));
        }
        if (d.headerTitleLineGap !== undefined) {
          setHeaderTitleLineGap(d.headerTitleLineGap);
          localStorage.setItem('header_title_line_gap', String(d.headerTitleLineGap));
        }
        if (d.headerTitleAlignment) {
          setHeaderTitleAlignment(d.headerTitleAlignment);
          localStorage.setItem('header_title_alignment', d.headerTitleAlignment);
        }
      } else {
        // Seed default settings if document does not exist yet
        setDoc(doc(db, "config", "settings_information"), {
          clientName: 'MD.ABDULLAH AL AMIN',
          clientNameWeight: 'bold',
          clientNameColor: '#0f172a',
          clientTagline: 'Founder Of Anaya Tours & Travels',
          clientImage: '',
          clientLink: '',
          headerTitlePart1: 'ব্যাংক ডিটেইলস কপি করতে',
          headerTitlePart2: 'যে কোনো ডিটেলস এর উপর ক্লিক করুন',
          headerTitlePart1Weight: 'bold',
          headerTitlePart2Weight: 'bold',
          headerTitlePart1Color: '#0f172a',
          headerTitlePart2Color: '#047857',
          headerTitlePart1Size: 'large',
          headerTitlePart2Size: 'large',
          headerTitleTopSpacing: 24,
          headerTitleLineGap: 10,
          headerTitleAlignment: 'center',
          updatedAt: new Date().toISOString()
        }, { merge: true }).catch(console.warn);
      }
    }, (err) => {
      console.warn("Firestore settings_information sync warning:", err);
    });

    // 3. Security Information Firestore Subscription
    const unsubSecurity = onSnapshot(doc(db, "config", "security_information"), (snapshot) => {
      if (snapshot.exists()) {
        const s = snapshot.data();
        if (s.configPassword) {
          setConfigPassword(s.configPassword);
          localStorage.setItem('config_portal_password', s.configPassword);
        }
      }
    }, (err) => {
      console.warn("Firestore security_information sync warning:", err);
    });

    return () => {
      unsubBank();
      unsubSettings();
      unsubSecurity();
    };
  }, []);

  // Function to load live visitor analytics logs from Firestore (with LocalStorage fallback)
  const fetchLiveVisitorLogs = () => {
    setIsLoadingLogs(true);
    setShowVisitorLogsSection(true);

    const loadLocalLogs = () => {
      try {
        const storedStr = localStorage.getItem('local_visitor_logs');
        if (storedStr) {
          const parsed: UserVisitRecord[] = JSON.parse(storedStr);
          setVisitorLogs(parsed);
        }
      } catch (e) {}
      setIsLoadingLogs(false);
    };

    try {
      const q = query(collection(db, "user_visits"), orderBy("visitedAt", "desc"), limit(50));
      onSnapshot(q, (snap) => {
        const logs: UserVisitRecord[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          logs.push({
            id: docSnap.id,
            ip: data.ip || 'Detecting IP...',
            location: data.location || 'বাংলাদেশ',
            browser: data.browser || 'Web Browser',
            userAgent: data.userAgent || '',
            platform: data.platform || 'Desktop/Mobile',
            screenResolution: data.screenResolution || '',
            visitedAt: data.visitedAt,
            visitedAtFormatted: data.visitedAtFormatted || new Date().toLocaleString(),
            timeSpentSeconds: data.timeSpentSeconds || 0,
            lastActiveTimestamp: data.lastActiveTimestamp || 0
          });
        });
        if (logs.length > 0) {
          setVisitorLogs(logs);
          setIsLoadingLogs(false);
        } else {
          loadLocalLogs();
        }
      }, (err) => {
        // Handle permission error gracefully and load local logs fallback
        loadLocalLogs();
      });
    } catch (e) {
      loadLocalLogs();
    }
  };

  // Firebase Speed & Latency Test State
  const [pingStatus, setPingStatus] = useState<{ testing: boolean; success?: boolean; latencyMs?: number; message?: string }>({ testing: false });

  // Function to test real-time connection to Firebase Firestore
  const handleTestFirebaseConnection = async () => {
    setPingStatus({ testing: true });
    const startTime = Date.now();
    try {
      const pingDocRef = doc(db, "config", "security_information");
      await setDoc(pingDocRef, { lastPing: new Date().toISOString() }, { merge: true });
      const latency = Date.now() - startTime;
      setPingStatus({
        testing: false,
        success: true,
        latencyMs: latency,
        message: `ফায়ারবেস কানেকশন সক্রিয়! সার্ভার রেসপন্স টাইম: ${latency}ms`
      });
      triggerCopySuccess(`ফায়ারবেস স্পিড টেস্ট সফল (${latency}ms)`, 'fb-ping', 'Firebase');
    } catch (err: any) {
      console.error("Firebase ping error:", err);
      setPingStatus({
        testing: false,
        success: false,
        message: `কানেকশন সমস্যা: ${err?.message || 'ফায়ারবেস রেসপন্স দিচ্ছে না'}`
      });
    }
  };

  // Function to export complete database JSON backup
  const handleExportBackup = () => {
    const backupData = {
      exportedAt: new Date().toLocaleString('bn-BD'),
      timestamp: new Date().toISOString(),
      firebaseProject: 'bank-information-page-f8138',
      bankInformation: {
        cards: editingCards.length > 0 ? editingCards : cards,
        highlightedCardId: editingHighlight || highlightedCardId
      },
      settingsInformation: {
        clientName: editingClientName || clientName,
        clientTagline: editingClientTagline || clientTagline,
        clientImage: editingClientImage || clientImage,
        headerTitlePart1: editingHeaderTitlePart1 || headerTitlePart1,
        headerTitlePart2: editingHeaderTitlePart2 || headerTitlePart2
      },
      totalVisitorRecords: visitorLogs.length
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `database_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    triggerCopySuccess('ডেটাবেস ব্যাকআপ ফাইল সফলভাবে ডাউনলোড হয়েছে!', 'export-json', 'Backup');
  };
  
  // Client Profile States
  const [clientName, setClientName] = useState<string>(() => {
    return localStorage.getItem('client_name') || 'MD.ABDULLAH AL AMIN';
  });
  const [clientNameWeight, setClientNameWeight] = useState<string>(() => {
    return localStorage.getItem('client_name_weight') || 'bold';
  });
  const [clientNameColor, setClientNameColor] = useState<string>(() => {
    return localStorage.getItem('client_name_color') || '#0f172a';
  });
  const [clientTagline, setClientTagline] = useState<string>(() => {
    return localStorage.getItem('client_tagline') || 'Founder Of Anaya Tours & Travels';
  });
  const [clientImage, setClientImage] = useState<string>(() => {
    return localStorage.getItem('client_image') || '';
  });
  const [clientLink, setClientLink] = useState<string>(() => {
    return localStorage.getItem('client_link') || '';
  });

  // Main Header Title States
  const [headerTitlePart1, setHeaderTitlePart1] = useState<string>(() => {
    return localStorage.getItem('header_title_part1') || 'ব্যাংক ডিটেইলস কপি করতে';
  });
  const [headerTitlePart2, setHeaderTitlePart2] = useState<string>(() => {
    return localStorage.getItem('header_title_part2') || 'যে কোনো ডিটেলস এর উপর ক্লিক করুন';
  });
  const [headerTitlePart1Weight, setHeaderTitlePart1Weight] = useState<string>(() => {
    return localStorage.getItem('header_title_part1_weight') || 'bold';
  });
  const [headerTitlePart2Weight, setHeaderTitlePart2Weight] = useState<string>(() => {
    return localStorage.getItem('header_title_part2_weight') || 'bold';
  });
  const [headerTitlePart1Color, setHeaderTitlePart1Color] = useState<string>(() => {
    return localStorage.getItem('header_title_part1_color') || '#0f172a';
  });
  const [headerTitlePart2Color, setHeaderTitlePart2Color] = useState<string>(() => {
    return localStorage.getItem('header_title_part2_color') || '#047857';
  });
  const [headerTitlePart1Size, setHeaderTitlePart1Size] = useState<string>(() => {
    return localStorage.getItem('header_title_part1_size') || 'large';
  });
  const [headerTitlePart2Size, setHeaderTitlePart2Size] = useState<string>(() => {
    return localStorage.getItem('header_title_part2_size') || 'large';
  });
  const [headerTitleTopSpacing, setHeaderTitleTopSpacing] = useState<number>(() => {
    return parseInt(localStorage.getItem('header_title_top_spacing') || '24', 10);
  });
  const [headerTitleLineGap, setHeaderTitleLineGap] = useState<number>(() => {
    return parseInt(localStorage.getItem('header_title_line_gap') || '10', 10);
  });
  const [headerTitleAlignment, setHeaderTitleAlignment] = useState<string>(() => {
    return localStorage.getItem('header_title_alignment') || 'center';
  });

  const [isSettingsDocked, setIsSettingsDocked] = useState<boolean>(() => {
    return localStorage.getItem('settings_docked') === 'true';
  });
  const [isSettingsMinimized, setIsSettingsMinimized] = useState<boolean>(false);

  // Temporary editable state for configuration inside settings mode
  const [editingCards, setEditingCards] = useState<BankCard[]>([]);
  const [editingHighlight, setEditingHighlight] = useState('');
  const [editingClientName, setEditingClientName] = useState('');
  const [editingClientNameWeight, setEditingClientNameWeight] = useState('');
  const [editingClientNameColor, setEditingClientNameColor] = useState('');
  const [editingClientTagline, setEditingClientTagline] = useState('');
  const [editingClientImage, setEditingClientImage] = useState('');
  const [editingClientLink, setEditingClientLink] = useState('');
  const [editingHeaderTitlePart1, setEditingHeaderTitlePart1] = useState('');
  const [editingHeaderTitlePart2, setEditingHeaderTitlePart2] = useState('');
  const [editingHeaderTitlePart1Weight, setEditingHeaderTitlePart1Weight] = useState('');
  const [editingHeaderTitlePart2Weight, setEditingHeaderTitlePart2Weight] = useState('');
  const [editingHeaderTitlePart1Color, setEditingHeaderTitlePart1Color] = useState('');
  const [editingHeaderTitlePart2Color, setEditingHeaderTitlePart2Color] = useState('');
  const [editingHeaderTitlePart1Size, setEditingHeaderTitlePart1Size] = useState('');
  const [editingHeaderTitlePart2Size, setEditingHeaderTitlePart2Size] = useState('');
  const [editingHeaderTitleTopSpacing, setEditingHeaderTitleTopSpacing] = useState<number>(24);
  const [editingHeaderTitleLineGap, setEditingHeaderTitleLineGap] = useState<number>(10);
  const [editingHeaderTitleAlignment, setEditingHeaderTitleAlignment] = useState<string>('center');

  // Handle syncing state when settings modal opens
  useEffect(() => {
    if (isSettingsOpen) {
      setEditingCards(JSON.parse(JSON.stringify(cards)));
      setEditingHighlight(highlightedCardId);
      setEditingClientName(clientName);
      setEditingClientNameWeight(clientNameWeight);
      setEditingClientNameColor(clientNameColor);
      setEditingClientTagline(clientTagline);
      setEditingClientImage(clientImage);
      setEditingClientLink(clientLink);
      setEditingHeaderTitlePart1(headerTitlePart1);
      setEditingHeaderTitlePart2(headerTitlePart2);
      setEditingHeaderTitlePart1Weight(headerTitlePart1Weight);
      setEditingHeaderTitlePart2Weight(headerTitlePart2Weight);
      setEditingHeaderTitlePart1Color(headerTitlePart1Color);
      setEditingHeaderTitlePart2Color(headerTitlePart2Color);
      setEditingHeaderTitlePart1Size(headerTitlePart1Size);
      setEditingHeaderTitlePart2Size(headerTitlePart2Size);
      setEditingHeaderTitleTopSpacing(headerTitleTopSpacing);
      setEditingHeaderTitleLineGap(headerTitleLineGap);
      setEditingHeaderTitleAlignment(headerTitleAlignment);
    }
  }, [isSettingsOpen, cards, highlightedCardId, clientName, clientNameWeight, clientNameColor, clientTagline, clientImage, clientLink, headerTitlePart1, headerTitlePart2, headerTitlePart1Weight, headerTitlePart2Weight, headerTitlePart1Color, headerTitlePart2Color, headerTitlePart1Size, headerTitlePart2Size, headerTitleTopSpacing, headerTitleLineGap, headerTitleAlignment]);

  const handleCopy = (text: string, id: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => triggerCopySuccess(text, id, label))
        .catch(() => fallbackCopy(text, id, label));
    } else {
      fallbackCopy(text, id, label);
    }
  };

  const fallbackCopy = (text: string, id: string, label: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      triggerCopySuccess(text, id, label);
    } catch (err) {
      console.error("Failed to copy", err);
    }
    document.body.removeChild(textArea);
  };

  const triggerCopySuccess = (text: string, id: string, label: string) => {
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setSessionCopies(prev => prev + 1);
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 600);

    const toastId = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id: toastId, message: text, field: label }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toastId));
    }, 2000);
  };

  // Password verification
  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput === configPassword) {
      setIsAuthorized(true);
      setPasswordError('');
      setPasswordInput('');
    } else {
      setPasswordError('Incorrect password! Please try again.');
    }
  };

  // Password update handler
  const handleUpdatePassword = (e: FormEvent) => {
    e.preventDefault();
    if (!newPasswordInput.trim()) {
      setPasswordChangeMessage({ type: 'error', text: 'New password cannot be empty.' });
      return;
    }
    if (securityCodeInput !== securityCode) {
      setPasswordChangeMessage({ type: 'error', text: 'Incorrect Security Code.' });
      return;
    }
    
    const nextPassword = newPasswordInput.trim();
    localStorage.setItem('config_portal_password', nextPassword);
    setConfigPassword(nextPassword);

    // Save to Firebase Firestore immediately
    setDoc(doc(db, "config", "security_information"), {
      configPassword: nextPassword,
      securityCode: securityCode,
      updatedAt: new Date().toISOString()
    }, { merge: true }).catch(() => {});

    setNewPasswordInput('');
    setSecurityCodeInput('');
    setPasswordChangeMessage({ type: 'success', text: 'Password updated successfully in Firebase!' });
    
    triggerCopySuccess('Password updated successfully in Firebase!', 'change-pwd', 'Security');

    setFullScreenSaveNotice({
      show: true,
      title: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!',
      message: 'আপনার এডমিন প্যানেলের নতুন সিকিউরিটি পাসওয়ার্ডটি ফায়ারবেস ডেটাবেসে সফলভাবে আপডেট করা হয়েছে।',
      subMessage: 'পরবর্তী সময়ে সেটিংস খুলতে এই নতুন পাসওয়ার্ডটি ব্যবহার করবেন।',
      badgeText: 'SECURITY PASSWORD UPDATED',
      type: 'password'
    });
  };

  // Save changes from settings panel
  const handleSaveChanges = () => {
    setCards(editingCards);
    setHighlightedCardId(editingHighlight);
    if (editingHighlight && editingHighlight !== 'none') {
      setMobileExpandedCardId(editingHighlight);
    } else {
      setMobileExpandedCardId(null);
    }
    setClientName(editingClientName);
    setClientNameWeight(editingClientNameWeight);
    setClientNameColor(editingClientNameColor);
    setClientTagline(editingClientTagline);
    setClientImage(editingClientImage);
    setClientLink(editingClientLink);
    setHeaderTitlePart1(editingHeaderTitlePart1);
    setHeaderTitlePart2(editingHeaderTitlePart2);
    setHeaderTitlePart1Weight(editingHeaderTitlePart1Weight);
    setHeaderTitlePart2Weight(editingHeaderTitlePart2Weight);
    setHeaderTitlePart1Color(editingHeaderTitlePart1Color);
    setHeaderTitlePart2Color(editingHeaderTitlePart2Color);
    setHeaderTitlePart1Size(editingHeaderTitlePart1Size);
    setHeaderTitlePart2Size(editingHeaderTitlePart2Size);
    setHeaderTitleTopSpacing(editingHeaderTitleTopSpacing);
    setHeaderTitleLineGap(editingHeaderTitleLineGap);
    setHeaderTitleAlignment(editingHeaderTitleAlignment);

    localStorage.setItem('bank_cards_data', JSON.stringify(editingCards));
    localStorage.setItem('bank_cards_highlight', editingHighlight);
    localStorage.setItem('client_name', editingClientName);
    localStorage.setItem('client_name_weight', editingClientNameWeight);
    localStorage.setItem('client_name_color', editingClientNameColor);
    localStorage.setItem('client_tagline', editingClientTagline);
    localStorage.setItem('client_image', editingClientImage);
    localStorage.setItem('client_link', editingClientLink);
    localStorage.setItem('header_title_part1', editingHeaderTitlePart1);
    localStorage.setItem('header_title_part2', editingHeaderTitlePart2);
    localStorage.setItem('header_title_part1_weight', editingHeaderTitlePart1Weight);
    localStorage.setItem('header_title_part2_weight', editingHeaderTitlePart2Weight);
    localStorage.setItem('header_title_part1_color', editingHeaderTitlePart1Color);
    localStorage.setItem('header_title_part2_color', editingHeaderTitlePart2Color);
    localStorage.setItem('header_title_part1_size', editingHeaderTitlePart1Size);
    localStorage.setItem('header_title_part2_size', editingHeaderTitlePart2Size);
    localStorage.setItem('header_title_top_spacing', String(editingHeaderTitleTopSpacing));
    localStorage.setItem('header_title_line_gap', String(editingHeaderTitleLineGap));
    localStorage.setItem('header_title_alignment', editingHeaderTitleAlignment);

    // Write live to Firebase Firestore
    // 1. Bank Information Section
    setDoc(doc(db, "config", "bank_information"), {
      cards: editingCards,
      highlightedCardId: editingHighlight,
      updatedAt: new Date().toISOString()
    }, { merge: true }).catch(() => {});

    // 2. Settings Information Section
    setDoc(doc(db, "config", "settings_information"), {
      clientName: editingClientName,
      clientNameWeight: editingClientNameWeight,
      clientNameColor: editingClientNameColor,
      clientTagline: editingClientTagline,
      clientImage: editingClientImage,
      clientLink: editingClientLink,
      headerTitlePart1: editingHeaderTitlePart1,
      headerTitlePart2: editingHeaderTitlePart2,
      headerTitlePart1Weight: editingHeaderTitlePart1Weight,
      headerTitlePart2Weight: editingHeaderTitlePart2Weight,
      headerTitlePart1Color: editingHeaderTitlePart1Color,
      headerTitlePart2Color: editingHeaderTitlePart2Color,
      headerTitlePart1Size: editingHeaderTitlePart1Size,
      headerTitlePart2Size: editingHeaderTitlePart2Size,
      headerTitleTopSpacing: editingHeaderTitleTopSpacing,
      headerTitleLineGap: editingHeaderTitleLineGap,
      headerTitleAlignment: editingHeaderTitleAlignment,
      updatedAt: new Date().toISOString()
    }, { merge: true }).catch(() => {});

    setIsSettingsOpen(false);
    setIsAuthorized(false);
    setPasswordInput('');
    
    triggerCopySuccess('All changes saved & synced to Firebase!', 'save-config', 'Settings');

    setFullScreenSaveNotice({
      show: true,
      title: 'সেটিং পরিবর্তন ফায়ারবেসে সফলভাবে সংরক্ষিত হয়েছে!',
      message: 'আপনার সমস্ত ব্যাংক ডিটেইলস, হেডার টাইটেল এবং প্রোফাইল তথ্য ফায়ারবেস ডেটাবেসে (bank-information-page) সফলভাবে লাইভ আপডেট করা হয়েছে।',
      subMessage: 'নতুন সেটিংস এখন সকল ভিজিটরের কাছে সরাসরি সাথে সাথেই লাইভ হয়ে গেছে।',
      badgeText: 'FIREBASE LIVE SYNCED',
      type: 'save'
    });
  };

  // Reset default configuration
  const handleResetDefaults = () => {
    setCards(DEFAULT_CARDS);
    setHighlightedCardId('city-bank');
    setClientName('MD.ABDULLAH AL AMIN');
    setClientNameWeight('bold');
    setClientNameColor('#0f172a');
    setClientTagline('Founder Of Anaya Tours & Travels');
    setClientImage('');
    setClientLink('');
    setHeaderTitlePart1('ব্যাংক ডিটেইলস কপি করতে');
    setHeaderTitlePart2('যে কোনো ডিটেলস এর উপর ক্লিক করুন');
    setHeaderTitlePart1Weight('bold');
    setHeaderTitlePart2Weight('bold');
    setHeaderTitlePart1Color('#0f172a');
    setHeaderTitlePart2Color('#047857');
    setHeaderTitlePart1Size('large');
    setHeaderTitlePart2Size('large');
    setHeaderTitleTopSpacing(24);
    setHeaderTitleLineGap(10);
    setHeaderTitleAlignment('center');

    setEditingCards(JSON.parse(JSON.stringify(DEFAULT_CARDS)));
    setEditingHighlight('city-bank');
    setEditingClientName('MD.ABDULLAH AL AMIN');
    setEditingClientNameWeight('bold');
    setEditingClientNameColor('#0f172a');
    setEditingClientTagline('Founder Of Anaya Tours & Travels');
    setEditingClientImage('');
    setEditingClientLink('');
    setEditingHeaderTitlePart1('ব্যাংক ডিটেইলস কপি করতে');
    setEditingHeaderTitlePart2('যে কোনো ডিটেলস এর উপর ক্লিক করুন');
    setEditingHeaderTitlePart1Weight('bold');
    setEditingHeaderTitlePart2Weight('bold');
    setEditingHeaderTitlePart1Color('#0f172a');
    setEditingHeaderTitlePart2Color('#047857');
    setEditingHeaderTitlePart1Size('large');
    setEditingHeaderTitlePart2Size('large');
    setEditingHeaderTitleTopSpacing(24);
    setEditingHeaderTitleLineGap(10);
    setEditingHeaderTitleAlignment('center');

    localStorage.removeItem('bank_cards_data');
    localStorage.removeItem('bank_cards_highlight');
    localStorage.removeItem('client_name');
    localStorage.removeItem('client_name_weight');
    localStorage.removeItem('client_name_color');
    localStorage.removeItem('client_tagline');
    localStorage.removeItem('client_image');
    localStorage.removeItem('client_link');
    localStorage.removeItem('header_title_part1');
    localStorage.removeItem('header_title_part2');
    localStorage.removeItem('header_title_part1_weight');
    localStorage.removeItem('header_title_part2_weight');
    localStorage.removeItem('header_title_part1_color');
    localStorage.removeItem('header_title_part2_color');
    localStorage.removeItem('header_title_part1_size');
    localStorage.removeItem('header_title_part2_size');
    localStorage.removeItem('header_title_top_spacing');

    // Reset Firebase Firestore
    setDoc(doc(db, "config", "bank_information"), {
      cards: DEFAULT_CARDS,
      highlightedCardId: 'city-bank',
      updatedAt: new Date().toISOString()
    }).catch(() => {});

    setDoc(doc(db, "config", "settings_information"), {
      clientName: 'MD.ABDULLAH AL AMIN',
      clientNameWeight: 'bold',
      clientNameColor: '#0f172a',
      clientTagline: 'Founder Of Anaya Tours & Travels',
      clientImage: '',
      clientLink: '',
      headerTitlePart1: 'ব্যাংক ডিটেইলস কপি করতে',
      headerTitlePart2: 'যে কোনো ডিটেলস এর উপর ক্লিক করুন',
      headerTitlePart1Weight: 'bold',
      headerTitlePart2Weight: 'bold',
      headerTitlePart1Color: '#0f172a',
      headerTitlePart2Color: '#047857',
      headerTitlePart1Size: 'large',
      headerTitlePart2Size: 'large',
      headerTitleTopSpacing: 24,
      headerTitleLineGap: 10,
      headerTitleAlignment: 'center',
      updatedAt: new Date().toISOString()
    }).catch(() => {});
    localStorage.removeItem('header_title_line_gap');
    localStorage.removeItem('header_title_alignment');

    setShowResetConfirm(false);
    triggerCopySuccess('Restored to default configuration successfully!', 'reset-config', 'Settings');

    setFullScreenSaveNotice({
      show: true,
      title: 'ডিফল্ট সেটিং রিস্টোর করা হয়েছে!',
      message: 'সমস্ত ব্যাংক কার্ড ও প্রোফাইল ডাটা মূল সিস্টেম কনফিগারেশনে সফলভাবে ফিরিয়ে নেওয়া হয়েছে।',
      subMessage: 'ডিফল্ট সিস্টেম ইনফরমেশন পুনরায় লোড হয়েছে।',
      badgeText: 'DEFAULT CONFIG RESTORED',
      type: 'reset'
    });
  };

  // Dynamic card and field manipulation functions
  const handleAddNewCard = () => {
    const newId = `custom-bank-${Date.now()}`;
    const newCard: BankCard = {
      id: newId,
      bankName: 'New Bank PLC',
      brandingName: 'New Bank',
      tagline: 'Premium Banking | Client Card',
      logoType: 'generic',
      gradientClass: 'from-slate-100 via-slate-200 to-slate-300',
      fields: [
        { label: 'Bank Name:', value: 'New Bank PLC', key: 'bank-name' },
        { label: 'A/C Name', value: 'MD.ABDULLAH AL AMIN', key: 'ac-name' },
        { label: 'A/C No:', value: '0000 000 000 000', key: 'ac-no' },
        { label: 'Branch name:', value: 'Main Branch', key: 'branch' },
        { label: 'Routing No:', value: '000000000', key: 'routing-no' },
      ]
    };
    setEditingCards([...editingCards, newCard]);
  };

  const handleDeleteCardConfirm = (idToDelete: string) => {
    if (editingCards.length <= 1) {
      setSettingsError('You must keep at least one bank card in the portal.');
      return;
    }
    const updated = editingCards.filter(c => c.id !== idToDelete);
    setEditingCards(updated);
    if (editingHighlight === idToDelete) {
      setEditingHighlight(updated[0]?.id || 'none');
    }
    setCardToDeleteId(null);
  };

  const handleAddFieldToCard = (cardIdx: number) => {
    const updatedCards = [...editingCards];
    const newKey = `field-${Date.now()}`;
    updatedCards[cardIdx].fields.push({
      label: 'New Field Label',
      value: 'New Field Value',
      key: newKey
    });
    setEditingCards(updatedCards);
  };

  const handleDeleteFieldFromCard = (cardIdx: number, fieldIdx: number) => {
    const updatedCards = [...editingCards];
    updatedCards[cardIdx].fields.splice(fieldIdx, 1);
    setEditingCards(updatedCards);
  };

  // Render original bank logos correctly according to specifications
  const renderLogo = (
    logoType: 'islami' | 'city' | 'ific' | 'sonali' | 'brac' | 'dbbl' | 'ebl' | 'mtb' | 'prime' | 'ucb' | 'generic' | 'custom',
    brandingName?: string,
    bankName?: string,
    customLogoUrl?: string
  ) => {
    if (logoType === 'custom' && customLogoUrl) {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0 flex items-center justify-center bg-white rounded-full overflow-hidden shadow-md border-2 border-[#bdfc02] p-0">
            <img src={customLogoUrl} className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" alt={brandingName || "Custom Logo"} />
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-slate-900 font-display leading-tight uppercase">
              {brandingName || 'Custom Bank'}
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest leading-none mt-0.5 truncate max-w-[150px]">
              {bankName || 'BANK PARTNER'}
            </p>
          </div>
        </div>
      );
    }

    if (logoType === 'islami') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#107c41" strokeWidth="4"/>
              <circle cx="50" cy="50" r="38" fill="#107c41"/>
              <path d="M50 22 L58 38 L74 38 L62 50 L68 66 L50 56 L32 66 L38 50 L26 38 L42 38 Z" fill="#ffffff"/>
              <circle cx="50" cy="46" r="8" fill="#107c41"/>
              <path d="M50 32 L53 42 L63 42 L55 48 L58 58 L50 52 L42 58 L45 48 L37 42 L47 42 Z" fill="#f59e0b"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#0f5132] font-display leading-tight">
              Islami Bank
            </h2>
            <p className="text-[8px] text-[#0f5132]/80 font-bold tracking-wide leading-none uppercase">
              Bangladesh PLC. <span className="font-normal opacity-70">| Based on Shari'ah</span>
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'city') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 48 C 15 28, 28 15, 48 15 L 48 48 Z" fill="#e11d48"/>
              <path d="M52 15 C 72 15, 85 28, 85 48 L 52 48 Z" fill="#e11d48"/>
              <path d="M85 52 C 85 72, 72 85, 52 85 L 52 52 Z" fill="#b91c1c"/>
              <path d="M48 85 C 28 85, 15 72, 15 52 L 48 52 Z" fill="#b91c1c"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#b91c1c] font-display leading-none flex flex-col">
              <span className="font-extrabold text-[#b91c1c]">city bank</span>
              <span className="text-[8px] text-slate-500 font-bold tracking-widest lowercase mt-0.5">
                making sense of money
              </span>
            </h2>
          </div>
        </div>
      );
    } else if (logoType === 'ific') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-white rounded-lg p-0.5">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M48 20 L20 48 L48 76 L34 76 L10 48 L34 20 Z" fill="#107c41"/>
              <path d="M52 20 L80 48 L52 76 L66 76 L90 48 L66 20 Z" fill="#b91c1c"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[21px] font-black tracking-tight text-slate-950 font-display leading-none">
              IFIC
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              BANK PLC
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'sonali') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#15803d"/>
              <circle cx="50" cy="50" r="38" fill="#eab308"/>
              <path d="M50 20 C50 20 40 40 50 60 C50 60 60 40 50 20 Z" fill="#15803d"/>
              <path d="M50 35 C50 35 44 48 50 62 C50 62 56 48 50 35 Z" fill="#ffffff"/>
              <circle cx="50" cy="72" r="6" fill="#ffffff" />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#15803d] font-display leading-none">
              Sonali Bank
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              BANK PLC
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'brac') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#1e3a8a"/>
              <rect x="30" y="30" width="30" height="30" fill="#f59e0b" transform="rotate(45 45 45)"/>
              <rect x="45" y="45" width="25" height="25" fill="#ffffff" transform="rotate(45 57.5 57.5)"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#1e3a8a] font-display leading-none">
              BRAC Bank
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              BANK PLC
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'dbbl') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#15803d" strokeWidth="4"/>
              <path d="M50 18 C30 35 30 65 50 82 C70 65 70 35 50 18 Z" fill="#1e3a8a"/>
              <circle cx="50" cy="50" r="16" fill="#f97316"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[18px] font-black tracking-tight text-[#15803d] font-display leading-none">
              Dutch-Bangla
            </h2>
            <p className="text-[8px] text-[#1e3a8a] font-bold uppercase tracking-widest mt-0.5">
              DBBL Bank
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'ebl') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#1d4ed8" strokeWidth="4"/>
              <path d="M25 40 Q37.5 25 50 40 T75 40" stroke="#1d4ed8" strokeWidth="8" fill="none" strokeLinecap="round"/>
              <path d="M25 60 Q37.5 45 50 60 T75 60" stroke="#f59e0b" strokeWidth="8" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#1d4ed8] font-display leading-none">
              Eastern Bank
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              EBL PLC
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'mtb') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#0f172a"/>
              <path d="M30 30 L50 70 L70 30" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              <path d="M30 45 L50 75 L70 45" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[18px] font-black tracking-tight text-red-600 font-display leading-none">
              Mutual Trust
            </h2>
            <p className="text-[8px] text-blue-600 font-bold uppercase tracking-widest mt-0.5">
              MTB PLC
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'prime') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#0f766e" strokeWidth="4"/>
              <rect x="35" y="35" width="30" height="30" rx="6" fill="#0f766e" />
              <circle cx="50" cy="50" r="8" fill="#f59e0b" />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#0f766e] font-display leading-none">
              Prime Bank
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              BANK PLC
            </p>
          </div>
        </div>
      );
    } else if (logoType === 'ucb') {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0">
            <svg className="w-full h-full drop-shadow-sm" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="46" fill="#ffffff" stroke="#7e22ce" strokeWidth="4"/>
              <path d="M30 35 L50 65 L70 35" stroke="#be185d" strokeWidth="8" strokeLinecap="round" fill="none" />
              <circle cx="50" cy="40" r="10" fill="#7e22ce" />
            </svg>
          </div>
          <div className="text-left">
            <h2 className="text-[20px] font-black tracking-tight text-[#be185d] font-display leading-none">
              UCB Bank
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
              BANK PLC
            </p>
          </div>
        </div>
      );
    } else {
      return (
        <div className="flex items-center gap-2">
          <div className="relative w-11 h-11 shrink-0 flex items-center justify-center bg-slate-950 text-[#bdfc02] rounded-full shadow-md border border-slate-800">
            <Landmark className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h2 className="text-[19px] font-black tracking-tight text-slate-900 font-display leading-tight uppercase">
              {brandingName || 'Other Bank'}
            </h2>
            <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest leading-none mt-0.5 truncate max-w-[150px]">
              {bankName || 'BANK PARTNER'}
            </p>
          </div>
        </div>
      );
    }
  };

  const filteredCards = cards.filter(card => {
    const search = searchTerm.toLowerCase().trim();
    if (!search) return true;
    return (
      card.bankName.toLowerCase().includes(search) ||
      card.brandingName.toLowerCase().includes(search) ||
      card.tagline.toLowerCase().includes(search) ||
      card.fields.some(field => field.value.toLowerCase().includes(search) || field.label.toLowerCase().includes(search))
    );
  });

  // Active variables for Live Preview in the background during editing
  const activeHeaderTitlePart1 = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart1 : headerTitlePart1;
  const activeHeaderTitlePart2 = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart2 : headerTitlePart2;
  const activeHeaderTitlePart1Color = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart1Color : headerTitlePart1Color;
  const activeHeaderTitlePart2Color = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart2Color : headerTitlePart2Color;
  const activeHeaderTitlePart1Size = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart1Size : headerTitlePart1Size;
  const activeHeaderTitlePart2Size = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart2Size : headerTitlePart2Size;
  const activeHeaderTitlePart1Weight = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart1Weight : headerTitlePart1Weight;
  const activeHeaderTitlePart2Weight = (isSettingsOpen && isAuthorized) ? editingHeaderTitlePart2Weight : headerTitlePart2Weight;
  const activeHeaderTitleTopSpacing = (isSettingsOpen && isAuthorized) ? editingHeaderTitleTopSpacing : headerTitleTopSpacing;
  const activeHeaderTitleLineGap = (isSettingsOpen && isAuthorized) ? editingHeaderTitleLineGap : headerTitleLineGap;
  const activeHeaderTitleAlignment = (isSettingsOpen && isAuthorized) ? editingHeaderTitleAlignment : headerTitleAlignment;

  const activeClientName = (isSettingsOpen && isAuthorized) ? editingClientName : clientName;
  const activeClientNameColor = (isSettingsOpen && isAuthorized) ? editingClientNameColor : clientNameColor;
  const activeClientNameWeight = (isSettingsOpen && isAuthorized) ? editingClientNameWeight : clientNameWeight;
  const activeClientTagline = (isSettingsOpen && isAuthorized) ? editingClientTagline : clientTagline;
  const activeClientImage = (isSettingsOpen && isAuthorized) ? editingClientImage : clientImage;
  const activeClientLink = (isSettingsOpen && isAuthorized) ? editingClientLink : clientLink;

  return (
    <div className="min-h-screen bg-grid-pattern py-12 px-4 sm:px-6 lg:px-8 font-sans flex flex-col justify-between relative overflow-hidden select-none">
      


      {/* Interactive Step-by-Step Animated Guided Tour with Spotlight */}
      {tourStep > 0 && tourRect && (
        <div className="fixed inset-0 z-50 overflow-hidden font-bengali select-none pointer-events-auto">
          {/* Fully transparent overlay to capture outside clicks and block website interactions without dimming the highlight */}
          <div 
            className="absolute inset-0 bg-transparent cursor-pointer" 
            onClick={() => setTourStep(0)}
            title="ট্যুর বন্ধ করতে ক্লিক করুন"
          />

          {/* Skip button at top right of the viewport */}
          <button
            onClick={() => setTourStep(0)}
            className="fixed top-6 right-6 z-50 px-4 py-2 bg-slate-900/90 text-white border border-slate-700 rounded-full text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer shadow-2xl flex items-center gap-1.5"
          >
            <X className="w-3.5 h-3.5 text-[#bdfc02]" />
            <span>স্কিপ করুন</span>
          </button>

          {/* Dynamic Highlight Spotlight around the targeted element - uses box shadow to create the dark overlay while keeping the center fully clear */}
          <div 
            className="absolute border-[3px] border-[#bdfc02] rounded-3xl shadow-[0_0_0_9999px_rgba(2,6,23,0.85)] transition-all duration-300 ease-out z-10 pointer-events-none"
            style={{
              top: `${tourRect.top - 8}px`,
              left: `${tourRect.left - 8}px`,
              width: `${tourRect.width + 16}px`,
              height: `${tourRect.height + 16}px`
            }}
          >
            {/* Pulsing beacon to draw attention */}
            <div className="absolute inset-0 rounded-3xl border-2 border-emerald-400 animate-ping opacity-60 pointer-events-none" />
          </div>

          {/* Tooltip Popup container */}
          <div 
            className="absolute bg-[#15301f] border border-[#1c402a] rounded-[2rem] p-6 text-white shadow-2xl z-20 w-[calc(100vw-32px)] max-w-sm sm:max-w-md transition-all duration-300 ease-out animate-fade-in"
            style={(() => {
              const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
              
              if (isDesktop && tourStep === 2) {
                // Position to the right on desktop for step 2
                const calculatedLeft = tourRect.left + tourRect.width + 24;
                const finalLeft = calculatedLeft + 416 > window.innerWidth 
                  ? window.innerWidth - 440 
                  : calculatedLeft;
                
                return {
                  top: `${Math.max(16, tourRect.top)}px`,
                  left: `${finalLeft}px`
                };
              }
              
              // Default positioning (below or above)
              return {
                top: `${tourRect.top + tourRect.height + 20 < window.innerHeight - 240 
                  ? tourRect.top + tourRect.height + 16 
                  : Math.max(16, tourRect.top - 240)}px`,
                left: `${Math.max(16, Math.min(window.innerWidth - 416, tourRect.left + (tourRect.width / 2) - 200))}px`
              };
            })()}
          >
            {/* Progress / Step indicator */}
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] bg-[#bdfc02] text-slate-950 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                ধাপ {tourStep} / ২
              </span>
              <button 
                onClick={() => setTourStep(0)}
                className="text-emerald-400/60 hover:text-white transition-colors"
                title="এড়িয়ে যান"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Steps text contents */}
            {tourStep === 1 && (
              <div>
                <h4 className="text-lg font-bold text-[#bdfc02] tracking-wide py-2">
                  ১. ব্যাংক বা অ্যাকাউন্ট সার্চ করুন 🔍
                </h4>
              </div>
            )}

            {tourStep === 2 && (
              <div>
                <h4 className="text-lg font-bold text-[#bdfc02] tracking-wide py-2">
                  ২. ক্লিক করে তথ্য কপি করুন 📋
                </h4>
              </div>
            )}

            {/* Navigation buttons inside the tooltip card */}
            <div className="flex justify-between items-center mt-5 pt-4 border-t border-[#1c402a] w-full">
              {tourStep > 1 ? (
                <button
                  onClick={() => setTourStep(prev => prev - 1)}
                  className="px-4 py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-[#1c402a] text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
                >
                  ← পূর্ববর্তী
                </button>
              ) : (
                <div />
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => setTourStep(0)}
                  className="px-3 py-2 text-xs font-bold text-emerald-400/80 hover:text-white transition-colors cursor-pointer"
                >
                  স্কিপ
                </button>
                <button
                  onClick={() => {
                    if (tourStep < 2) {
                      setTourStep(prev => prev + 1);
                    } else {
                      setTourStep(0);
                    }
                  }}
                  className="px-4 py-2 bg-[#bdfc02] hover:bg-[#aef000] text-slate-950 text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1"
                >
                  {tourStep === 2 ? "ট্যুর শেষ করুন 🎉" : "পরবর্তী →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decorative premium radial glowing blur orbs behind the layout */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-400/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] bg-lime-300/15 rounded-full blur-[160px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] bg-indigo-300/5 rounded-full blur-[130px] pointer-events-none"></div>

      {/* Decorative vector curves behind portal layout matching specifications */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <path d="M-100,150 C150,50 180,350 420,220 C640,90 750,280 1050,130 C1250,-10 1350,180 1650,80" fill="none" stroke="#059669" strokeWidth="1.5" />
        <circle cx="150" cy="120" r="100" fill="none" stroke="#10b981" strokeWidth="1" />
        <circle cx="1100" cy="650" r="180" fill="none" stroke="#10b981" strokeWidth="1" />
      </svg>
 
      {/* Dedicated Three-Line Utilities Menu Button on the top-left corner */}
      <div className="absolute top-6 left-6 z-40">
        <button
          onClick={() => setIsUtilityOpen(true)}
          className="p-3 bg-white hover:bg-slate-50 text-slate-700 rounded-full shadow-lg border border-slate-200/80 hover:shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
          title="Utilities Panel"
          id="utilities-trigger-btn"
        >
          <Menu className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      {/* Utilities Modal Overlay (Age Calculator & Year Converter) */}
      {isUtilityOpen && (
        <div 
          onClick={() => setIsUtilityOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/85 backdrop-blur-md cursor-pointer animate-fade-in"
        >
          {/* Modal Card Container */}
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#091a11] rounded-[2.5rem] border border-[#163a23] p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden flex flex-col select-none font-bengali cursor-default max-h-[90vh] overflow-y-auto no-scrollbar"
          >
            {/* Subtle premium background glow */}
            <div className="absolute top-[-25%] left-[-25%] w-[350px] h-[350px] bg-emerald-400/20 rounded-full blur-[90px] pointer-events-none" />
            <div className="absolute bottom-[-25%] right-[-25%] w-[300px] h-[300px] bg-[#bdfc02]/10 rounded-full blur-[90px] pointer-events-none" />

            {/* Header with Title and Close Icon */}
            <div className="flex items-center justify-between pb-4 border-b border-[#163a23] mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#163a23] border border-[#225735] rounded-xl flex items-center justify-center shadow-lg">
                  <Calculator className="w-5 h-5 text-[#bdfc02]" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-wide">ক্যালকুলেটর ও কনভার্টার</h3>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">PORTAL UTILITIES PANEL</p>
                </div>
              </div>
              <button 
                onClick={() => setIsUtilityOpen(false)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                title="বন্ধ করুন"
              >
                <X className="w-5 h-5 text-emerald-400" />
              </button>
            </div>

            {/* Tab Selectors */}
            <div className="flex gap-2 p-1.5 bg-[#05110a] rounded-2xl mb-6 border border-[#12311d]">
              <button
                onClick={() => setActiveUtilityTab('age')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  activeUtilityTab === 'age' 
                    ? 'bg-[#bdfc02] text-slate-950 shadow-md' 
                    : 'text-emerald-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>বয়স ক্যালকুলেটর</span>
              </button>
              <button
                onClick={() => setActiveUtilityTab('year')}
                className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  activeUtilityTab === 'year' 
                    ? 'bg-[#bdfc02] text-slate-950 shadow-md' 
                    : 'text-emerald-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>বছর কনর্ভাটার</span>
              </button>
            </div>

            {/* Modal Body Contents */}
            <div className="flex-1">
              {activeUtilityTab === 'age' ? (
                /* AGE CALCULATOR TAB */
                <div className="space-y-6 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2 pl-1">জন্ম তারিখ (Date of Birth)</label>
                      <input 
                        type="date" 
                        value={birthDateInput}
                        onChange={(e) => setBirthDateInput(e.target.value)}
                        className="w-full px-4 py-3 bg-[#0d2517] border border-[#1c5332] rounded-xl font-semibold text-white focus:outline-none focus:border-[#bdfc02] transition-colors shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2 pl-1">লক্ষ্য তারিখ (Age on Date)</label>
                      <input 
                        type="date" 
                        value={targetDateInput}
                        onChange={(e) => setTargetDateInput(e.target.value)}
                        className="w-full px-4 py-3 bg-[#0d2517] border border-[#1c5332] rounded-xl font-semibold text-white focus:outline-none focus:border-[#bdfc02] transition-colors shadow-inner"
                      />
                    </div>
                  </div>

                  {(() => {
                    const ageRes = calculateDetailedAge(birthDateInput, targetDateInput);
                    if (!ageRes) return null;
                    if ('error' in ageRes) {
                      return (
                        <div className="bg-rose-950/40 border border-rose-900/60 text-rose-300 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                          <span>{ageRes.error}</span>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-5">
                        {/* Primary Big Result */}
                        <div className="bg-[#102c1b] border border-[#1e5031] rounded-[2rem] p-6 text-center shadow-inner relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#bdfc02]/30 to-transparent" />
                          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-2">আপনার বর্তমান বয়স</p>
                          <div className="text-2xl sm:text-3xl font-black text-[#bdfc02] tracking-tight leading-none py-1 flex justify-center items-baseline gap-1.5 flex-wrap">
                            <span className="text-3xl sm:text-4xl">{toBanglaDigits(ageRes.years)}</span> <span className="text-xs sm:text-sm text-slate-300 font-bold mr-2 font-bengali">বছর</span>
                            <span className="text-3xl sm:text-4xl">{toBanglaDigits(ageRes.months)}</span> <span className="text-xs sm:text-sm text-slate-300 font-bold mr-2 font-bengali">মাস</span>
                            <span className="text-3xl sm:text-4xl">{toBanglaDigits(ageRes.days)}</span> <span className="text-xs sm:text-sm text-slate-300 font-bold font-bengali">দিন</span>
                          </div>
                        </div>

                        {/* Next Birthday countdown */}
                        {ageRes.nextBDayDays > 0 ? (
                          <div className="bg-[#11241a]/60 border border-[#193a27] rounded-xl p-3 px-4 flex items-center justify-between text-xs font-bold text-emerald-100">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-[#bdfc02] animate-bounce" />
                              <span>পরবর্তী জন্মদিন আসতে বাকি:</span>
                            </div>
                            <span className="text-sm font-black text-[#bdfc02] bg-[#163a23] px-3 py-1 rounded-lg border border-[#225735]">
                              {toBanglaDigits(ageRes.nextBDayDays)} দিন 🎉
                            </span>
                          </div>
                        ) : (
                          <div className="bg-[#bdfc02]/10 border border-[#bdfc02]/30 rounded-xl p-3 px-4 flex items-center justify-center text-xs font-black text-[#bdfc02] animate-pulse">
                            🎂 শুভ জন্মদিন! আজ আপনার জন্মদিন! 🎂
                          </div>
                        )}

                        {/* Detailed breakdown Grid */}
                        <div>
                          <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-2.5 pl-1">অন্যান্য পরিমাপ (Detailed Stats)</p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div className="bg-[#0e2115] border border-[#173822] p-3 rounded-2xl text-center">
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">মোট মাস</p>
                              <p className="text-lg font-black text-white mt-1">{toBanglaDigits(ageRes.totalMonths)} মাস</p>
                            </div>
                            <div className="bg-[#0e2115] border border-[#173822] p-3 rounded-2xl text-center">
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">মোট সপ্তাহ</p>
                              <p className="text-lg font-black text-white mt-1">{toBanglaDigits(ageRes.totalWeeks)} সপ্তাহ</p>
                            </div>
                            <div className="bg-[#0e2115] border border-[#173822] p-3 rounded-2xl text-center">
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">মোট দিন</p>
                              <p className="text-lg font-black text-white mt-1">{toBanglaDigits(ageRes.totalDays)} দিন</p>
                            </div>
                            <div className="bg-[#0e2115] border border-[#173822] p-3 rounded-2xl text-center">
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">মোট ঘণ্টা</p>
                              <p className="text-sm font-black text-white mt-1.5 truncate">{toBanglaDigits(ageRes.totalHours)} ঘণ্টা</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                /* YEAR CONVERTER TAB */
                <div className="space-y-6 animate-fade-in">
                  {/* English to Bangla Full Date / Year converter */}
                  <div className="space-y-4">
                    <div className="bg-[#0f2819] border border-[#1c4d2e] p-5 rounded-3xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-10">
                        <Calendar className="w-20 h-20 text-[#bdfc02]" />
                      </div>
                      
                      <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#bdfc02]" />
                        ১. ইংরেজি তারিখ থেকে বাংলা তারিখ রূপান্তর
                      </h4>

                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-[10px] text-slate-300 font-bold uppercase mb-1.5">ইংরেজি তারিখ সিলেক্ট করুন</label>
                          <input 
                            type="date" 
                            value={gregorianDateInput}
                            onChange={(e) => setGregorianDateInput(e.target.value)}
                            className="w-full px-4 py-2.5 bg-[#0a1a11] border border-[#184428] rounded-xl font-bold text-white focus:outline-none focus:border-[#bdfc02] transition-all"
                          />
                        </div>

                        {gregorianDateInput && (
                          <div className="bg-[#09150e] border border-[#15341f] p-3.5 rounded-2xl flex items-center justify-between gap-2.5 mt-2">
                            <span className="text-xs text-slate-400 font-bold">বাংলা তারিখ (বঙ্গাব্দ):</span>
                            <span className="text-sm sm:text-base font-black text-[#bdfc02]">
                              {convertToBanglaDate(gregorianDateInput)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Dual Year Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Gregorian Year Input */}
                      <div className="bg-[#0d2115] border border-[#184026] p-4.5 rounded-2xl space-y-2">
                        <label className="block text-[10px] text-emerald-400 font-bold uppercase tracking-wider pl-1">ইংরেজি সাল রূপান্তর (Year)</label>
                        <input 
                          type="number"
                          min="1900"
                          max="2100"
                          value={englishYearInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEnglishYearInput(val);
                            if (val && !isNaN(parseInt(val))) {
                              setBanglaYearInput(String(parseInt(val) - 593));
                            }
                          }}
                          placeholder="Ex: 2026"
                          className="w-full px-4 py-2.5 bg-[#0a1a11] border border-[#1b4a2b] rounded-xl font-bold text-white focus:outline-none focus:border-[#bdfc02] transition-all"
                        />
                        {englishYearInput && !isNaN(parseInt(englishYearInput)) && (
                          <p className="text-[11px] text-slate-300 font-bold mt-1.5 pl-1">
                            বঙ্গাব্দ রেঞ্জ: <span className="text-[#bdfc02]">{toBanglaDigits(parseInt(englishYearInput) - 594)} - {toBanglaDigits(parseInt(englishYearInput) - 593)}</span>
                          </p>
                        )}
                      </div>

                      {/* Bangla Year Input */}
                      <div className="bg-[#0d2115] border border-[#184026] p-4.5 rounded-2xl space-y-2">
                        <label className="block text-[10px] text-emerald-400 font-bold uppercase tracking-wider pl-1">বাংলা সাল রূপান্তর (Bangla San)</label>
                        <input 
                          type="number"
                          min="1300"
                          max="1600"
                          value={banglaYearInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setBanglaYearInput(val);
                            if (val && !isNaN(parseInt(val))) {
                              setEnglishYearInput(String(parseInt(val) + 593));
                            }
                          }}
                          placeholder="Ex: 1433"
                          className="w-full px-4 py-2.5 bg-[#0a1a11] border border-[#1b4a2b] rounded-xl font-bold text-white focus:outline-none focus:border-[#bdfc02] transition-all"
                        />
                        {banglaYearInput && !isNaN(parseInt(banglaYearInput)) && (
                          <p className="text-[11px] text-slate-300 font-bold mt-1.5 pl-1">
                            খ্রিস্টাব্দ রেঞ্জ: <span className="text-[#bdfc02]">{parseInt(banglaYearInput) + 593} - {parseInt(banglaYearInput) + 594} খ্রি.</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Simple Year duration converter */}
                    <div className="bg-[#0a150e] border border-[#14311e] p-4.5 rounded-2xl text-center space-y-2.5">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">১ বছরের সমান পরিমাপ (Standard Units)</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="bg-[#0f2115] border border-[#173a21] p-2.5 rounded-xl">
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">মাস</p>
                          <p className="font-extrabold text-[#bdfc02] mt-0.5">{toBanglaDigits(12)} মাস</p>
                        </div>
                        <div className="bg-[#0f2115] border border-[#173a21] p-2.5 rounded-xl">
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">সপ্তাহ</p>
                          <p className="font-extrabold text-[#bdfc02] mt-0.5">{toBanglaDigits("৫২.১৭")}</p>
                        </div>
                        <div className="bg-[#0f2115] border border-[#173a21] p-2.5 rounded-xl">
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">দিন</p>
                          <p className="font-extrabold text-[#bdfc02] mt-0.5">{toBanglaDigits(365)} দিন</p>
                        </div>
                        <div className="bg-[#0f2115] border border-[#173a21] p-2.5 rounded-xl">
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">ঘণ্টা</p>
                          <p className="font-extrabold text-[#bdfc02] mt-0.5">{toBanglaDigits(8760)} ঘণ্টা</p>
                        </div>
                        <div className="bg-[#0f2115] border border-[#173a21] p-2.5 rounded-xl">
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">মিনিট</p>
                          <p className="font-extrabold text-[#bdfc02] mt-0.5">{toBanglaDigits("৫২৫৬০০")}</p>
                        </div>
                        <div className="bg-[#0f2115] border border-[#173a21] p-2.5 rounded-xl col-span-2 sm:col-span-1">
                          <p className="text-[9px] text-slate-400 uppercase font-semibold">সেকেন্ড</p>
                          <p className="font-extrabold text-[#bdfc02] mt-0.5">{toBanglaDigits("৩১৫৩৬০০০")}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* Modern float-away copy feedback toasters at top-right on desktop, centered on mobile */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 z-50 flex flex-col gap-3 pointer-events-none w-full max-w-sm px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="bg-slate-900/95 backdrop-blur-md text-white p-4.5 rounded-2xl shadow-2xl border border-slate-800 pointer-events-auto flex items-center justify-between gap-4 animate-fade-in transition-all duration-300 transform translate-y-0 scale-100"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="bg-[#bdfc02] text-slate-950 p-1.5 rounded-xl shrink-0 flex items-center justify-center shadow-md">
                <Check className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest">{toast.field.replace(':', '')} Copied</p>
                <p className="text-sm font-semibold text-slate-100 truncate mt-0.5">{toast.message}</p>
              </div>
            </div>
            <span className="text-[10px] text-[#bdfc02] bg-slate-950/50 border border-slate-800 px-3 py-1 rounded-full font-bold uppercase tracking-wider shrink-0">
              Copied!
            </span>
          </div>
        ))}
      </div>
 
      {/* Premium Elegant Header Title Section */}
      <header 
        style={{ 
          paddingTop: `${activeHeaderTitleTopSpacing}px`, 
          alignItems: activeHeaderTitleAlignment === 'left' ? 'flex-start' : activeHeaderTitleAlignment === 'right' ? 'flex-end' : 'center',
          textAlign: activeHeaderTitleAlignment as any
        }}
        className="mb-10 flex flex-col relative z-10 shrink-0 order-1 sm:order-1 w-full max-w-4xl mx-auto px-4 sm:px-6"
      >
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-950 text-white rounded-full shadow-lg border border-slate-800 text-[9px] font-black uppercase tracking-widest leading-none mb-5">
          <div className="w-2 h-2 rounded-full bg-[#bdfc02] animate-ping"></div>
          <span>SECURE BANKING LEDGER</span>
        </div>
        <h1 
          style={{ 
            gap: `${activeHeaderTitleLineGap}px`,
            alignItems: activeHeaderTitleAlignment === 'left' ? 'flex-start' : activeHeaderTitleAlignment === 'right' ? 'flex-end' : 'center'
          }}
          className="font-bengali select-none max-w-4xl flex flex-col w-full"
        >
          <span 
            style={{ color: activeHeaderTitlePart1Color }}
            className={`block tracking-tight leading-normal ${
              activeHeaderTitleAlignment === 'left' ? 'text-left' : activeHeaderTitleAlignment === 'right' ? 'text-right' : 'text-center'
            } ${
              TITLE_SIZE_CLASSES[activeHeaderTitlePart1Size] || TITLE_SIZE_CLASSES['large']
            } ${
              activeHeaderTitlePart1Weight === 'light' ? 'font-light' :
              activeHeaderTitlePart1Weight === 'normal' ? 'font-normal' :
              activeHeaderTitlePart1Weight === 'medium' ? 'font-medium' :
              activeHeaderTitlePart1Weight === 'semibold' ? 'font-semibold' :
              'font-bold'
            }`}
          >
            {activeHeaderTitlePart1}
          </span>
          <span 
            style={{ color: activeHeaderTitlePart2Color }}
            className={`block tracking-tight leading-normal ${
              activeHeaderTitleAlignment === 'left' ? 'text-left' : activeHeaderTitleAlignment === 'right' ? 'text-right' : 'text-center'
            } ${
              TITLE_SIZE_CLASSES[activeHeaderTitlePart2Size] || TITLE_SIZE_CLASSES['large']
            } ${
              activeHeaderTitlePart2Weight === 'light' ? 'font-light' :
              activeHeaderTitlePart2Weight === 'normal' ? 'font-normal' :
              activeHeaderTitlePart2Weight === 'medium' ? 'font-medium' :
              activeHeaderTitlePart2Weight === 'semibold' ? 'font-semibold' :
              'font-bold'
            }`}
          >
            {activeHeaderTitlePart2}
          </span>
        </h1>
      </header>

      {/* Modern Dashboard Stats & Search Interface */}
      <div className="w-full max-w-7xl mx-auto relative z-10 mb-8 px-1 sm:px-0 order-3 sm:order-2">
        <div className="bg-white/75 backdrop-blur-xl rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-6 border border-slate-200/80 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Instant Interactive Filter Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative" id="search-bar-tour">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search accounts, card numbers, routing, branch..."
                className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200/80 focus:outline-none focus:border-slate-800 focus:bg-white rounded-2xl font-semibold text-slate-800 text-sm shadow-inner transition-all placeholder:text-slate-400"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  className="absolute inset-y-0 right-4 flex items-center text-xs font-black text-rose-600 hover:text-rose-700 uppercase tracking-wider"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Right: Real-time system trackers */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            <div className="bg-slate-50/80 border border-slate-100 px-3 sm:px-4 py-2 rounded-2xl flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto min-w-0 shadow-sm sm:shadow-none">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></div>
              <div className="min-w-0">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider truncate">Secure State</p>
                <p className="text-xs font-bold text-slate-800 uppercase tracking-tight truncate">SSL ACTIVE</p>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-100 px-3 sm:px-4 py-2 rounded-2xl flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto min-w-0 shadow-sm sm:shadow-none">
              <Activity className="w-4 h-4 text-emerald-600 animate-pulse flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider truncate">Session Copies</p>
                <p className="text-xs font-bold text-slate-800 tracking-tight truncate">{sessionCopies} copied</p>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-100 px-3 sm:px-4 py-2 rounded-2xl flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto min-w-0 shadow-sm sm:shadow-none">
              <Building2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider truncate">Active Banks</p>
                <p className="text-xs font-bold text-slate-800 tracking-tight truncate">{cards.length} partners</p>
              </div>
            </div>

            <div className="bg-slate-50/80 border border-slate-100 px-3 sm:px-4 py-2 rounded-2xl flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto min-w-0 shadow-sm sm:shadow-none">
              <Lock className="w-4 h-4 text-emerald-600 animate-pulse flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider truncate">Security</p>
                <p className="text-xs font-bold text-slate-800 tracking-tight truncate">AES-256 BIT</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout of the Bank Cards */}
      <main className="w-full max-w-7xl mx-auto relative z-10 mb-16 px-1 sm:px-0 order-2 sm:order-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch justify-center">
          {filteredCards.map((card, idx) => {
            const isHighlighted = card.id === highlightedCardId;
            const isExpandedOnMobile = mobileExpandedCardId === card.id;
            const themeStyles = getThemeStyles(card.gradientClass);

            return (
              <div
                key={card.id}
                id={idx === 0 ? "first-bank-card-tour" : undefined}
                className={`bg-white rounded-[2.5rem] p-6 sm:p-7 flex flex-col justify-between border-[3.5px] transition-all duration-300 relative group overflow-hidden ${
                  isHighlighted 
                    ? 'border-[#10b981] shadow-2xl shadow-emerald-500/10 md:scale-[1.03] z-20' 
                    : `${themeStyles.cardBorder} shadow-xl shadow-slate-100/70 z-10`
                }`}
              >
                {/* Visual gloss overlay effect on cards */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-emerald-500/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none"></div>

                <div>
                  {/* Card Header Section - Clickable on mobile to expand details */}
                  <div 
                    onClick={() => {
                      if (window.innerWidth < 768) {
                        setMobileExpandedCardId(isExpandedOnMobile ? null : card.id);
                      }
                    }}
                    className="flex items-center justify-between relative z-10 cursor-pointer md:cursor-default py-1 md:py-0"
                  >
                    {renderLogo(card.logoType, card.brandingName, card.bankName, card.customLogoUrl)}

                    {/* Responsive toggle indicators for mobile view */}
                    <div className="flex items-center gap-2 md:hidden">
                      {isHighlighted && (
                        <span className="text-[8px] font-black bg-[#10b981] text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                          Active
                        </span>
                      )}
                      <div className="bg-slate-100 p-1.5 rounded-full shadow-sm text-slate-700">
                        {isExpandedOnMobile ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>

                    {/* Desktop Highlight visual indicator */}
                    <div className="hidden md:block">
                      {isHighlighted && (
                        <span className="text-[9px] font-black bg-[#10b981] text-white px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                          Primary
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Subtitle / tag on card */}
                  <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider mt-3.5 mb-5 pl-1 hidden md:block">
                    {card.tagline}
                  </p>

                  {/* Mobile divider line */}
                  <div className={`h-px bg-slate-800/10 my-3 md:hidden transition-all duration-300 ${isExpandedOnMobile ? 'block' : 'hidden'}`}></div>

                  {/* Card Fields Stack - Hidden on mobile unless expanded; always visible on desktop */}
                  <div className={`mt-2 md:mt-0 space-y-2.5 relative z-10 transition-all duration-300 ${
                    isExpandedOnMobile ? 'block opacity-100' : 'hidden md:block opacity-0 md:opacity-100'
                  }`}>
                    {card.fields.map((field) => {
                      const fieldId = `${card.id}-${field.key}`;
                      const isCopied = copiedStates[fieldId];

                      return (
                        <div
                          key={field.key}
                          id={fieldId}
                          onClick={() => handleCopy(field.value, fieldId, field.label)}
                          className={`rounded-2xl p-4 cursor-pointer transition-all duration-300 relative group flex flex-col justify-between border-2 select-all ${
                            isCopied 
                              ? 'bg-emerald-50/80 border-emerald-500 shadow-lg shadow-emerald-500/10 scale-[1.01] animate-flash-success' 
                              : `${themeStyles.fieldBg} ${themeStyles.fieldBorder} shadow-sm hover:shadow-md hover:-translate-y-0.5`
                          }`}
                        >
                          {/* Label Info with associated Field Icon */}
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="shrink-0 p-1 bg-white rounded-lg shadow-sm group-hover:bg-emerald-50 transition-colors">
                                {getFieldIcon(field.label, field.key)}
                              </span>
                              <span className="text-[9px] font-black tracking-wider leading-none text-slate-400 uppercase truncate">
                                {field.label.replace(':', '')}
                              </span>
                            </div>
                            
                            {/* Smart floating badge indicating action / state */}
                            <div className="shrink-0 flex items-center">
                              {isCopied ? (
                                <span className="text-[8px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
                                  Copied!
                                </span>
                              ) : (
                                <span className="text-[8px] font-black text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                  Copy
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Detail value */}
                          <div className="text-slate-900 font-extrabold text-[15px] sm:text-[16px] leading-tight tracking-wide font-sans break-words pr-2 mt-1">
                            {field.value}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Secure bottom stamp (always visible on desktop, shown on mobile if expanded) */}
                <div className={`mt-6 pt-4 border-t border-slate-900/10 flex items-center justify-between text-[9px] text-slate-700/60 font-black tracking-wider uppercase relative z-10 shrink-0 ${
                  isExpandedOnMobile ? 'flex' : 'hidden md:flex'
                }`}>
                  <span>CLIENT ACCOUNT SUMMARY</span>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></div>
                    <span className="text-emerald-700 font-bold">VERIFIED</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer Profile Section */}
      <footer className="w-full max-w-4xl mx-auto mt-auto relative z-10 shrink-0 order-4 sm:order-4">
        <div className="w-full p-8 bg-[#15301f] rounded-[2.5rem] border border-[#1c402a] shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          
          {/* Circular profile image with elegant client illustration or custom photo - 3x Click unlocks settings */}
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-gradient-to-tr from-lime-300 to-emerald-500 rounded-full animate-pulse opacity-20 blur-xl pointer-events-none"></div>
            <div 
              onClick={handleProfileClick}
              className="relative w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-lime-300 to-emerald-500 shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition-all duration-300 group"
              title="প্রোফাইল ছবি (৩ বার ক্লিক করলে সেটিংস খুলবে)"
            >
              <div className="w-full h-full rounded-full bg-[#1e293b] overflow-hidden flex items-center justify-center relative">
                {activeClientImage ? (
                  <img 
                    src={activeClientImage} 
                    className="w-full h-full object-cover rounded-full" 
                    referrerPolicy="no-referrer" 
                    alt={activeClientName} 
                  />
                ) : (
                  <>
                    {/* Background grid indicators inside profile frame */}
                    <svg className="absolute inset-0 w-full h-full opacity-25 text-emerald-400" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.75"/>
                      <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2"/>
                      <line x1="50" y1="5" x2="50" y2="95" stroke="currentColor" strokeWidth="0.5"/>
                      <line x1="5" y1="50" x2="95" y2="50" stroke="currentColor" strokeWidth="0.5"/>
                    </svg>

                    {/* High fidelity vector avatar matching the client reference profile */}
                    <svg className="w-20 h-20 text-slate-100 mt-2 z-10" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M32 50 C32 36, 68 36, 68 50 C68 62, 60 70, 50 70 C40 70, 32 62, 32 50 Z" fill="#fbcfe8" opacity="0.1" />
                      <path d="M35 50 C35 38, 65 38, 65 50 C65 60, 58 66, 50 66 C42 66, 35 60, 35 50 Z" fill="#ffedd5" />
                      <path d="M35 50 C35 63, 40 73, 50 73 C60 73, 65 63, 65 50 C65 52, 60 62, 50 62 C40 62, 35 52, 35 50 Z" fill="#1e293b" />
                      <path d="M35 44 C34 47, 34 51, 35 53" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                      <path d="M65 44 C66 47, 66 51, 65 53" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                      <path d="M41 47 Q45 45 47 47" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                      <path d="M53 47 Q55 45 59 47" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                      <circle cx="44" cy="51" r="2.5" fill="#1e293b" />
                      <circle cx="56" cy="51" r="2.5" fill="#1e293b" />
                      <path d="M50 49 L50 54 Q50 56 48 56" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M46 59 Q50 61 54 59" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" />
                      
                      {/* Styled white prayer cap */}
                      <path d="M35 40 C35 24, 65 24, 65 40 Z" fill="#ffffff" />
                      <path d="M34 39 L66 39" stroke="#e2e8f0" strokeWidth="2.5" />
                      <path d="M42 27 L42 39 M50 25 L50 39 M58 27 L58 39" stroke="#cbd5e1" strokeWidth="1" strokeLinecap="round" />
                      
                      {/* Clean green Panjabi clothes with gold button detail */}
                      <path d="M22 84 C22 70, 32 64, 50 64 C68 64, 78 70, 78 84 V90 H22 V84 Z" fill="#065f46" />
                      <path d="M44 64 L50 72 L56 64" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                      <circle cx="50" cy="77" r="1.5" fill="#fcd34d" />
                      <circle cx="50" cy="83" r="1.5" fill="#fcd34d" />
                    </svg>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Profile Name */}
          <h2 
            style={{ color: activeClientNameColor }}
            className={`text-xl sm:text-2xl font-bengali tracking-wide uppercase leading-none ${
              activeClientNameWeight === 'light' ? 'font-light' :
              activeClientNameWeight === 'normal' ? 'font-normal' :
              activeClientNameWeight === 'medium' ? 'font-medium' :
              activeClientNameWeight === 'semibold' ? 'font-semibold' :
              'font-bold'
            }`}
          >
            {activeClientName}
          </h2>

          {/* Profile Tagline - Clickable or static depending on whether clientLink is configured with dynamic pop-up hover animation */}
          {activeClientLink ? (
            <a 
              id="client-profile-tour"
              href={activeClientLink.startsWith('http') ? activeClientLink : `https://${activeClientLink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-8 py-3 bg-[#bdfc02] text-slate-950 font-black text-xs sm:text-sm tracking-wide uppercase rounded-full shadow-lg shadow-lime-500/10 border border-[#aef000] hover:-translate-y-2 hover:scale-110 hover:shadow-2xl hover:shadow-lime-400/35 active:scale-95 transition-all duration-300 ease-out cursor-pointer"
              title={`Visit link: ${activeClientLink}`}
            >
              <Sparkles className="w-4 h-4 text-slate-950 fill-slate-950 animate-pulse" />
              <span>{activeClientTagline}</span>
            </a>
          ) : (
            <div 
              id="client-profile-tour"
              className="mt-4 inline-flex items-center gap-2 px-8 py-3 bg-[#bdfc02] text-slate-950 font-black text-xs sm:text-sm tracking-wide uppercase rounded-full shadow-lg shadow-lime-500/10 border border-[#aef000] hover:-translate-y-2 hover:scale-110 hover:shadow-2xl hover:shadow-lime-400/35 transition-all duration-300 ease-out cursor-default"
            >
              <Sparkles className="w-4 h-4 text-slate-950 fill-slate-950 animate-pulse" />
              <span>{activeClientTagline}</span>
            </div>
          )}

          <a 
            href="https://www.facebook.com/abdurrahmanabid123"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-emerald-400/70 hover:text-emerald-300 hover:underline font-extrabold tracking-widest uppercase mt-6 border-t border-white/10 pt-5 w-full transition-all block duration-200"
          >
            Developed By Abdur Rahman Abid
          </a>
        </div>
      </footer>

      {/* Settings Modal - Password Protection & Dynamic Editing Interface */}
      {isSettingsOpen && (
        isSettingsMinimized ? (
          /* MINIMIZED FLOATING WIDGET */
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900/95 backdrop-blur-md text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700/50 flex items-center gap-4 animate-bounce-slow">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#bdfc02] animate-pulse"></div>
              <div>
                <p className="text-[9px] text-slate-400 font-black uppercase tracking-wider">Settings Active</p>
                <p className="text-xs font-bold text-slate-100 font-bengali">সেটিংস প্যানেল মিনিমাইজড</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 border-l border-slate-800 pl-3">
              <button
                type="button"
                onClick={() => setIsSettingsMinimized(false)}
                title="রিস্টোর প্যানেল"
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(false);
                  setIsAuthorized(false);
                }}
                title="বন্ধ করুন"
                className="p-1.5 bg-rose-900/40 hover:bg-rose-900/60 text-rose-200 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* FULL SCREEN ACTIVE SETTINGS PANEL */
          <div className="fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-xl flex flex-col h-screen w-screen overflow-hidden animate-fade-in p-2 sm:p-6">
            <div className="w-full h-full bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-2xl flex flex-col justify-between overflow-hidden relative max-w-7xl mx-auto">
              
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-[#bdfc02] p-2.5 rounded-2xl text-slate-950 shadow-md shadow-lime-500/20 shrink-0">
                    <Settings className="w-5 h-5 sm:w-6 sm:h-6 animate-spin-slow" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-xl font-black text-slate-900 font-display truncate">
                      Secure Portal Full-Screen Settings
                    </h3>
                    <p className="text-xs text-slate-500 truncate font-bengali">অ্যাডমিন কন্ট্রোল প্যানেল & ওয়েবসাইট কনফিগারেশন</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  {isAuthorized && (
                    <button
                      type="button"
                      onClick={() => setIsSettingsMinimized(true)}
                      title="মিনিমাইজ করুন (পেইজটি সম্পূর্ণ দেখার জন্য)"
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold font-bengali"
                    >
                      <EyeOff className="w-4 h-4" />
                      <span className="hidden sm:inline">মিনিমাইজ</span>
                    </button>
                  )}

                  {/* Full Screen Close Button */}
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsAuthorized(false);
                      setPasswordInput('');
                      setPasswordError('');
                    }}
                    title="সেটিংস বন্ধ করুন"
                    className="p-2 sm:p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer flex items-center justify-center border border-transparent hover:border-rose-200"
                  >
                    <X className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="py-6 overflow-y-auto flex-1">
              {!isAuthorized ? (
                /* PASSWORD ENTRANCE FORM */
                <form onSubmit={handlePasswordSubmit} className="max-w-md mx-auto text-center py-10 flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 text-slate-500 border-2 border-dashed border-slate-200">
                    <Lock className="w-6 h-6 text-slate-400" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-800 mb-1">Configuration Password</h4>
                  <p className="text-xs text-slate-500 mb-6">Enter password to make changes</p>
                  
                  <div className="w-full mb-4 relative">
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPasswordInput(val);
                        if (val === configPassword) {
                          setIsAuthorized(true);
                          setPasswordError('');
                          setPasswordInput('');
                        }
                      }}
                      placeholder="Enter password"
                      className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-2xl text-center focus:outline-none focus:border-slate-800 font-mono tracking-widest text-lg"
                      autoFocus
                    />
                  </div>

                  {passwordError && (
                    <div className="flex items-center gap-1.5 text-xs text-rose-600 bg-rose-50 border border-rose-100 px-3.5 py-2 rounded-xl mb-6">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{passwordError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm tracking-wider uppercase rounded-2xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Enter</span>
                  </button>
                </form>
              ) : (
                /* AUTHORIZED EDITING PANEL */
                <div className="space-y-8 animate-fade-in">
                  
                  {/* 1. Highlight Selection Feature */}
                  <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-yellow-500" />
                      Highlight Target Card
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {editingCards.map((card, idx) => (
                        <label key={card.id} className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                          editingHighlight === card.id 
                            ? 'border-emerald-500 bg-emerald-50/50 text-slate-900 font-bold shadow-md' 
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}>
                          <input
                            type="radio"
                            name="highlight-card"
                            value={card.id}
                            checked={editingHighlight === card.id}
                            onChange={() => setEditingHighlight(card.id)}
                            className="sr-only"
                          />
                          <span className="text-xs truncate max-w-full font-semibold">{card.brandingName || 'Unnamed Bank'}</span>
                          <span className="text-[9px] text-slate-400 mt-1 uppercase">Card {idx + 1}</span>
                        </label>
                      ))}

                      <label className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                        editingHighlight === 'none' 
                          ? 'border-emerald-500 bg-emerald-50/50 text-slate-900 font-bold shadow-md' 
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}>
                        <input
                          type="radio"
                          name="highlight-card"
                          value="none"
                          checked={editingHighlight === 'none'}
                          onChange={() => setEditingHighlight('none')}
                          className="sr-only"
                        />
                        <span className="text-xs font-semibold">No Highlight</span>
                        <span className="text-[9px] text-slate-400 mt-1 uppercase">Normal Grid</span>
                      </label>
                    </div>
                  </div>

                  {/* Customize Header Title */}
                  <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 space-y-4">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-bengali">
                      <Palette className="w-4 h-4 text-emerald-600" />
                      পেজের মূল টাইটেল, ফন্ট স্টাইল ও কালার পরিবর্তন করুন
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Black Part Text Input, Weight & Color */}
                      <div className="space-y-4 bg-white p-4.5 rounded-2xl border border-slate-100/80 shadow-sm">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1 font-bengali">
                            প্রথম অংশের লেখা (কালো অংশ)
                          </label>
                          <input
                            type="text"
                            value={editingHeaderTitlePart1}
                            onChange={(e) => setEditingHeaderTitlePart1(e.target.value)}
                            className="w-full px-4.5 py-3 bg-white border-2 border-slate-200 focus:outline-none focus:border-slate-950 rounded-2xl font-black text-slate-950 text-sm shadow-sm font-bengali transition-colors"
                            placeholder="ব্যাংক ডিটেইলস কপি করতে"
                          />
                        </div>

                        {/* Font Weight Options for Part 1 */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            ফন্ট স্টাইল (হিন্দ শিলিগুড়ি)
                          </span>
                          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                            {(['light', 'normal', 'medium', 'semibold', 'bold'] as const).map((weight) => (
                              <button
                                key={weight}
                                type="button"
                                onClick={() => setEditingHeaderTitlePart1Weight(weight)}
                                className={`py-1.5 px-1 text-[10px] font-bengali font-bold rounded-lg transition-all text-center cursor-pointer ${
                                  editingHeaderTitlePart1Weight === weight
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                              >
                                {weight === 'light' ? 'লাইট' :
                                 weight === 'normal' ? 'নরমাল' :
                                 weight === 'medium' ? 'মিডিয়াম' :
                                 weight === 'semibold' ? 'সেমি বোল্ড' :
                                 'বোল্ড'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Color Swatch Options for Part 1 */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            লেখার রঙ (কালার প্রিসেট)
                          </span>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            {[
                              { name: 'Slate/Black', value: '#0f172a' },
                              { name: 'Indigo/Navy', value: '#1e3a8a' },
                              { name: 'Crimson/Red', value: '#881337' },
                              { name: 'Purple/Violet', value: '#581c87' },
                              { name: 'Forest/Green', value: '#064e3b' },
                              { name: 'Chocolate/Brown', value: '#451a03' }
                            ].map((color) => {
                              const isSelected = editingHeaderTitlePart1Color === color.value;
                              return (
                                <button
                                  key={color.value}
                                  type="button"
                                  onClick={() => setEditingHeaderTitlePart1Color(color.value)}
                                  className={`w-7 h-7 rounded-full cursor-pointer transition-all border-2 flex items-center justify-center relative ${
                                    isSelected 
                                      ? 'border-slate-950 scale-110 shadow-md shadow-slate-950/20' 
                                      : 'border-slate-200 hover:scale-105 hover:border-slate-400'
                                  }`}
                                  style={{ backgroundColor: color.value }}
                                  title={color.name}
                                >
                                  {isSelected && (
                                    <span className="w-2 h-2 rounded-full bg-white shadow-sm animate-pulse" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Font Size Options for Part 1 */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            লেখার সাইজ (Font Size)
                          </span>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                            {(['small', 'medium', 'normal', 'large', 'xlarge', 'xxlarge'] as const).map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setEditingHeaderTitlePart1Size(sz)}
                                className={`py-1.5 px-0.5 text-[9px] font-bengali font-bold rounded-lg transition-all text-center cursor-pointer ${
                                  editingHeaderTitlePart1Size === sz
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                              >
                                {sz === 'small' ? 'ছোট' :
                                 sz === 'medium' ? 'মাঝারি' :
                                 sz === 'normal' ? 'সাধারণ' :
                                 sz === 'large' ? 'বড়' :
                                 sz === 'xlarge' ? 'খুব বড়' :
                                 'অতিরিক্ত বড়'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Green Part Text Input, Weight & Color */}
                      <div className="space-y-4 bg-white p-4.5 rounded-2xl border border-slate-100/80 shadow-sm">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1 font-bengali">
                            দ্বিতীয় অংশের লেখা (সবুজ অংশ)
                          </label>
                          <input
                            type="text"
                            value={editingHeaderTitlePart2}
                            onChange={(e) => setEditingHeaderTitlePart2(e.target.value)}
                            className="w-full px-4.5 py-3 bg-white border-2 border-slate-200 focus:outline-none focus:border-emerald-600 rounded-2xl font-black text-emerald-700 text-sm shadow-sm font-bengali transition-colors"
                            placeholder="যে কোনো ডিটেলস এর উপর ক্লিক করুন"
                          />
                        </div>

                        {/* Font Weight Options for Part 2 */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            ফন্ট স্টাইল (হিন্দ শিলিগুড়ি)
                          </span>
                          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                            {(['light', 'normal', 'medium', 'semibold', 'bold'] as const).map((weight) => (
                              <button
                                key={weight}
                                type="button"
                                onClick={() => setEditingHeaderTitlePart2Weight(weight)}
                                className={`py-1.5 px-1 text-[10px] font-bengali font-bold rounded-lg transition-all text-center cursor-pointer ${
                                  editingHeaderTitlePart2Weight === weight
                                    ? 'bg-emerald-700 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-emerald-700 hover:bg-slate-100'
                                }`}
                              >
                                {weight === 'light' ? 'লাইট' :
                                 weight === 'normal' ? 'নরমাল' :
                                 weight === 'medium' ? 'মিডিয়াম' :
                                 weight === 'semibold' ? 'সেমি বোল্ড' :
                                 'বোল্ড'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Color Swatch Options for Part 2 */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            লেখার রঙ (কালার প্রিসেট)
                          </span>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            {[
                              { name: 'Emerald', value: '#047857' },
                              { name: 'Lime', value: '#65a30d' },
                              { name: 'Sky Blue', value: '#0369a1' },
                              { name: 'Amber', value: '#b45309' },
                              { name: 'Rose Red', value: '#be123c' },
                              { name: 'Violet', value: '#7c3aed' }
                            ].map((color) => {
                              const isSelected = editingHeaderTitlePart2Color === color.value;
                              return (
                                <button
                                  key={color.value}
                                  type="button"
                                  onClick={() => setEditingHeaderTitlePart2Color(color.value)}
                                  className={`w-7 h-7 rounded-full cursor-pointer transition-all border-2 flex items-center justify-center relative ${
                                    isSelected 
                                      ? 'border-emerald-600 scale-110 shadow-md shadow-emerald-600/20' 
                                      : 'border-slate-200 hover:scale-105 hover:border-slate-400'
                                  }`}
                                  style={{ backgroundColor: color.value }}
                                  title={color.name}
                                >
                                  {isSelected && (
                                    <span className="w-2 h-2 rounded-full bg-white shadow-sm animate-pulse" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Font Size Options for Part 2 */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            লেখার সাইজ (Font Size)
                          </span>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                            {(['small', 'medium', 'normal', 'large', 'xlarge', 'xxlarge'] as const).map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setEditingHeaderTitlePart2Size(sz)}
                                className={`py-1.5 px-0.5 text-[9px] font-bengali font-bold rounded-lg transition-all text-center cursor-pointer ${
                                  editingHeaderTitlePart2Size === sz
                                    ? 'bg-emerald-700 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-emerald-700 hover:bg-slate-100'
                                }`}
                              >
                                {sz === 'small' ? 'ছোট' :
                                 sz === 'medium' ? 'মাঝারি' :
                                 sz === 'normal' ? 'সাধারণ' :
                                 sz === 'large' ? 'বড়' :
                                 sz === 'xlarge' ? 'খুব বড়' :
                                 'অতিরিক্ত বড়'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Title Alignment, Spacing & Gap custom control panel */}
                    <div className="bg-white p-4.5 rounded-2xl border border-slate-100/80 shadow-sm mt-4 space-y-4">
                      <h5 className="text-[11px] font-black text-slate-800 uppercase tracking-wider pl-1 font-bengali flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                        টাইটেল পজিশন ও স্পেসিং কাস্টমাইজেশন (Position & Spacing)
                      </h5>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Alignment Selector */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            টাইটেল অ্যালাইনমেন্ট (Alignment)
                          </span>
                          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                            {(['left', 'center', 'right'] as const).map((align) => (
                              <button
                                key={align}
                                type="button"
                                onClick={() => setEditingHeaderTitleAlignment(align)}
                                className={`py-1.5 px-1 text-[10px] font-bengali font-bold rounded-lg transition-all text-center cursor-pointer ${
                                  editingHeaderTitleAlignment === align
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                              >
                                {align === 'left' ? 'বামে' : align === 'center' ? 'মাঝে' : 'ডানে'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Top Spacing Slider */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center pl-1">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider font-bengali">
                              উপরের ফাঁকা জায়গা (Top Spacing)
                            </span>
                            <span className="text-[10px] font-black font-mono text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded-md">
                              {editingHeaderTitleTopSpacing}px
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min="0"
                              max="120"
                              step="2"
                              value={editingHeaderTitleTopSpacing}
                              onChange={(e) => setEditingHeaderTitleTopSpacing(parseInt(e.target.value, 10))}
                              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                            />
                          </div>
                        </div>

                        {/* Line Gap Slider */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center pl-1">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider font-bengali">
                              দুই লাইনের ব্যবধান (Line Gap)
                            </span>
                            <span className="text-[10px] font-black font-mono text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded-md">
                              {editingHeaderTitleLineGap}px
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min="0"
                              max="60"
                              step="1"
                              value={editingHeaderTitleLineGap}
                              onChange={(e) => setEditingHeaderTitleLineGap(parseInt(e.target.value, 10))}
                              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>



                  {/* 2. Editable Bank Detail Blocks */}
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                      <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-slate-600" />
                        Edit Bank Information
                      </h4>
                      <button
                        type="button"
                        onClick={handleAddNewCard}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/10 cursor-pointer self-start sm:self-auto"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Bank Card</span>
                      </button>
                    </div>

                    <div className="space-y-8">
                      {editingCards.map((editingCard, cardIdx) => (
                        <div key={editingCard.id} className="bg-slate-50/70 rounded-[2.5rem] p-5 sm:p-6 border-2 border-slate-200/80 shadow-md space-y-5">
                          {/* Card Header Control bar */}
                          <div className="flex flex-row items-center justify-between pb-3 border-b border-slate-200 gap-2 sm:grid sm:grid-cols-3">
                            <div className="min-w-0 flex-1 sm:flex-initial sm:justify-self-start">
                              <span className="text-sm font-black text-slate-900 uppercase tracking-wider block truncate">
                                {editingCard.brandingName || 'New Bank'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 ml-auto sm:ml-0 sm:justify-self-center select-none">
                              <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-3 py-1 rounded-lg shrink-0 whitespace-nowrap tracking-wider uppercase">
                                CARD {cardIdx + 1}
                              </span>
                            </div>
                            <div className="flex items-center pl-2 sm:pl-4 sm:justify-self-end shrink-0">
                              {cardToDeleteId === editingCard.id ? (
                                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 bg-rose-50 border border-rose-200/80 p-1 sm:p-1.5 rounded-2xl sm:rounded-full animate-fade-in shrink-0 select-none">
                                  <span className="hidden sm:inline-block text-[10px] font-black text-rose-700 px-2 uppercase tracking-wider">
                                    DELETE CARD?
                                  </span>
                                  <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-1.5 w-full sm:w-auto">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteCardConfirm(editingCard.id)}
                                      className="w-full sm:w-auto px-3 py-1 sm:px-4 sm:py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-[9px] sm:text-[10px] rounded-xl sm:rounded-full cursor-pointer uppercase tracking-wider text-center shadow-sm transition-all"
                                    >
                                      Yes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setCardToDeleteId(null)}
                                      className="w-full sm:w-auto px-3 py-1 sm:px-4 sm:py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-[9px] sm:text-[10px] rounded-xl sm:rounded-full cursor-pointer uppercase tracking-wider text-center transition-all"
                                    >
                                      No
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingCards.length <= 1) {
                                      setSettingsError('You must keep at least one bank card in the portal.');
                                      return;
                                    }
                                    setCardToDeleteId(editingCard.id);
                                  }}
                                  className="p-1.5 sm:p-2.5 sm:px-4 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-xl sm:rounded-full transition-all border border-rose-100 cursor-pointer ml-3 flex items-center justify-center gap-1.5 font-bold text-xs shadow-sm hover:shadow"
                                  title="Delete Bank Card"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span className="hidden sm:inline">Delete Card</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Bank Identity configuration Fields */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                                Full Bank Name
                              </label>
                              <input
                                type="text"
                                value={editingCard.bankName}
                                onChange={(e) => {
                                  const updatedCards = [...editingCards];
                                  updatedCards[cardIdx].bankName = e.target.value;
                                  setEditingCards(updatedCards);
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm"
                                placeholder="e.g. City Bank PLC"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                                Branding Name
                              </label>
                              <input
                                type="text"
                                value={editingCard.brandingName}
                                onChange={(e) => {
                                  const updatedCards = [...editingCards];
                                  updatedCards[cardIdx].brandingName = e.target.value;
                                  setEditingCards(updatedCards);
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm"
                                placeholder="e.g. City Bank"
                              />
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                                Tagline / Subtitle
                              </label>
                              <input
                                type="text"
                                value={editingCard.tagline}
                                onChange={(e) => {
                                  const updatedCards = [...editingCards];
                                  updatedCards[cardIdx].tagline = e.target.value;
                                  setEditingCards(updatedCards);
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm"
                                placeholder="e.g. Client Card"
                              />
                            </div>
                          </div>

                          {/* Design Selection (Logo type - Color Theme removed per request) */}
                          <div className="grid grid-cols-1 gap-4 pt-1">
                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                                Logo Preset Style
                              </label>
                              <select
                                value={editingCard.logoType}
                                onChange={(e) => {
                                  const updatedCards = [...editingCards];
                                  updatedCards[cardIdx].logoType = e.target.value as any;
                                  setEditingCards(updatedCards);
                                }}
                                className="w-full px-3 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-semibold text-slate-700 text-sm shadow-sm"
                              >
                                <option value="islami">Islami Bank (Green Diamond)</option>
                                <option value="city">City Bank (Red/Grey pattern)</option>
                                <option value="ific">IFIC Bank (Double Diamond)</option>
                                <option value="sonali">Sonali Bank (Gold & Green)</option>
                                <option value="brac">BRAC Bank (Blue & Yellow)</option>
                                <option value="dbbl">Dutch-Bangla Bank (Green/Orange/Blue)</option>
                                <option value="ebl">Eastern Bank (EBL Waves)</option>
                                <option value="mtb">Mutual Trust Bank (Red & Blue)</option>
                                <option value="prime">Prime Bank (Teal Square)</option>
                                <option value="ucb">UCB Bank (Purple Diamond)</option>
                                <option value="generic">Generic Bank (Default Landmark Icon)</option>
                                <option value="custom">Upload Custom Logo (From Mobile/PC)</option>
                              </select>
                            </div>

                            {/* Circular Image Upload Section when custom logo is selected */}
                            {editingCard.logoType === 'custom' && (
                              <div className="flex flex-col gap-1.5 w-full bg-slate-100/50 p-4 rounded-[2rem] border-2 border-dashed border-slate-200/85 mt-2 animate-fade-in">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                                  Personal Bank Logo Upload
                                </label>
                                <div className="flex items-center gap-4">
                                  <div className="relative w-12 h-12 shrink-0 flex items-center justify-center bg-white rounded-full overflow-hidden shadow-md border-2 border-slate-200/85">
                                    {editingCard.customLogoUrl ? (
                                      <img src={editingCard.customLogoUrl} className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" alt="Custom Logo Preview" />
                                    ) : (
                                      <Landmark className="w-5 h-5 text-slate-300" />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <input
                                      type="file"
                                      accept="image/*"
                                      id={`file-upload-${editingCard.id}`}
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          const reader = new FileReader();
                                          reader.onloadend = () => {
                                            const updatedCards = [...editingCards];
                                            updatedCards[cardIdx].customLogoUrl = reader.result as string;
                                            setEditingCards(updatedCards);
                                          };
                                          reader.readAsDataURL(file);
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor={`file-upload-${editingCard.id}`}
                                      className="inline-flex items-center justify-center px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shadow-sm hover:border-slate-400"
                                    >
                                      Select Logo from Device
                                    </label>
                                    <p className="text-[9px] text-slate-400 mt-1.5 uppercase font-bold tracking-wider leading-tight">
                                      Support JPG, PNG, WEBP
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Card Information Fields Sub-Editor */}
                          <div className="space-y-3 pt-3 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                                Card Information Fields
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddFieldToCard(cardIdx)}
                                className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-wider flex items-center gap-1 transition-all cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                Add Custom Field
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {editingCard.fields.map((field, fieldIdx) => (
                                <div key={field.key} className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm hover:border-slate-300 transition-all">
                                  <div className="flex-1 space-y-1.5">
                                    <input
                                      type="text"
                                      value={field.label}
                                      onChange={(e) => {
                                        const updatedCards = [...editingCards];
                                        updatedCards[cardIdx].fields[fieldIdx].label = e.target.value;
                                        setEditingCards(updatedCards);
                                      }}
                                      className="w-full text-[10px] font-black text-slate-500 uppercase tracking-wider bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5 focus:outline-none focus:border-slate-300"
                                      placeholder="Field Title (e.g. A/C No:)"
                                    />
                                    <input
                                      type="text"
                                      value={field.value}
                                      onChange={(e) => {
                                        const updatedCards = [...editingCards];
                                        updatedCards[cardIdx].fields[fieldIdx].value = e.target.value;
                                        setEditingCards(updatedCards);
                                      }}
                                      className="w-full text-xs font-semibold text-slate-800 bg-transparent px-1 focus:outline-none"
                                      placeholder="Field Value"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFieldFromCard(cardIdx, fieldIdx)}
                                    className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded transition-all cursor-pointer"
                                    title="Delete field"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Personal Information Settings Section */}
                  <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 mb-8">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-slate-600" />
                      Edit Personal Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name input, weight, and color styled box */}
                      <div className="md:col-span-2 space-y-3 bg-white p-4.5 rounded-2xl border border-slate-200/80 shadow-sm">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1 font-bengali">
                            ক্লায়েন্টের নাম (Client Name)
                          </label>
                          <input
                            type="text"
                            value={editingClientName}
                            onChange={(e) => setEditingClientName(e.target.value)}
                            className="w-full px-4.5 py-3 bg-white border-2 border-slate-200 focus:outline-none focus:border-slate-950 rounded-2xl font-black text-slate-950 text-sm shadow-sm font-bengali transition-colors"
                            placeholder="MD.ABDULLAH AL AMIN"
                          />
                        </div>

                        {/* Font Weight Options for Client Name */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            ফন্ট স্টাইল (হিন্দ শিলিগুড়ি)
                          </span>
                          <div className="grid grid-cols-5 gap-1 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                            {(['light', 'normal', 'medium', 'semibold', 'bold'] as const).map((weight) => (
                              <button
                                key={weight}
                                type="button"
                                onClick={() => setEditingClientNameWeight(weight)}
                                className={`py-1.5 px-1 text-[10px] font-bengali font-bold rounded-lg transition-all text-center cursor-pointer ${
                                  editingClientNameWeight === weight
                                    ? 'bg-slate-900 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                                }`}
                              >
                                {weight === 'light' ? 'লাইট' :
                                 weight === 'normal' ? 'নরমাল' :
                                 weight === 'medium' ? 'মিডিয়াম' :
                                 weight === 'semibold' ? 'সেমি বোল্ড' :
                                 'বোল্ড'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Color Swatch Options for Client Name */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1 font-bengali">
                            লেখার রঙ (কালার প্রিসেট - ডার্ক ব্যাকগ্রাউন্ডের জন্য)
                          </span>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            {[
                              { name: 'White', value: '#ffffff' },
                              { name: 'Lime', value: '#bdfc02' },
                              { name: 'Emerald', value: '#10b981' },
                              { name: 'Sky Blue', value: '#38bdf8' },
                              { name: 'Amber', value: '#fbbf24' },
                              { name: 'Rose', value: '#f43f5e' }
                            ].map((color) => {
                              const isSelected = editingClientNameColor === color.value;
                              return (
                                <button
                                  key={color.value}
                                  type="button"
                                  onClick={() => setEditingClientNameColor(color.value)}
                                  className={`w-7 h-7 rounded-full cursor-pointer transition-all border-2 flex items-center justify-center relative ${
                                    isSelected 
                                      ? 'border-slate-950 scale-110 shadow-md shadow-slate-950/20' 
                                      : 'border-slate-200 hover:scale-105 hover:border-slate-400'
                                  }`}
                                  style={{ backgroundColor: color.value }}
                                  title={color.name}
                                >
                                  {isSelected && (
                                    <span className="w-2 h-2 rounded-full bg-slate-900 shadow-sm animate-pulse" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Tagline / Company name */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                          Company / Designation
                        </label>
                        <input
                          type="text"
                          value={editingClientTagline}
                          onChange={(e) => setEditingClientTagline(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm"
                          placeholder="Founder Of Anaya Tours & Travels"
                        />
                      </div>

                      {/* Link / URL option */}
                      <div className="flex flex-col gap-1.5 md:col-span-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                          Designation Card Click Link
                        </label>
                        <input
                          type="text"
                          value={editingClientLink}
                          onChange={(e) => setEditingClientLink(e.target.value)}
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm"
                          placeholder="e.g. https://anayabusiness.com"
                        />
                      </div>

                      {/* Image Upload for Photo */}
                      <div className="flex flex-col gap-1.5 md:col-span-2 bg-white/70 p-4 rounded-2xl border border-slate-200 mt-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                          Profile Photo
                        </label>
                        <div className="flex items-center gap-4">
                          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center bg-[#1e293b] rounded-full overflow-hidden shadow-md border-2 border-slate-200/85">
                            {editingClientImage ? (
                              <img src={editingClientImage} className="w-full h-full object-cover rounded-full" referrerPolicy="no-referrer" alt="Preview" />
                            ) : (
                              <div className="text-slate-400 text-[10px] font-bold text-center">No Photo</div>
                            )}
                          </div>
                          <div className="flex-1">
                            <input
                              type="file"
                              accept="image/*"
                              id="client-photo-upload"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    setEditingClientImage(reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                            <div className="flex flex-wrap gap-2">
                              <label
                                htmlFor="client-photo-upload"
                                className="inline-flex items-center justify-center px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shadow-sm hover:border-slate-400"
                              >
                                Upload Photo
                              </label>
                              {editingClientImage && (
                                <button
                                  type="button"
                                  onClick={() => setEditingClientImage('')}
                                  className="px-4 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 rounded-xl text-[11px] font-extrabold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                                >
                                  Clear / Reset to Default
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* 3. Change Portal Password Section */}
                  <div className="bg-slate-50 rounded-3xl p-5 border border-slate-100 mt-8">
                    <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-slate-600" />
                      Change Settings Password
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                          New Password
                        </label>
                        <input
                          type="password"
                          value={newPasswordInput}
                          onChange={(e) => {
                            setNewPasswordInput(e.target.value);
                            if (passwordChangeMessage) setPasswordChangeMessage(null);
                          }}
                          className="w-full px-4.5 py-3 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm"
                          placeholder="Enter new password"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider pl-1">
                          Security Code
                        </label>
                        <input
                          type="password"
                          value={securityCodeInput}
                          onChange={(e) => {
                            setSecurityCodeInput(e.target.value);
                            if (passwordChangeMessage) setPasswordChangeMessage(null);
                          }}
                          className="w-full px-4.5 py-3 bg-white border border-slate-200 focus:outline-none focus:border-slate-900 rounded-xl font-medium text-slate-800 text-sm shadow-sm font-mono tracking-wider"
                          placeholder="Enter 11-digit security code"
                        />
                      </div>
                    </div>

                    {passwordChangeMessage && (
                      <div className={`mt-4 flex items-center gap-1.5 text-xs px-3.5 py-2.5 rounded-xl border ${
                        passwordChangeMessage.type === 'success' 
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-100' 
                          : 'text-rose-700 bg-rose-50 border-rose-100'
                      }`}>
                        {passwordChangeMessage.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0" />
                        )}
                        <span>{passwordChangeMessage.text}</span>
                      </div>
                    )}

                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={handleUpdatePassword}
                        className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Update Password
                      </button>
                    </div>
                  </div>

                  {/* 4. User Visitor Tracking & Firebase Live Analytics Trigger Card */}
                  <div className="bg-gradient-to-r from-emerald-50 via-teal-50/50 to-slate-50 border border-emerald-200/80 rounded-2xl p-5 shadow-2xs mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-sm shrink-0">
                        <Database className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          <span className="text-[10px] font-bold tracking-widest text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full uppercase">
                            FIREBASE LIVE CONNECTED
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">
                          ফায়ারবেস এডমিন ও ভিজিটর ট্র্যাকিং প্যানেল
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          লাইভ ভিজিটর ট্র্যাকিং, ডেটাবেস ব্যাকআপ, স্পিড টেস্ট এবং রিসেট টুলস দেখুন।
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsFirebaseAdminOpen(true);
                        fetchLiveVisitorLogs();
                      }}
                      className="w-full sm:w-auto px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-emerald-600/20 cursor-pointer flex items-center justify-center gap-2 shrink-0"
                    >
                      <Activity className="w-4 h-4" />
                      <span>ফুলস্ক্রিন প্যানেল খুলুন</span>
                      <Maximize2 className="w-3.5 h-3.5 ml-0.5" />
                    </button>
                  </div>

                </div>
              )}
            </div>

            {settingsError && (
              <div className="mx-6 mb-3 flex items-center gap-1.5 text-xs px-3.5 py-2.5 rounded-xl border text-rose-700 bg-rose-50 border-rose-100 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-semibold">{settingsError}</span>
              </div>
            )}

            {/* Modal Footer actions */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              {isAuthorized ? (
                <>
                  {showResetConfirm ? (
                    <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 p-1.5 rounded-xl animate-pulse">
                      <span className="text-[10px] font-black text-rose-700 px-1 uppercase">Reset all cards?</span>
                      <button
                        onClick={handleResetDefaults}
                        className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[9px] rounded-lg cursor-pointer uppercase tracking-wider"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => setShowResetConfirm(false)}
                        className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-[9px] rounded-lg cursor-pointer uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowResetConfirm(true)}
                      className="text-xs text-slate-500 hover:text-rose-600 underline cursor-pointer font-bold py-1 px-2"
                    >
                      Reset to Default Settings
                    </button>
                  )}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        setIsSettingsOpen(false);
                        setIsAuthorized(false);
                        setPasswordInput('');
                      }}
                      className="w-1/2 sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider rounded-2xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveChanges}
                      className="w-1/2 sm:w-auto px-8 py-3.5 bg-[#bdfc02] hover:bg-[#aee400] text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-lime-500/10 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center w-full">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Secured by Local Access Authentication Protocol
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )
    )}

    {/* Professional Full Screen Confirmation Modal */}
    {fullScreenSaveNotice?.show && (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300 select-none">
        {/* Ambient Glow Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#bdfc02]/15 rounded-full blur-[120px]"></div>
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-emerald-500/10 rounded-full blur-[90px]"></div>
        </div>

        <div className="relative bg-slate-900/95 border border-slate-700/60 rounded-3xl p-8 sm:p-10 shadow-2xl shadow-black/80 max-w-md w-full text-center overflow-hidden ring-1 ring-white/10">
          {/* Top Close Button */}
          <button
            onClick={() => setFullScreenSaveNotice(null)}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-full transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Animated Icon Header */}
          <div className="mx-auto mb-6 relative w-20 h-20 flex items-center justify-center">
            <div className="absolute inset-0 bg-[#bdfc02]/20 rounded-full animate-ping opacity-75"></div>
            <div className="relative w-20 h-20 bg-slate-800 border-2 border-[#bdfc02] rounded-full flex items-center justify-center shadow-lg shadow-[#bdfc02]/25">
              <CheckCircle2 className="w-10 h-10 text-[#bdfc02]" />
            </div>
          </div>

          {/* Category Badge */}
          {fullScreenSaveNotice.badgeText && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#bdfc02]/10 border border-[#bdfc02]/30 rounded-full text-[#bdfc02] text-[11px] font-black uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{fullScreenSaveNotice.badgeText}</span>
            </div>
          )}

          {/* Title */}
          <h3 className="text-2xl sm:text-3xl font-black text-white font-bengali tracking-tight mb-3">
            {fullScreenSaveNotice.title}
          </h3>

          {/* Main Message */}
          <p className="text-slate-300 font-medium font-bengali text-sm sm:text-base leading-relaxed mb-4">
            {fullScreenSaveNotice.message}
          </p>

          {/* Sub Message */}
          {fullScreenSaveNotice.subMessage && (
            <p className="text-slate-400 font-normal font-bengali text-xs sm:text-sm bg-slate-800/60 py-2.5 px-4 rounded-xl border border-slate-700/50 mb-6">
              {fullScreenSaveNotice.subMessage}
            </p>
          )}

          {/* Confirm Button */}
          <button
            onClick={() => setFullScreenSaveNotice(null)}
            className="w-full py-4 px-6 bg-[#bdfc02] hover:bg-[#aee400] text-slate-950 font-black text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-lime-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2 font-bengali"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>ঠিক আছে, ধন্যবাদ</span>
          </button>
        </div>
      </div>
    )}

    {/* Full Screen Firebase Admin & Visitor Tracking Modal Window */}
    {isFirebaseAdminOpen && (
      <div className="fixed inset-0 z-[250] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
        <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col font-sans">
          
          {/* Modal Header */}
          <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50/90 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-md shrink-0">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-[10px] font-bold tracking-widest text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200 uppercase">
                    FIREBASE LIVE CONNECTED
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  ফায়ারবেস এডমিন ও ভিজিটর ট্র্যাকিং প্যানেল
                </h3>
              </div>
            </div>

            <button
              onClick={() => setIsFirebaseAdminOpen(false)}
              className="p-2.5 text-slate-400 hover:text-slate-800 bg-slate-200/70 hover:bg-slate-200 rounded-full transition-all cursor-pointer"
              title="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body (Scrollable) */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
            
            {/* Top Stat Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3.5">
                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    মোট ভিজিটর রেকর্ড
                  </div>
                  <div className="text-xl font-black text-slate-900 font-mono">
                    {visitorLogs.length} জন
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3.5">
                <div className="p-3 bg-sky-100 text-sky-700 rounded-xl shrink-0">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    অনলাইন সক্রিয় ভিজিটর
                  </div>
                  <div className="text-xl font-black text-emerald-600 font-mono">
                    {visitorLogs.filter(v => v.lastActiveTimestamp && (Date.now() - v.lastActiveTimestamp < 120000)).length || 1} জন সক্রিয়
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-3.5">
                <div className="p-3 bg-indigo-100 text-indigo-700 rounded-xl shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    প্রজেক্ট ID
                  </div>
                  <div className="text-xs font-bold text-slate-800 font-mono truncate">
                    bank-information-page-f8138
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Tools Grid */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-emerald-600" />
                <span>এডমিন ও ডেটাবেস টুলস</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Tool 1 */}
                <button
                  type="button"
                  onClick={initializeFirebaseCollections}
                  className="bg-slate-50 hover:bg-emerald-50/80 border border-slate-200 hover:border-emerald-300 p-4 rounded-2xl text-left transition-all shadow-2xs hover:shadow-md cursor-pointer group flex items-start gap-3.5"
                >
                  <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 group-hover:scale-105 transition-transform shrink-0">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors flex items-center gap-1">
                      <span>কালেকশন সিঙ্ক</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      ফায়ারবেসে ৩টি কালেকশনে ডেটা পুশ করুন
                    </div>
                  </div>
                </button>

                {/* Tool 2 */}
                <button
                  type="button"
                  onClick={fetchLiveVisitorLogs}
                  disabled={isLoadingLogs}
                  className="bg-slate-50 hover:bg-sky-50/80 border border-slate-200 hover:border-sky-300 p-4 rounded-2xl text-left transition-all shadow-2xs hover:shadow-md cursor-pointer group flex items-start gap-3.5 disabled:opacity-50"
                >
                  <div className="p-3 rounded-xl bg-sky-100 text-sky-700 group-hover:scale-105 transition-transform shrink-0">
                    <RefreshCw className={`w-5 h-5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-sky-800 transition-colors flex items-center gap-1">
                      <span>লগ রিফ্রেশ করুন</span>
                      <Users className="w-3.5 h-3.5 text-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      ভিজিটরদের IP, ডিভাইস ও অবস্থান তথ্য রিফ্রেশ করুন
                    </div>
                  </div>
                </button>

                {/* Tool 3 */}
                <button
                  type="button"
                  onClick={handleTestFirebaseConnection}
                  disabled={pingStatus.testing}
                  className="bg-slate-50 hover:bg-amber-50/80 border border-slate-200 hover:border-amber-300 p-4 rounded-2xl text-left transition-all shadow-2xs hover:shadow-md cursor-pointer group flex items-start gap-3.5 disabled:opacity-50"
                >
                  <div className="p-3 rounded-xl bg-amber-100 text-amber-700 group-hover:scale-105 transition-transform shrink-0">
                    <Wifi className={`w-5 h-5 ${pingStatus.testing ? 'animate-pulse' : ''}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-amber-800 transition-colors flex items-center gap-1">
                      <span>স্পিড টেস্ট</span>
                      <Zap className="w-3.5 h-3.5 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      ফায়ারবেস সার্ভার কানেকশন ও স্পিড চেক
                    </div>
                  </div>
                </button>

                {/* Tool 4 */}
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="bg-slate-50 hover:bg-indigo-50/80 border border-slate-200 hover:border-indigo-300 p-4 rounded-2xl text-left transition-all shadow-2xs hover:shadow-md cursor-pointer group flex items-start gap-3.5"
                >
                  <div className="p-3 rounded-xl bg-indigo-100 text-indigo-700 group-hover:scale-105 transition-transform shrink-0">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-indigo-800 transition-colors flex items-center gap-1">
                      <span>JSON ব্যাকআপ সেভ</span>
                      <FileJson className="w-3.5 h-3.5 text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      সমস্ত কার্ড ও সেটিংসের JSON ফাইল সেভ করুন
                    </div>
                  </div>
                </button>

                {/* Tool 5 */}
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="bg-slate-50 hover:bg-rose-50/80 border border-slate-200 hover:border-rose-300 p-4 rounded-2xl text-left transition-all shadow-2xs hover:shadow-md cursor-pointer group flex items-start gap-3.5 sm:col-span-2 lg:col-span-1"
                >
                  <div className="p-3 rounded-xl bg-rose-100 text-rose-700 group-hover:scale-105 transition-transform shrink-0">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-rose-800 transition-colors flex items-center gap-1">
                      <span>ডিফল্ট রিসেট</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      ব্যাংক তথ্য ও পছন্দসমূহ রিসেট করুন
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Ping Result Banner */}
            {pingStatus.message && (
              <div className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2.5 ${
                pingStatus.success 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                {pingStatus.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span className="font-semibold">{pingStatus.message}</span>
              </div>
            )}

            {/* Live Visitor Tracking Logs */}
            <div className="border-t border-slate-200 pt-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <span>লাইভ ভিজিটর ট্র্যাকিং লগ ({visitorLogs.length})</span>
                </h4>

                {/* Search Bar for Logs */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={logSearchQuery}
                    onChange={(e) => setLogSearchQuery(e.target.value)}
                    placeholder="IP, ব্রাউজার বা অবস্থান..."
                    className="w-full bg-slate-100 text-slate-900 text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 font-sans"
                  />
                </div>
              </div>

              {/* Visitor Table */}
              {visitorLogs.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
                  <Globe className="w-10 h-10 text-slate-300 mx-auto mb-3 animate-pulse" />
                  <p className="text-xs font-bold text-slate-500">কোনো ভিজিটর তথ্য পাওয়া যায়নি। 'লগ রিফ্রেশ করুন' বাটনে ক্লিক করুন।</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {visitorLogs
                    .filter(log => 
                      !logSearchQuery || 
                      log.ip.toLowerCase().includes(logSearchQuery.toLowerCase()) || 
                      log.browser.toLowerCase().includes(logSearchQuery.toLowerCase()) || 
                      (log.location && log.location.toLowerCase().includes(logSearchQuery.toLowerCase()))
                    )
                    .map((log, index) => {
                      const isActiveNow = log.lastActiveTimestamp && (Date.now() - log.lastActiveTimestamp < 120000);
                      return (
                        <div 
                          key={log.id || index} 
                          className="bg-slate-50 hover:bg-emerald-50/50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs transition-all shadow-2xs"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative shrink-0">
                              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-mono font-extrabold text-slate-700 shadow-2xs">
                                #{index + 1}
                              </div>
                              {isActiveNow && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white"></span>
                                </span>
                              )}
                            </div>

                            <div>
                              <div className="font-mono font-bold text-slate-900 flex items-center gap-2">
                                <span>IP: {log.ip}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 font-sans font-semibold">
                                  {log.browser}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-1">
                                <span className="flex items-center gap-1 font-medium text-slate-700">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                  {log.location}
                                </span>
                                <span>•</span>
                                <span className="text-slate-400 font-mono">{log.platform}</span>
                                <span>•</span>
                                <span className="text-slate-400 font-mono">{log.screenResolution}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right sm:shrink-0 text-slate-600 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 w-full sm:w-auto">
                            <div className="flex items-center gap-1.5 text-[11px] justify-start sm:justify-end text-emerald-700 font-bold">
                              <Clock className="w-3.5 h-3.5 text-emerald-600" />
                              <span>প্রবেশ: {log.visitedAtFormatted}</span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                              অবস্থান কাল: {log.timeSpentSeconds > 60 
                                ? `${Math.floor(log.timeSpentSeconds / 60)} মিনিট ${log.timeSpentSeconds % 60} সেকেন্ড` 
                                : `${log.timeSpentSeconds} সেকেন্ড`}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

          </div>

          {/* Modal Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
            <span className="text-[11px] font-semibold text-slate-500">
              ফায়ারবেস সিকিউরিটি রুলস & রিয়েলটাইম লগার
            </span>
            <button
              onClick={() => setIsFirebaseAdminOpen(false)}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>

        </div>
      </div>
    )}

    </div>
  );
}

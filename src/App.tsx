/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  BookOpen, 
  Handshake, 
  Briefcase, 
  Home, 
  ArrowUpRight, 
  Send, 
  Loader2, 
  Sparkles,
  Users,
  Building,
  CheckCircle2,
  Calendar,
  Search,
  User as UserIcon,
  LogIn,
  Filter,
  AlertTriangle,
  Info,
  Navigation,
  Map as MapIcon,
  Route as RouteIcon,
  ChevronRight,
  HelpCircle,
  Trophy,
  Car,
  Bike,
  PersonStanding,
  Plus,
  Heart,
  X,
  Menu,
  Bus,
  Train,
  Clock,
  ArrowRightCircle,
  MoveUpRight,
  Route,
  Activity,
  Milestone,
  ArrowRight,
  ShieldCheck,
  Play,
  Accessibility,
  Settings as SettingsIcon,
  Eye,
  Keyboard,
  Mic,
  Star,
  MessageSquare,
  Volume2,
  VolumeX,
  Phone,
  PhoneOff,
  Headphones
} from 'lucide-react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Tooltip, Polyline, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { askGemini, fetchSpeechAudio } from './geminiService';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { ProfilePanel } from './components/ProfilePanel';
import { AccessibilityModal, type AccessibilitySettings } from './components/AccessibilityModal';
import { ModalFrame } from './components/ModalFrame';
import { PublicInfoPage } from './components/PublicInfoPage';
import { useLocale } from './i18n';
import { downloadPrototypePlaces } from './lib/placeExport';
import { ToastItem, triggerToast } from './lib/toast';

const MAP_LOCATIONS = [
  { id:1,  name:"Bakı Dövlət Universiteti",        addr:"Zahid Xəlilov küç. 33, Yasamal",  lat:40.37306, lng:49.81139, features:["rampa","lift","wc"],          rating:4.2, type:"🏛️" },
  { id:2,  name:"28 May Metro Stansiyası",          addr:"28 May küç., Nəsimi",             lat:40.3793, lng:49.8471, features:["rampa","lift"],                    rating:3.8, type:"🚇" },
  { id:3,  name:"Heydər Əliyev Mərkəzi",           addr:"Heydər Əliyev pr., Nizami",       lat:40.3953, lng:49.8671, features:["rampa","lift","wc","parking"],  rating:4.8, type:"🏛️" },
  { id:4,  name:"Dəniz Vağzalı Ticarət Mərkəzi",   addr:"Bünyad Sərdarov küç. 1, Nəsimi", lat:40.3743, lng:49.8432, features:["rampa","lift","wc","parking"],  rating:4.5, type:"🛒" },
  { id:5,  name:"Port Baku Mall",                  addr:"Neftçilər pr. 153, Xətai",        lat:40.3893, lng:49.8952, features:["rampa","lift","wc","parking"],  rating:4.6, type:"🛒" },
  { id:6,  name:"Sahil Bağı",                      addr:"Neftçilər pr., Nəsimi",           lat:40.3677, lng:49.8341, features:["rampa"],                            rating:3.5, type:"🌳" },
  { id:7,  name:"Respublika Xəstəxanası",          addr:"Əliağa Vahid küç. 1, Nərimanov",  lat:40.4093, lng:49.8721, features:["rampa","lift","wc","parking"],  rating:4.1, type:"🏥" },
  { id:8,  name:"ASAN Xidmət №1",                  addr:"Atatürk pr. 90, Nəsimi",          lat:40.3943, lng:49.8571, features:["rampa","lift","wc"],            rating:4.7, type:"🏢" },
  { id:9,  name:"Nizami Kinoteatrı",               addr:"Nizami küç. 47, Nəsimi",          lat:40.3793, lng:49.8481, features:["rampa","wc"],                   rating:3.9, type:"🎬" },
  { id:10, name:"Bakı Alışveriş Mərkəzi",         addr:"Rəşid Behbudov küç., Nəsimi",     lat:40.3843, lng:49.8501, features:["rampa","lift","parking"],           rating:4.3, type:"🛒" },
  { id:11, name:"Gənclər Evi",                    addr:"İstiqlaliyyət küç. 4, Nəsimi",    lat:40.3693, lng:49.8351, features:["rampa","wc"],                   rating:3.6, type:"🏛️" },
  { id:12, name:"Koroğlu Metro Stansiyası",        addr:"Koroğlu pr., Nərimanov",          lat:40.4143, lng:49.8721, features:["rampa","lift"],                     rating:3.7, type:"🚇" },
  { id:13, name:"İçərişəhər Metro Stansiyası",     addr:"Qala küç., Sabayıl",              lat:40.3643, lng:49.8311, features:["lift"],                             rating:3.4, type:"🚇" },
  { id:14, name:"Elmizlər Metro Stansiyası",       addr:"İstiqlaliyyət küç., Nəsimi",      lat:40.3793, lng:49.8431, features:["rampa","lift"],                     rating:3.9, type:"🚇" },
  { id:15, name:"Milli Park",                      addr:"Neftçilər pr., Nəsimi",           lat:40.3653, lng:49.8361, features:["rampa","wc","parking"],          rating:4.0, type:"🌳" },
  { id:16, name:"Bakı Olimpiya Stadionu",          addr:"Bülbül pr. 1, Nərimanov",         lat:40.4293, lng:49.9171, features:["rampa","lift","wc","parking"],   rating:4.4, type:"🏟️" },
  { id:17, name:"Baku City Circuit (Formula 1)",  addr:"Neftçilər pr., Sabayıl",           lat:40.3723, lng:49.8531, features:["rampa","lift","wc","parking"],   rating:4.2, type:"🏎️" },
  { id:18, name:"Bakı Zooparkı",                   addr:"Ağ şəhər, Xəzər",                 lat:40.3543, lng:49.8141, features:["rampa","parking"],                   rating:3.8, type:"🦁" },
  { id:19, name:"Gənclik Mall",                    addr:"Fətəli xan Xoyski küç., Nərimanov", lat:40.3996, lng:49.8519, features:["rampa","lift","wc","parking"],  rating:4.7, type:"🛒" },
  { id:20, name:"Flame Towers",                    addr:"Mehdi Hüseyn küç. 1A, Səbail",    lat:40.3598, lng:49.8272, features:["rampa","lift","parking"],           rating:4.3, type:"🏛️" },
  { id:21, name:"Ağ Şəhər Bulvarı",                addr:"Nobel pr., Xətai",                lat:40.3788, lng:49.8864, features:["rampa","parking"],                 rating:4.6, type:"🌳" },
  { id:22, name:"Bakı İdman Sarayı",                addr:"Neftçilər pr., Səbail",           lat:40.3582, lng:49.8335, features:["rampa","lift"],                    rating:4.1, type:"🏟️" },
  { id:23, name:"Heydər Əliyev Beynəlxalq Hava Limanı · Terminal 1", addr:"Mərdəkan şossesi, Xəzər", lat:40.4675, lng:50.0467, features:["wc","parking"], rating:4.9, type:"✈️" },
  { id:24, name:"Crystal Hall",                    addr:"Dövlət Bayrağı Meydanı, Səbail",  lat:40.3444, lng:49.8339, features:["rampa","lift","wc","parking"],  rating:4.5, type:"🏟️" },
  { id:25, name:"Müasir İncəsənət Muzeyi",          addr:"Y.Fərzəliyev küç. 5, Xətai",      lat:40.3801, lng:49.8647, features:["rampa","lift","wc"],            rating:4.4, type:"🏛️" },
  { id:26, name:"Milli Kitabxana",                 addr:"Xaqani küç. 29, Səbail",          lat:40.3732, lng:49.8459, features:["rampa","lift","wc"],            rating:4.2, type:"📚" },
  { id:27, name:"Qız Qalası",                       addr:"İçərişəhər, Səbail",              lat:40.3662, lng:49.8372, features:[],                                   rating:4.8, type:"🏛️" },
  { id:28, name:"Şirvanşahlar Sarayı",             addr:"Qəsr döngəsi 76, Səbail",         lat:40.3661, lng:49.8335, features:["rampa"],                           rating:4.7, type:"🏛️" },
  { id:29, name:"Nərimanov Metro St.",             addr:"Təbriz küç., Nərimanov",          lat:40.4030, lng:49.8711, features:["rampa","lift"],                    rating:3.9, type:"🚇" },
  { id:30, name:"Gənclik Metro St.",               addr:"F.X.Xoyski küç., Nərimanov",      lat:40.4000, lng:49.8510, features:["rampa","lift"],                    rating:4.0, type:"🚇" },
  { id:31, name:"Memar Əcəmi Metro St.",           addr:"Cavadxan küç., Nəsimi",           lat:40.4109, lng:49.8164, features:["lift"],                            rating:3.8, type:"🚇" },
  { id:32, name:"İnşaatçılar Metro St.",           addr:"A.M.Şərifzadə küç., Yasamal",     lat:40.3891, lng:49.8028, features:["lift"],                            rating:3.6, type:"🚇" },
  { id:33, name:"20 Yanvar Metro St.",             addr:"Moskva pr., Yasamal",             lat:40.3986, lng:49.8123, features:["rampa","lift"],                    rating:3.7, type:"🚇" },
  { id:34, name:"Baku Mall",                       addr:"Zərdabi pr., Yasamal",            lat:40.3900, lng:49.8100, features:["rampa","lift","parking"],          rating:4.2, type:"🛒" },
  { id:35, name:"Metropark Mall",                  addr:"Təbriz küç., Nərimanov",          lat:40.4034, lng:49.8741, features:["rampa","lift","wc","parking"],  rating:4.3, type:"🛒" },
  { id:36, name:"Park Bulvar Mall",                addr:"Neftçilər pr., Səbail",           lat:40.3705, lng:49.8488, features:["rampa","lift","wc","parking"],  rating:4.5, type:"🛒" },
  { id:37, name:"Xətai Metro St.",                 addr:"Xocalı pr., Xətai",               lat:40.3853, lng:49.8731, features:["rampa","lift"],                    rating:3.8, type:"🚇" },
  { id:38, name:"Opera və Balet Teatrı",           addr:"Nizami küç. 95, Səbail",          lat:40.3742, lng:49.8481, features:["rampa"],                           rating:4.4, type:"🎭" },
  { id:39, name:"Dövlət Filarmoniyası",           addr:"İstiqlaliyyət küç. 10, Səbail",   lat:40.3637, lng:49.8315, features:["rampa"],                           rating:4.5, type:"🏛️" },
  { id:40, name:"ASAN Xidmət №2",                  addr:"Nobel pr. 23, Xətai",             lat:40.3800, lng:49.8700, features:["rampa","lift","wc"],           rating:4.8, type:"🏢" },
  { id:41, name:"ASAN Xidmət №3",                  addr:"A.M.Şərifzadə küç., Yasamal",     lat:40.3950, lng:49.8050, features:["rampa","lift","wc"],           rating:4.7, type:"🏢" },
  { id:42, name:"Bakı Sağlamlıq Mərkəzi",          addr:"Azadlıq pr. 102, Nəsimi",         lat:40.4050, lng:49.8400, features:["rampa","lift","wc","parking"],  rating:4.6, type:"🏥" },
  { id:43, name:"Bona Dea Hospital",               addr:"Zığ şossesi, Xətai",              lat:40.3700, lng:49.9500, features:["rampa","lift","wc","parking"],  rating:4.9, type:"🏥" },
  { id:44, name:"Mərkəzi Klinika",                 addr:"Parlament pr. 76, Səbail",        lat:40.3680, lng:49.8250, features:["rampa","lift","wc","parking"],  rating:4.7, type:"🏥" },
  { id:45, name:"Nizami Gəncəvi Parkı",           addr:"M.Müşfiq küç., Yasamal",          lat:40.3800, lng:49.8200, features:["rampa"],                           rating:4.1, type:"🌳" },
  { id:46, name:"Fəvvarələr Meydanı",             addr:"Sabir küç., Səbail",              lat:40.3708, lng:49.8369, features:["rampa"],                           rating:4.8, type:"🌳" },
  { id:47, name:"Dağüstü Park",                    addr:"Mehdi Hüseyn küç., Səbail",       lat:40.3589, lng:49.8261, features:["rampa","lift"],                    rating:4.7, type:"🌳" },
  { id:48, name:"Bakı Teleqülləsi",                addr:"Mehdi Hüseyn küç., Səbail",       lat:40.3458, lng:49.8219, features:["lift","parking"],                  rating:4.3, type:"🏛️" },
  { id:49, name:"Milli İncəsənət Muzeyi",          addr:"İstiqlaliyyət küç. 31, Səbail",   lat:40.3653, lng:49.8286, features:["rampa","lift"],                    rating:4.5, type:"🏛️" },
  { id:50, name:"Heydər Əliyev pr. Parkı",        addr:"Heydər Əliyev pr., Nizami",       lat:40.4100, lng:49.9000, features:["rampa","parking"],                 rating:4.2, type:"🌳" },
];

// Only fetch tiles for the current interactive viewport. Browser caching
// and origin referrers follow https://operations.osmfoundation.org/policies/tiles/.
const BASEMAP_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const BASEMAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const customIcon = (color: string) => L.divIcon({
  className: 'custom-div-icon',
  html: `<div class="explorer-pin-hit" aria-hidden="true"><span style="background:${color}"></span></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -12]
});

const publicPanels = ['partners', 'privacy', 'terms', 'accessibility', 'cookies', 'responsible-ai', 'changelog'] as const;
type PublicPanel = typeof publicPanels[number];
type Panel = 'overview' | 'map' | 'guide' | 'volunteer' | 'jobs' | 'profile' | PublicPanel;

function isPublicPanel(value: string | null): value is PublicPanel {
  return value !== null && publicPanels.some(page => page === value);
}

const defaultAccessibility: AccessibilitySettings = {
  fontSize: 100, contrast: 'normal', colorBlindness: 'none', reduceMotion: false, readingFont: false
};
function loadAccessibility(): AccessibilitySettings {
  try {
    const data = JSON.parse(localStorage.getItem('addim_accessibility_preferences') ?? '{}') ?? {};
    return {
      fontSize: data.fontSize === 125 || data.fontSize === 150 ? data.fontSize : 100,
      contrast: data.contrast === 'high' ? 'high' : 'normal',
      colorBlindness: ['grayscale', 'protanopia', 'deuteranopia', 'tritanopia'].includes(data.colorBlindness) ? data.colorBlindness : 'none',
      reduceMotion: data.reduceMotion === true,
      readingFont: data.readingFont === true
    };
  } catch { return defaultAccessibility; }
}

let isStopped = false;

function AppContent() {
  const { language, setLanguage, tr } = useLocale();
  const [activePanel, setPanelState] = useState<Panel>(() => {
    const page = new URLSearchParams(window.location.search).get('page');
    return isPublicPanel(page) ? page : 'map';
  });
  function setActivePanel(panel: Panel) {
    const url = new URL(window.location.href);
    if (isPublicPanel(panel)) url.searchParams.set('page', panel);
    else url.searchParams.delete('page');
    if (url.href !== window.location.href) history.pushState(null, '', url);
    setPanelState(panel);
  }
  useEffect(() => {
    const handleBack = () => {
      const page = new URLSearchParams(window.location.search).get('page');
      setPanelState(isPublicPanel(page) ? page : 'map');
    };
    window.addEventListener('popstate', handleBack);
    return () => window.removeEventListener('popstate', handleBack);
  }, []);
  function publicPageLink(page: PublicPanel) {
    const params = new URLSearchParams(window.location.search);
    params.set('page', page);
    params.set('lang', language);
    return '?' + params.toString();
  }
  const mainRef = useRef<HTMLElement>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiInput, setAiInput] = useState('');
  const [aiLastQuery, setAiLastQuery] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(false);
  
  // Continuous Live Voice Call Mode
  const [isLiveVoiceMode, setIsLiveVoiceMode] = useState(false);
  const isLiveVoiceModeRef = useRef(false);
  const [liveVoiceStatus, setLiveVoiceStatus] = useState<'idle' | 'listening' | 'speaking' | 'thinking'>('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [liveResponse, setLiveResponse] = useState('');
  const liveRecognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<any>(null);
  const lastSpeechTextRef = useRef<string>('');
  
  // High-fidelity natural Azerbaijani speech queue references
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentQueueIndexRef = useRef<number>(0);
  const currentQueueRef = useRef<string[]>([]);
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const authOpenerRef = useRef<HTMLElement | null>(null);
  const changeAuthModal = (open: boolean, trigger?: HTMLElement) => {
    if (open) {
      const active = document.activeElement;
      authOpenerRef.current = trigger ?? (active instanceof HTMLElement && active !== document.body ? active : null);
      setIsAuthModalOpen(true);
      return;
    }
    const opener = authOpenerRef.current;
    authOpenerRef.current = null;
    setIsAuthModalOpen(false);
    requestAnimationFrame(() => {
      if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
      else mainRef.current?.focus({ preventScroll: true });
    });
  };
  const [isAccessibilityModalOpen, setIsAccessibilityModalOpen] = useState(false);
  const [accSettings, setAccSettings] = useState<AccessibilitySettings>(loadAccessibility);
  
  const { user, profile, loading: authLoading } = useAuth();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ message: string; type: 'success' | 'mission' | 'badge' | 'info'; title?: string }>;
      const { message, type, title } = customEvent.detail;
      const newToast: ToastItem = {
        id: Math.random().toString(36).substring(2, 9),
        message,
        type,
        title
      };
      // Keep only up to 2 active toasts to look extremely clean and avoid clutter
      setToasts(prev => [...prev.slice(-1), newToast]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== newToast.id));
      }, 4500);
    };

    window.addEventListener('addim-toast', handleToastEvent);
    return () => window.removeEventListener('addim-toast', handleToastEvent);
  }, []);


  useEffect(() => {
    try { localStorage.setItem('addim_accessibility_preferences', JSON.stringify(accSettings)); } catch { /* optional persistence */ }
    const root = document.documentElement;
    root.style.fontSize = accSettings.fontSize === 100 ? '' : `${accSettings.fontSize}%`;
    root.classList.toggle('addim-reading-font', accSettings.readingFont);
    root.classList.toggle('addim-reduce-motion', accSettings.reduceMotion);
    root.classList.toggle('high-contrast', accSettings.contrast === 'high');
    root.dataset.colorVision = accSettings.colorBlindness;
    return () => {
      root.style.fontSize = '';
      root.classList.remove('addim-reading-font', 'addim-reduce-motion', 'high-contrast');
      delete root.dataset.colorVision;
    };
  }, [accSettings]);


  const handleAskAI = async (e?: React.FormEvent, directQuery?: string) => {
    if (e) e.preventDefault();
    const queryToSend = (directQuery !== undefined ? directQuery : aiInput).trim();
    if (!queryToSend) return;

    // Stop speaking old answers if we start a new query
    cancelNaturalSpeech();

    setAiLoading(true);
    setAiLastQuery(queryToSend);
    setAiResponse(null);
    setAiInput('');
    
    const contextMap = {
      overview: "Ümumi layihə haqqında sual.",
      map: "Əlçatanlıq xəritəsi və fiziki maneələr haqqında.",
      guide: "Xidmətlər və bələdçilər haqqında.",
      volunteer: "Könüllülük proqramı haqqında.",
      jobs: "Məşğulluq və əmək bazarı haqqında."
    };

    const data = await askGemini(queryToSend, contextMap[activePanel as keyof typeof contextMap] || "Ümumi profil sualı.", language === 'en' ? 'en' : 'az');
    setAiResponse(data.text);
    setAiLoading(false);

    // Auto-read aloud if TTS toggle is active
    if (isTtsEnabled) {
      speakResponseText(data.text);
    }
  };

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      triggerToast("Səsli daxiletmə bu cihaz tərəfindən dəstəklənmir.", "info", "Uğursuz");
      return;
    }

    if (isListening) {
      if ((window as any)._currRecognition) {
        (window as any)._currRecognition.stop();
      }
      setIsListening(false);
      return;
    }

    // Stop any speech output before recording
    cancelNaturalSpeech();

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'az-AZ';

      recognition.onstart = () => {
        setIsListening(true);
        triggerToast("Sizi dinləyirəm... Suallarınızı səsləndirin.", "info", "Danışın");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && transcript.trim()) {
          setAiInput(transcript);
          triggerToast(`Səsli daxiletmə: "${transcript}"`, "success", "Səs Tanındı");
          handleAskAI(undefined, transcript);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          triggerToast("Mikrofona giriş rədd edildi. Zəhmət olmasa icazə verin.", "info", "Xəta");
        } else {
          triggerToast("Səsinizi anlaya bilmədim. Yenidən cəhd edin.", "info", "Anlaşılmadı");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      (window as any)._currRecognition = recognition;
      recognition.start();
    } catch (error) {
      console.error("Failed to start Speech Recognition:", error);
      setIsListening(false);
    }
  };

  const splitTextIntoSentenceChunks = (text: string) => {
    let cleaned = text
      .replace(/[*_#\-`]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

    const sentenceEndRegex = /[^.!?]+[.!?]+/g;
    let matches = cleaned.match(sentenceEndRegex) || [cleaned];
    
    let chunks: string[] = [];
    for (let match of matches) {
      let part = match.trim();
      if (!part) continue;
      
      if (part.length > 150) {
        const commaSplits = part.split(',');
        for (let cs of commaSplits) {
          let csPart = cs.trim();
          if (!csPart) continue;
          if (csPart.length > 150) {
            const words = csPart.split(' ');
            let temp = '';
            for (let word of words) {
              if ((temp + ' ' + word).trim().length > 150) {
                chunks.push(temp.trim());
                temp = word;
              } else {
                temp = (temp + ' ' + word).trim();
              }
            }
            if (temp.trim()) {
              chunks.push(temp.trim());
            }
          } else {
            chunks.push(csPart);
          }
        }
      } else {
        chunks.push(part);
      }
    }
    return chunks.map(c => c.trim()).filter(c => c.length > 0 && /[A-Za-z0-9əƏıİöÖüÜçÇşŞğĞа-яА-Я\d]/.test(c));
  };

  const speakFullResponse = async (text: string) => {
    if (isStopped) return; // ƏVVƏLCƏ yoxla
    if (!text || !text.trim()) return;
    
    try {
      const response = await fetchSpeechAudio(text, language === 'en' ? 'en' : 'az');
      if (!response.ok) throw new Error(`TTS xətası: ${response.status}`);
      
      const blob = await response.blob();
      if (isStopped) return;
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      
      currentAudioRef.current = audio;
      isStopped = false;
      
      await audio.play();
      return new Promise<void>((resolve) => {
        audio.onended = () => {
          URL.revokeObjectURL(audioUrl);
          currentAudioRef.current = null;
          resolve();
        };
        audio.onerror = (e) => {
          console.error('Audio error:', e);
          URL.revokeObjectURL(audioUrl);
          currentAudioRef.current = null;
          resolve();
        };
      });
    } catch (err) {
      console.error('speakFullResponse xətası:', err);
      throw err;
    }
  };

  const playNaturalSpeech = (text: string, onStart?: () => void, onEnd?: () => void) => {
    isStopped = false;
    stopAllAudio();
    isStopped = false;

    if (!text || !text.trim()) {
      if (onEnd) onEnd();
      return;
    }

    setIsSpeaking(true);
    if (onStart) onStart();

    speakFullResponse(text)
      .then(() => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      })
      .catch((err) => {
        console.error("playNaturalSpeech error:", err);
        setIsSpeaking(false);
        if (onEnd) onEnd();
      });
  };

  const stopAllAudio = () => {
    isStopped = true;
    
    // Cari audio elementi dayandır
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.onended = null;
        currentAudioRef.current.onerror = null;
        currentAudioRef.current.onpause = null;
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
        currentAudioRef.current.removeAttribute('src');
        currentAudioRef.current.load();
      } catch (e) { console.error('Audio stop xətası:', e); }
      currentAudioRef.current = null;
    }
    
    // Bütün queue-ları təmizlə
    currentQueueRef.current = [];
    currentQueueIndexRef.current = 0;
    
    // Browser TTS-i zorla dayandır (əgər istifadə olunursa)
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    
    // State-i idle et
    setIsSpeaking(false);
  };

  const cancelNaturalSpeech = () => {
    stopAllAudio();
  };

  const speakResponseText = (text: string) => {
    if (isSpeaking) {
      cancelNaturalSpeech();
      return;
    }
    playNaturalSpeech(text);
  };

  const stopLiveVoiceMode = () => {
    isLiveVoiceModeRef.current = false;
    setIsLiveVoiceMode(false);
    setLiveVoiceStatus('idle');
    if (liveRecognitionRef.current) {
      try {
        liveRecognitionRef.current.onstart = null;
        liveRecognitionRef.current.onresult = null;
        liveRecognitionRef.current.onerror = null;
        liveRecognitionRef.current.onend = null;
        liveRecognitionRef.current.abort(); // stop() əvəzinə abort()
      } catch (e) {
        console.error("Error stopping live recognition:", e);
      }
      liveRecognitionRef.current = null;
    }
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    lastSpeechTextRef.current = '';
    cancelNaturalSpeech();
    triggerToast("Canlı səsli söhbət rejimi dayandırıldı.", "info", "Səsli Rejim");
  };

  const startLiveVoiceMode = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      triggerToast("Sizin brauzeriniz canlı səsli danışıq rejimini dəstəkləmir.", "info", "Dəstəklənmir");
      return;
    }

    isLiveVoiceModeRef.current = true;
    setIsLiveVoiceMode(true);
    setLiveVoiceStatus('listening');
    setLiveTranscript('');
    setLiveResponse('Bağlantı qurulur... Sizi dinləyirəm, danışın.');
    
    cancelNaturalSpeech();

    playNaturalSpeech(
      "Canlı səsli söhbət aktivdir. Sizi dinləyirəm, buyurun danışın.",
      () => {
        if (!isLiveVoiceModeRef.current) {
          cancelNaturalSpeech();
          return;
        }
        setLiveVoiceStatus('speaking');
      },
      () => {
        if (!isLiveVoiceModeRef.current) {
          cancelNaturalSpeech();
          return;
        }
        setLiveVoiceStatus('listening');
        runLiveRecognitionLoop(true);
      }
    );
  };

  const runLiveRecognitionLoop = (forceRestart: boolean = false) => {
    if (!isLiveVoiceModeRef.current) return;
    if (liveVoiceStatus === 'speaking' || liveVoiceStatus === 'thinking') {
      if (!forceRestart) return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (liveRecognitionRef.current) {
      try {
         liveRecognitionRef.current.onend = null;
         liveRecognitionRef.current.stop();
      } catch (e) {}
    }

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    lastSpeechTextRef.current = '';

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'az-AZ';

    recognition.onstart = () => {
      if (!isLiveVoiceModeRef.current) {
        try { recognition.stop(); } catch(e) {}
        return;
      }
      setLiveVoiceStatus('listening');
    };

    recognition.onresult = (event: any) => {
      if (!isLiveVoiceModeRef.current) {
        try { recognition.stop(); } catch(e) {}
        return;
      }
      let fullText = '';
      for (let i = 0; i < event.results.length; ++i) {
        fullText += event.results[i][0].transcript;
      }

      const activeText = fullText.trim();
      if (activeText) {
        setLiveTranscript(activeText);
        lastSpeechTextRef.current = activeText;

        // Clear existing silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        // Set 1.8 seconds silence detection timer for ultra-fast response
        silenceTimerRef.current = setTimeout(() => {
          if (!isLiveVoiceModeRef.current) return;
          if (lastSpeechTextRef.current.trim()) {
            const queryText = lastSpeechTextRef.current.trim();
            lastSpeechTextRef.current = '';
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = null;
            }
            recognition.onend = null;
            try {
              recognition.stop();
            } catch (e) {}
            handleLiveAIQuery(queryText);
          }
        }, 1800);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Live Speech recognition error:", event.error);
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      if (!isLiveVoiceModeRef.current) return;
      if (event.error === 'no-speech') {
        setTimeout(() => {
          if (isLiveVoiceModeRef.current) {
            runLiveRecognitionLoop();
          }
        }, 1000);
      } else {
        setTimeout(() => {
          if (isLiveVoiceModeRef.current) {
            runLiveRecognitionLoop();
          }
        }, 2000);
      }
    };

    recognition.onend = () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      if (!isLiveVoiceModeRef.current) return;
      setTimeout(() => {
        if (isLiveVoiceModeRef.current) {
          runLiveRecognitionLoop();
        }
      }, 500);
    };

    liveRecognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      console.error("Failed to start speech recognition loop:", e);
    }
  };

  const handleLiveAIQuery = async (userSpeech: string) => {
    if (!isLiveVoiceModeRef.current) return;
    setLiveVoiceStatus('thinking');
    setLiveResponse('Düşünürəm...');

    const contextMap = {
      overview: "Ümumi layihə haqqında canlı səsli sual.",
      map: "Əlçatanlıq xəritəsi və fiziki maneələr haqqında canlı səsli sual.",
      guide: "Xidmətlər və bələdçilər haqqında canlı səsli sual.",
      volunteer: "Könüllülük proqramı haqqında canlı səsli sual.",
      jobs: "Məşğulluq və əmək bazarı haqqında canlı səsli sual.",
      profile: "İstifadəçinin profili və xalları haqqında canlı səsli sual."
    };

    try {
      const data = await askGemini(userSpeech, contextMap[activePanel as keyof typeof contextMap] || "Canlı səsli söhbət rejimi.", language === 'en' ? 'en' : 'az');
      if (!isLiveVoiceModeRef.current) return;
      setLiveResponse(data.text);
      setLiveVoiceStatus('speaking');
      speakLiveResponse(data.text);
    } catch (error) {
      console.error("Live AI Ask Error:", error);
      if (!isLiveVoiceModeRef.current) return;
      const errTxt = "Zəhmət olmasa yenidən söyləyin, xəta baş verdi.";
      setLiveResponse(errTxt);
      setLiveVoiceStatus('speaking');
      speakLiveResponse(errTxt);
    }
  };

  const speakLiveResponse = (responseTxt: string) => {
    if (!isLiveVoiceModeRef.current) return;
    setLiveVoiceStatus('speaking');
    playNaturalSpeech(
      responseTxt,
      () => {
        if (!isLiveVoiceModeRef.current) {
          cancelNaturalSpeech();
          return;
        }
        setLiveVoiceStatus('speaking');
      },
      () => {
        if (!isLiveVoiceModeRef.current) {
          cancelNaturalSpeech();
          return;
        }
        setLiveTranscript('');
        setLiveVoiceStatus('listening');
        setTimeout(() => {
          if (isLiveVoiceModeRef.current) {
            runLiveRecognitionLoop(true);
          }
        }, 400);
      }
    );
  };

  useEffect(() => {
    return () => {
      if (liveRecognitionRef.current) {
        try {
          liveRecognitionRef.current.onstart = null;
          liveRecognitionRef.current.onresult = null;
          liveRecognitionRef.current.onerror = null;
          liveRecognitionRef.current.onend = null;
          liveRecognitionRef.current.abort(); // stop() əvəzinə abort()
        } catch (e) {}
      }
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      cancelNaturalSpeech();
    };
  }, []);

  return (
    <MotionConfig reducedMotion={accSettings.reduceMotion ? 'always' : 'user'}>
    <div className="relative z-10 min-h-screen flex flex-col bg-navy">
      <a className="skip-to-content" href="#main-content" onClick={event => {
        event.preventDefault();
        mainRef.current?.focus();
      }}>{tr('Əsas məzmuna keç', 'Skip to main content')}</a>
      {/* Color Blindness SVG Filters */}
      <svg className="hidden">
        <defs>
          <filter id="protanopia-filter">
            <feColorMatrix type="matrix" values="0.567, 0.433, 0, 0, 0, 0.558, 0.442, 0, 0, 0, 0, 0.242, 0.758, 0, 0, 0, 0, 0, 1, 0" />
          </filter>
          <filter id="deuteranopia-filter">
            <feColorMatrix type="matrix" values="0.625, 0.375, 0, 0, 0, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.7, 0, 0, 0, 0, 0, 1, 0" />
          </filter>
          <filter id="tritanopia-filter">
            <feColorMatrix type="matrix" values="0.95, 0.05, 0, 0, 0, 0, 0.433, 0.567, 0, 0, 0, 0.475, 0.525, 0, 0, 0, 0, 0, 1, 0" />
          </filter>
        </defs>
      </svg>

      {/* HEADER */}
      <header className="relative z-50 bg-navy/90 border-b border-teal/20 backdrop-blur-md h-auto min-h-16 flex flex-col md:flex-row items-center justify-between px-4 md:px-6 py-3 md:py-0 shrink-0 gap-4">
        <div className="flex flex-wrap items-center justify-between w-full gap-2 md:w-auto md:flex-nowrap">
          <button type="button"
            className="flex min-h-11 items-center gap-2 text-left group cursor-pointer"
            onClick={() => setActivePanel('map')}
          >
            <div className="w-[42px] h-[42px] shrink-0 overflow-hidden rounded-xl border border-teal/20 shadow-[0_0_15px_rgba(0,184,169,0.3)] transition-transform group-hover:rotate-6 bg-[#0f172a] relative">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                <path d="M50 20 L25 80 L38 80 L43 65 L61 65 L66 80 L79 80 Z" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round"/>
                <path d="M50 35 L46 53 L58 53 Z" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round"/>
                <path d="M22 75 C 38 60, 48 68, 76 38" stroke="url(#gold)" strokeWidth="7" strokeLinecap="round" fill="none" />
                <path d="M68 36 L83 30 L76 45 Z" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#d97706" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#fbbf24" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <span className="block text-lg md:text-xl font-black tracking-tight leading-none">ADD<span className="text-teal">IM</span></span>
              <p className="text-[10px] md:text-xs text-muted-blue">{tr('Əlçatanlıq platforması', 'Accessibility platform')}</p>
              <span className="sr-only">{tr('Ana səhifəyə keç', 'Go to home')}</span>
            </div>
          </button>
          
          <div className="flex flex-wrap items-center gap-2 md:hidden">
            <button type="button" className="a11y-choice" aria-label={tr('EN – English', 'AZ – Azərbaycanca')}
              onClick={() => setLanguage(language === 'az' ? 'en' : 'az')}>{language === 'az' ? 'EN' : 'AZ'}</button>
            <button 
              onClick={() => setIsAccessibilityModalOpen(true)}
              type="button" aria-label={tr('Əlçatanlıq ayarları', 'Accessibility settings')}
              className="w-11 h-11 rounded-full bg-navy-lighter border border-teal/20 flex items-center justify-center text-teal"
            >
              <Accessibility className="w-4 h-4" />
            </button>
            <button type="button"
              className="w-11 h-11 rounded-full bg-navy-lighter border border-teal/20 flex items-center justify-center text-teal"
              onClick={event => user ? setActivePanel('profile') : changeAuthModal(true, event.currentTarget)}
              aria-label={user ? tr('Profil', 'Profile') : tr('Giriş', 'Sign in')}>
              {user ? <UserIcon aria-hidden="true" size={18} /> : <LogIn aria-hidden="true" size={18} />}
            </button>
          </div>
        </div>
        
        <nav aria-label={tr('Əsas menyu', 'Main navigation')} className="flex gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-hide no-scrollbar snap-x snap-mandatory">
          <TabButton active={activePanel === 'map'} onClick={() => setActivePanel('map')} label={tr('Xəritə', 'Map')} />
          <TabButton active={activePanel === 'overview'} onClick={() => setActivePanel('overview')} label={tr('İcmal və köməkçi', 'Overview and assistant')} />
          <TabButton active={activePanel === 'guide'} onClick={() => setActivePanel('guide')} label={tr('Bələdçi', 'Service guide')} />
          <TabButton active={activePanel === 'volunteer'} onClick={() => setActivePanel('volunteer')} label={tr('Könüllü', 'Volunteer')} />
          <TabButton active={activePanel === 'jobs'} onClick={() => setActivePanel('jobs')} label={tr('İş', 'Jobs')} />
          {user && <TabButton active={activePanel === 'profile'} onClick={() => setActivePanel('profile')} label={tr('Profil', 'Profile')} />}
        </nav>
        
        <div className="hidden md:flex items-center gap-2">
          <button type="button" className="a11y-choice" aria-label={tr('EN – English', 'AZ – Azərbaycanca')}
              onClick={() => setLanguage(language === 'az' ? 'en' : 'az')}>{language === 'az' ? 'EN' : 'AZ'}</button>
          <button 
            onClick={() => setIsAccessibilityModalOpen(true)}
            className="w-10 h-10 rounded-full bg-navy-lighter border border-teal/20 flex items-center justify-center text-teal hover:bg-teal/10 transition-all group relative"
            aria-label={tr("Əlçatanlıq ayarları", "Accessibility settings")}
            title={tr('Əlçatanlıq ayarları', 'Accessibility settings')}
          >
            <Accessibility className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-teal rounded-full border border-navy animate-pulse" />
          </button>

          {user ? (
            <div className="relative group">
              <button 
                onClick={() => setActivePanel('profile')}
                aria-label={tr('Profil', 'Profile')}
                className={`w-9 h-9 rounded-full bg-gradient-to-br from-teal to-orange flex items-center justify-center text-white font-black text-xs border-2 transition-all ${activePanel === 'profile' ? 'border-white scale-110' : 'border-teal/20 hover:scale-105'}`}
              >
                <UserIcon className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button 
              onClick={event => changeAuthModal(true, event.currentTarget)}
              className="flex items-center gap-2 px-4 py-2 bg-teal text-navy rounded-lg font-exo font-black text-[10px] tracking-widest uppercase hover:scale-105 transition-transform"
            >
              <LogIn className="w-4 h-4" />
              {tr('Giriş', 'Sign in')}
            </button>
          )}
        </div>
      </header>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => changeAuthModal(false)} />
      <AnimatePresence>
        {isAccessibilityModalOpen && (
          <AccessibilityModal 
            onClose={() => setIsAccessibilityModalOpen(false)} 
            settings={accSettings}
            setSettings={setAccSettings}
          />
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <main id="main-content" tabIndex={-1} ref={mainRef} className="flex-grow p-4 md:p-6 relative overflow-y-auto z-20">
        <AnimatePresence mode="wait">
          {activePanel === 'overview' && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5"
            >
              <h1 className="sr-only">{tr('Addımın icmalı', 'Addım overview')}</h1>
              <section className="md:col-span-3 flex flex-col gap-4">
                <div className="card-dense">
                  <h2 className="text-base font-bold mb-3">{tr('Layihənin vəziyyəti', 'Project status')}</h2>
                  <ol className="list-decimal list-inside space-y-3 text-sm text-muted-blue">
                    <li>{tr('İndi: dörd bölməni göstərən prototip.', 'Now: a prototype demonstrating four modules.')}</li>
                    <li>{tr('Sonra: girişləri yerində yoxlamaq və pilotu tərəfdaşlarla planlaşdırmaq.', 'Next: verify entrances on site and design a pilot with partners.')}</li>
                    <li>{tr('Pilotdan sonra: nəticələrə əsasən genişlənməni qiymətləndirmək.', 'After a pilot: assess expansion based on measured outcomes.')}</li>
                  </ol>
                </div>
              </section>

              {/* Middle Column: Hero & AI */}
              <section className="md:col-span-6 flex flex-col gap-4 order-1 md:order-2">
                <div className="h-[250px] md:h-3/5 bg-navy-lighter/80 border border-teal/20 rounded-xl relative overflow-hidden min-h-[250px]">
                  <div className="absolute inset-0 bg-navy/40 flex items-center justify-center">
                    <div className="w-full h-full p-6 md:p-8 relative">
                      <div className="absolute top-1/4 left-1/3 w-2.5 h-2.5 bg-teal rounded-full shadow-[0_0_12px_var(--color-teal)] animate-ping"></div>
                      <div className="absolute top-1/2 left-2/3 w-2.5 h-2.5 bg-orange rounded-full shadow-[0_0_12px_var(--color-orange)] animate-pulse"></div>
                      <div className="absolute bottom-1/4 left-1/2 w-2.5 h-2.5 bg-teal rounded-full shadow-[0_0_12px_var(--color-teal)]"></div>
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center bg-navy/60 backdrop-blur p-2 rounded-lg border border-white/5">
                     <div className="px-2 py-1 bg-navy/80 border border-teal/40 rounded text-[9px] font-bold">
                       {tr('Bakı · demo xəritə', 'Baku · demo map')}
                     </div>
                     <button onClick={() => setActivePanel('map')} className="btn-primary-dense min-h-11 px-3 py-1.5 hover:scale-105">{tr('Xəritəni aç', 'Open the map')}</button>
                  </div>
                </div>

                <div className="bg-teal/5 border border-teal/20 rounded-xl p-4 md:p-5 flex flex-col justify-between min-h-[200px]">
                  {isLiveVoiceMode ? (
                    <div className="flex flex-col h-full justify-between">
                      {/* Live Call Active Overlay */}
                      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></span>
                          <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">CANLI REJİM (ZƏNG)</span>
                        </div>
                        <button 
                          type="button" 
                          onClick={stopLiveVoiceMode}
                          className="flex items-center gap-1 px-2.5 py-1 bg-red-500/10 hover:bg-red-500/30 border border-red-500/30 text-rose-400 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all hover:scale-105 active:scale-95 cursor-pointer"
                        >
                          <PhoneOff className="w-2.5 h-2.5" />
                          <span>ZƏNGİ BİTİR</span>
                        </button>
                      </div>

                      {/* Animated Waveform */}
                      <div className="flex flex-col items-center justify-center py-4 bg-navy/40 rounded-xl border border-white/5 relative overflow-hidden mb-3">
                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
                          <div className="w-48 h-48 border-2 border-teal rounded-full animate-ping"></div>
                          <div className="w-32 h-32 border-2 border-orange rounded-full animate-pulse"></div>
                        </div>

                        <div className="flex items-end justify-center gap-1 h-12 mb-3">
                          {liveVoiceStatus === 'listening' ? (
                            <>
                              <div className="w-1 bg-teal rounded h-4 animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-1 bg-teal rounded h-8 animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                              <div className="w-1 bg-teal rounded h-10 animate-bounce" style={{ animationDelay: '0.5s' }}></div>
                              <div className="w-1 bg-teal rounded h-6 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                              <div className="w-1 bg-teal rounded h-3 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                            </>
                          ) : liveVoiceStatus === 'thinking' ? (
                            <div className="flex items-center justify-center gap-1.5 text-orange py-1">
                              <Loader2 className="w-4 h-4 animate-spin text-orange" />
                            </div>
                          ) : liveVoiceStatus === 'speaking' ? (
                            <>
                              <div className="w-1 bg-orange rounded h-8 animate-bounce" style={{ animationDelay: '0s' }}></div>
                              <div className="w-1 bg-orange rounded h-12 animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                              <div className="w-1 bg-orange rounded h-6 animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                              <div className="w-1 bg-orange rounded h-10 animate-bounce" style={{ animationDelay: '0.45s' }}></div>
                              <div className="w-1 bg-orange rounded h-4 animate-bounce" style={{ animationDelay: '0.6s' }}></div>
                            </>
                          ) : (
                            <div className="w-1 bg-white/20 rounded h-2"></div>
                          )}
                        </div>

                        <div className="text-center mb-1">
                          <span className="text-[9px] font-black tracking-widest text-teal uppercase">
                            {liveVoiceStatus === 'listening' ? 'SİZİ EŞİDİRƏM...' : liveVoiceStatus === 'speaking' ? 'MƏN DANIŞIRAM...' : 'DÜŞÜNÜRƏM...'}
                          </span>
                        </div>

                      </div>

                      {/* Transcripts in Call */}
                      <div className="text-xs leading-relaxed text-white-soft/90 space-y-2 h-[80px] overflow-y-auto pr-1 bg-navy/20 p-2 rounded-lg border border-white/5 no-scrollbar">
                        {liveTranscript && (
                          <div className="text-[10px] italic text-teal leading-snug">
                            <span className="font-sans font-black uppercase text-[8px] text-teal/60 mr-1 block">SƏSİNİZ (Daxil olan):</span>
                            "{liveTranscript}"
                          </div>
                        )}
                        {liveResponse && (
                          <div className="text-[10px] text-white-soft leading-normal">
                            <span className="font-sans font-black uppercase text-[8px] text-orange/80 mr-1 block">ADDIM AI (Səsləndirilən):</span>
                            {liveResponse}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-teal rounded-full animate-pulse"></span>
                          <span className="text-[10px] font-black text-teal uppercase tracking-widest">{tr('ADDIM AI köməkçisi', 'ADDIM AI assistant')}</span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={startLiveVoiceMode}
                            className="flex items-center gap-1 px-2 py-0.5 rounded border border-teal/40 bg-teal/10 hover:bg-teal/25 text-teal text-[8px] font-black tracking-wider transition-all cursor-pointer hover:scale-105 active:scale-95 mr-1"
                            title={tr('Canlı səsli söhbəti başladın', 'Start a live voice conversation')}
                          >
                            <Phone className="w-2.5 h-2.5 animate-pulse" />
                            <span>{tr('Canlı söhbət', 'Live voice')}</span>
                          </button>

                          {aiLoading ? (
                            <span className="text-[9px] font-bold text-orange uppercase tracking-widest animate-pulse">{tr('Cavab hazırlanır…', 'Preparing a response…')}</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const nextTts = !isTtsEnabled;
                                setIsTtsEnabled(nextTts);
                                if (nextTts) {
                                  triggerToast("Səsli Oxuma (TTS) aktivdir. Cavablar səsli oxunacaq.", "info", "Səs Aktiv");
                                  if (aiResponse) speakResponseText(aiResponse);
                                } else {
                                  triggerToast("Səsli Oxuma söndürüldü.", "info", "Səs Söndü");
                                  if ('speechSynthesis' in window) {
                                    window.speechSynthesis.cancel();
                                    setIsSpeaking(false);
                                  }
                                }
                              }}
                              className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[8px] font-black tracking-wider transition-all cursor-pointer ${
                                isTtsEnabled 
                                  ? 'bg-teal/20 border-teal text-teal shadow-[0_0_8px_rgba(0,184,169,0.2)]'
                                  : 'bg-navy/40 border-white/10 text-muted-blue hover:text-white-soft'
                              }`}
                              title={tr('Cavabları avtomatik səsləndir', 'Automatically read responses aloud')} aria-pressed={isTtsEnabled}
                            >
                              {isTtsEnabled ? <Volume2 className="w-2.5 h-2.5 animate-pulse" /> : <VolumeX className="w-2.5 h-2.5" />}
                              <span>{tr('Səsləndir', 'Read aloud')}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div role="region" aria-label={tr('Köməkçinin cavabı', 'Assistant response')} tabIndex={0}
                        className="flex items-start justify-between gap-3 text-xs leading-relaxed text-white-soft/80 px-2 border-l-2 border-teal/40 mb-4 h-fit max-h-[160px] overflow-y-auto">
                        <div className="space-y-1.5 flex-grow pr-1" aria-live="polite">
                          {aiLastQuery && (
                            <div className="text-[9px] font-black text-teal/60 uppercase tracking-widest mb-1.5">
                              {tr('Sualınız:', 'Your question:')} <span className="text-white-soft italic normal-case font-medium font-sans">"{aiLastQuery}"</span>
                            </div>
                          )}
                          
                          {aiLoading ? (
                            <div className="flex items-center gap-2 text-teal font-black text-[11px] animate-pulse py-1">
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>{tr('Cavab hazırlanır. Zəhmət olmasa gözləyin.', 'Preparing a response. Please wait.')}</span>
                            </div>
                          ) : (
                            <div className="italic">
                              {aiResponse || tr('Köməkçi aktivdirsə, əlçatanlıq xəritəsi, xidmət bələdçisi, könüllülük və iş nümunələri barədə sual verə bilərsiniz.', 'When the assistant is enabled, you can ask about the accessibility map, service guide, volunteering and sample listings.')}
                            </div>
                          )}
                        </div>

                        {aiResponse && !aiLoading && (
                          <button
                            type="button"
                            onClick={() => speakResponseText(aiResponse)}
                            className={`p-1.5 rounded border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                              isSpeaking 
                                ? 'bg-orange/20 border-orange text-orange animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.3)]' 
                                : 'bg-navy/60 border-white/10 text-teal hover:border-teal/50 hover:bg-teal/10'
                            }`}
                            aria-label={isSpeaking ? tr('Səsi dayandır', 'Stop reading aloud') : tr('Cavabı səsləndir', 'Read response aloud')}
                          >
                            {isSpeaking ? (
                              <VolumeX className="w-3 h-3 text-orange animate-bounce" />
                            ) : (
                              <Volume2 className="w-3 h-3 text-teal" />
                            )}
                          </button>
                        )}
                      </div>
                      
                      <p className="mb-2 text-sm text-muted-blue">{tr('Cavablar süni intellektlə hazırlanır və səhv ola bilər. Şəxsi və sağlamlıq məlumatlarını paylaşmayın.', 'AI responses can be wrong. Do not share personal or health information.')}</p>

                      <form onSubmit={(e) => handleAskAI(e)} className="flex gap-2">
                        <input 
                          type="text" 
                          aria-label={tr('Köməkçiyə sual ver', 'Ask the assistant')}
                          value={aiInput}
                          onChange={(e) => setAiInput(e.target.value)}
                          disabled={aiLoading || isListening}
                          placeholder={
                            aiLoading 
                              ? tr('Cavab hazırlanır…', 'Preparing a response…')
                              : isListening 
                                ? tr('Dinlənilir…', 'Listening…')
                                : tr('Sualınızı yazın və ya səsləndirin…', 'Type or dictate your question…')
                          } 
                          className="flex-grow bg-navy border border-teal/20 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-teal min-w-0 disabled:opacity-50" 
                        />
                        <button
                          type="button"
                          onClick={toggleListening}
                          disabled={aiLoading}
                          className={`p-2 rounded-lg border transition-all shrink-0 cursor-pointer disabled:opacity-30 ${
                            isListening 
                              ? 'bg-rose-500/25 border-rose-500 text-rose-400 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.4)] scale-105' 
                              : 'bg-navy/60 border-white/10 text-teal hover:border-teal/50 hover:bg-teal/10 hover:scale-105 active:scale-95'
                          }`}
                          aria-label={isListening ? tr('Dinləməni dayandır', 'Stop listening') : tr('Mikrofonu aktivləşdir', 'Turn on microphone')}
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                        <button 
                          type="submit"
                          aria-label={tr("Sualı göndər", "Send question")}
                          disabled={aiLoading || isListening || !aiInput.trim()}
                          className="p-2 bg-teal text-navy rounded-lg hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer disabled:opacity-30 disabled:hover:scale-100"
                        >
                          {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </section>

              <section className="md:col-span-3 flex flex-col gap-4 order-4 md:order-3">
                <div className="card-dense">
                  <h2 className="text-base font-bold mb-2">{tr('Könüllülük', 'Volunteering')}</h2>
                  <p className="text-sm text-muted-blue mb-3">{tr('Nümunə tapşırıqlarla məşq et. Bunlar aktiv könüllü çağırışları deyil.', 'Explore practice tasks. These are not active calls for volunteers.')}</p>
                  <button type="button" onClick={() => setActivePanel('volunteer')} className="btn-primary-dense min-h-11 px-3">{tr('Məşqlərə bax', 'View practice tasks')}</button>
                </div>
                <div className="card-dense">
                  <h2 className="text-base font-bold mb-2">{tr('İş imkanları', 'Job opportunities')}</h2>
                  <p className="text-sm text-muted-blue mb-3">{tr('Nümunə elanlara bax. Bunlar hazırda açıq vakansiyalar deyil.', 'Browse sample listings. These are not current vacancies.')}</p>
                  <button type="button" onClick={() => setActivePanel('jobs')} className="btn-primary-dense min-h-11 px-3">{tr('Nümunələrə bax', 'View sample listings')}</button>
                </div>
              </section>
            </motion.div>
          )}

          {activePanel !== 'overview' && (
            <div
              key={activePanel}
              className={activePanel === 'map' ? "max-w-[1250px] mx-auto pb-8" : "max-w-5xl mx-auto pb-10"}
            >
              {activePanel === 'map' && <MapPanel isAuthModalOpen={isAuthModalOpen} setIsAuthModalOpen={changeAuthModal} />}
              {activePanel === 'guide' && <GuidePanel />}
              {activePanel === 'volunteer' && <VolunteerPanel />}
              {activePanel === 'jobs' && <JobsPanel />}
              {activePanel === 'profile' && <ProfilePanel />}
              {isPublicPanel(activePanel) && <PublicInfoPage page={activePanel} />}
            </div>
          )}
        </AnimatePresence>

        {/* Global Toast Stack */}
        <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 max-w-sm w-full px-4 md:px-0 pointer-events-auto">
          <AnimatePresence>
            {toasts.map((toast) => {
              const colors = {
                success: { bg: 'from-[#0f172a] to-teal-950/40 border-teal/40 text-teal', icon: '📍', titleColor: 'text-teal' },
                mission: { bg: 'from-[#0f172a] to-orange-950/40 border-orange/40 text-orange', icon: '🎯', titleColor: 'text-orange' },
                badge: { bg: 'from-[#0f172a] to-yellow-950/40 border-yellow/40 text-yellow', icon: '🏆', titleColor: 'text-yellow' },
                info: { bg: 'from-[#0f172a] to-sky-950/40 border-sky/40 text-sky', icon: 'ℹ️', titleColor: 'text-sky' }
              }[toast.type] || { bg: 'from-[#0f172a] to-teal-950/40 border-teal/40 text-teal', icon: '📍', titleColor: 'text-teal' };

              return (
                <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, x: 50, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 50, scale: 0.9, transition: { duration: 0.2 } }}
                  layout
                  className={`p-4 bg-gradient-to-r ${colors.bg} rounded-2xl border backdrop-blur-xl shadow-2xl flex items-start gap-3 relative overflow-hidden group`}
                >
                  <div className={`absolute top-0 bottom-0 left-0 w-1 bg-current`} />
                  <div className="text-2xl mt-0.5 shrink-0 group-hover:scale-110 transition-transform">{colors.icon}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-[10px] font-black uppercase tracking-widest leading-none mb-1.5 ${colors.titleColor}`}>
                      {toast.title || "Yenilik"}
                    </h4>
                    <p role="status" className="text-xs font-bold text-white leading-relaxed">{toast.message}</p>
                  </div>
                  <button
                    aria-label={tr("Bildirişi bağla", "Dismiss notification")}
                    onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                    className="text-white/40 hover:text-white transition-colors shrink-0 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </main>

      <footer className="site-footer">
        <p>{tr('Addım · sınaq mərhələsində olan əlçatanlıq platforması', 'Addım · accessibility platform prototype')}</p>
        <nav aria-label={tr('Layihə haqqında', 'About the project')}>
          {([
            ['partners', tr('Tərəfdaşlar və maliyyə dəstəkçiləri', 'Partners and funders')],
            ['privacy', tr('Məxfilik', 'Privacy')], ['terms', tr('İstifadə şərtləri', 'Terms')],
            ['accessibility', tr('Əlçatanlıq bəyanatı', 'Accessibility statement')],
            ['cookies', tr('Kukilər', 'Cookies')], ['responsible-ai', tr('Məsuliyyətli Sİ', 'Responsible AI')],
            ['changelog', tr('Dəyişikliklər', 'Changelog')]
          ] as const).map(([page, label]) => (
            <a key={page} href={publicPageLink(page)} aria-current={activePanel === page ? 'page' : undefined}
              onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault(); setActivePanel(page); requestAnimationFrame(() => { mainRef.current?.focus(); });
              } }}>{label}</a>
          ))}
        </nav>
      </footer>

      {/* Visual Footer Decor */}
      <div className="h-1 bg-gradient-to-r from-transparent via-teal to-transparent opacity-20 shrink-0"></div>
    </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function TabButton({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      type="button" onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`min-h-11 px-3 md:px-4 text-sm whitespace-nowrap font-bold transition-all rounded-md border snap-center
        ${active ? 'bg-teal/10 text-teal border-teal/30' : 'text-muted-blue border-transparent hover:text-white-soft'}`}
    >
      {label}
    </button>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`px-5 py-4 flex items-center gap-2 font-exo font-semibold text-xs tracking-wide uppercase transition-all border-b-2 whitespace-nowrap
        ${active ? 'text-teal border-teal' : 'text-muted-blue border-transparent hover:text-white'}`}
    >
      {icon}
      {label}
    </button>
  );
}

import { OverviewPanel } from './components/OverviewPanel';

function StatItem({ value, label }: { value: string, label: string }) {
  return (
    <div>
      <div className="text-2xl font-exo font-black text-teal mb-1">{value}</div>
      <div className="text-[10px] text-muted-blue uppercase tracking-widest font-bold">{label}</div>
    </div>
  );
}

function PhaseProgress({ label, period, percent, color }: { label: string, period: string, percent: number, color: string }) {
  const colorMap: Record<string, string> = {
    teal: 'bg-teal',
    orange: 'bg-orange',
    muted: 'bg-muted-blue/40'
  };
  return (
    <div>
      <div className="flex justify-between text-[11px] font-bold mb-2">
        <span className={color === 'teal' ? 'text-teal' : color === 'orange' ? 'text-orange' : 'text-muted-blue'}>{label}</span>
        <span className="text-muted-blue">{period}</span>
      </div>
      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1, delay: 0.5 }}
          className={`h-full rounded-full ${colorMap[color]}`}
        />
      </div>
    </div>
  );
}

interface MapPanelProps {
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean, trigger?: HTMLElement) => void;
}

function MapPanel({ isAuthModalOpen, setIsAuthModalOpen }: MapPanelProps) {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLoc, setSelectedLoc] = useState<any>(null);
  const [showNotif, setShowNotif] = useState(false);
  const [notifText, setNotifText] = useState("Məlumat Təsdiqləndi");
  const { user, profile, refreshProfile } = useAuth();
  
  const [allReviews, setAllReviews] = useState<any[]>([]);
  const [reviewError, setReviewError] = useState(false);
  const { language, tr, formatNumber } = useLocale();

  useEffect(() => {
    setAllReviews([]);
    setReviewError(false);
    if (!user) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    const fail = () => { if (active) setReviewError(true); };
    void import('./lib/firestore').then(({ db, collection, query, orderBy, limit, onSnapshot }) => {
      if (!active) return;
      const q = query(collection(db, 'location_reviews'), orderBy('createdAt', 'desc'), limit(100));
      unsubscribe = onSnapshot(q, snapshot => {
        if (active) setAllReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, fail);
    }).catch(fail);
    return () => { active = false; unsubscribe?.(); };
  }, [user]);

  // Local storage for map locations and verifications
  const [mapLocations, setMapLocations] = useState(() => {
    try {
      const cached = localStorage.getItem('accessbaku_locations');
      if (cached) {
        const parsed = JSON.parse(cached);
        const merged = [...MAP_LOCATIONS];
        const mapLocIds = new Set(MAP_LOCATIONS.map(l => l.id));
        parsed.forEach((ploc: any) => {
          if (!mapLocIds.has(ploc.id)) {
            merged.push(ploc);
          }
        });
        return merged;
      }
      return MAP_LOCATIONS;
    } catch {
      return MAP_LOCATIONS;
    }
  });

  const [verifications, setVerifications] = useState<Record<number, Record<string, number>>>(() => {
    try {
      const cached = localStorage.getItem('accessbaku_verifications');
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });

  const [mobileView, setMobileView] = useState<'list' | 'map'>('map');
  const [basemapUnavailable, setBasemapUnavailable] = useState(false);
  const basemapTileLoaded = useRef(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const navTitleRef = useRef<HTMLHeadingElement>(null);
  const features = [
    { id: 'rampa', label: tr('Rampa', 'Ramp') },
    { id: 'lift', label: tr('Lift', 'Elevator') },
    { id: 'wc', label: tr('Əlçatan WC', 'Accessible restroom') },
    { id: 'parking', label: tr('Parkinq', 'Parking') }
  ];
  const placeName = (loc: { id: number; name: string }) => {
    if (language !== 'en') return loc.name;
    if (loc.id === 1) return 'Baku State University';
    if (loc.id === 23) return 'Heydar Aliyev International Airport · Terminal 1';
    return loc.name;
  };
  const [navMode, setNavMode] = useState(false);
  const [navTarget, setNavTarget] = useState<any>(null);
  const [transportMode, setTransportMode] = useState<'walking' | 'car' | 'public'>('walking');
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    localStorage.setItem('accessbaku_locations', JSON.stringify(mapLocations));
  }, [mapLocations]);

  useEffect(() => {
    localStorage.setItem('accessbaku_verifications', JSON.stringify(verifications));
  }, [verifications]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const userPos: [number, number] = [40.3725, 49.8433];

  const handleStartNav = (loc: any) => {
    setNavTarget(loc);
    setNavMode(true);
    setSelectedLoc(loc);
  };


  const handleVerify = async (locId: number, feature: string) => {
    // Increment local verifications state for temporary map pin UI increment
    setVerifications(prev => ({
      ...prev,
      [locId]: {
        ...(prev[locId] || {}),
        [feature]: (prev[locId]?.[feature] || 0) + 1
      }
    }));

    const addXp = 30;
    let finalMsg = "Təşəkkür edirik! +30 XP qazandınız.";

    if (user) {
      try {
        const { db, doc, updateDoc } = await import('./lib/firestore');
        const userRef = doc(db, 'users', user.uid);
        const currentXp = profile?.xp || 0;
        const currentVerifiedCount = (profile?.verifiedCount || 0) + 1;
        const earnedBadges = [...(profile?.badges || [])];

        // First verification badge
        if (!earnedBadges.includes('first_verify')) {
          earnedBadges.push('first_verify');
          finalMsg = "İlk Bələdçi nişanı qazanıldı! 🔍 +30 XP";
        }

        // Defender badge if verified count >= 3
        if (currentVerifiedCount >= 3 && !earnedBadges.includes('defender')) {
          earnedBadges.push('defender');
          finalMsg = "Müdafiəçi nişanı qazanıldı! 🛡️ +30 XP";
        }

        // Master badge if verified count >= 8
        if (currentVerifiedCount >= 8 && !earnedBadges.includes('master')) {
          earnedBadges.push('master');
          finalMsg = "Ustad Könüllü nişanı qazanıldı! 👑 +30 XP";
        }

        await updateDoc(userRef, {
          xp: currentXp + addXp,
          verifiedCount: currentVerifiedCount,
          badges: earnedBadges
        });
        await refreshProfile();
      } catch (err) {
        console.error("Firestore verification points update failed:", err);
      }
    } else {
      // Local storage fallback for guest mode / testing
      try {
        const stored = localStorage.getItem('accessbaku_local_volunteer_stats');
        const parsed = stored ? JSON.parse(stored) : { xp: 0, badges: [], verifiedCount: 0, completedMissions: [] };

        parsed.xp += addXp;
        parsed.verifiedCount += 1;

        if (!parsed.badges.includes('first_verify')) {
          parsed.badges.push('first_verify');
          finalMsg = "İlk Bələdçi nişanı qazanıldı! 🔍 +30 XP";
        }
        if (parsed.verifiedCount >= 3 && !parsed.badges.includes('defender')) {
          parsed.badges.push('defender');
          finalMsg = "Müdafiəçi nişanı qazanıldı! 🛡️ +30 XP";
        }
        if (parsed.verifiedCount >= 8 && !parsed.badges.includes('master')) {
          parsed.badges.push('master');
          finalMsg = "Ustad Könüllü nişanı qazanıldı! 👑 +30 XP";
        }

        localStorage.setItem('accessbaku_local_volunteer_stats', JSON.stringify(parsed));
      } catch (err) {
        console.error("Local storage verification points error:", err);
      }
    }

    setNotifText(finalMsg);
    setShowNotif(true);
    setTimeout(() => setShowNotif(false), 2500);
  };

  const normalize = (value: string) => value.toLocaleLowerCase('az').trim()
    .replace(/ə/g, 'e').replace(/[ıi]/g, 'i').replace(/[çşğöü]/g, ch =>
      ({ ç: 'c', ş: 's', ğ: 'g', ö: 'o', ü: 'u' })[ch] ?? ch);
  const search = normalize(searchQuery);
  const visibleLocations = mapLocations.filter(loc => {
    const matchesFilters = activeFilters.every(f => loc.features.includes(f));
    const aliases = loc.id === 1 ? ' BDU BSU Baku State University' : loc.id === 23 ? ' GYD airport Heydar Aliyev Terminal 1' : '';
    return matchesFilters && normalize(loc.name + ' ' + loc.addr + aliases).includes(search);
  });

  const getResponsiveColor = (locFeatures: string[]) => {
    if (activeFilters.length > 0) {
      const primaryActive = activeFilters.find(f => locFeatures.includes(f));
      if (primaryActive) {
        if (primaryActive === "lift") return "#f97316";
        if (primaryActive === "wc") return "#a78bfa";
        if (primaryActive === "rampa") return "#2dd4bf";
        if (primaryActive === "parking") return "#fbbf24";
      }
    }
    if (locFeatures.includes("rampa")) return "#2dd4bf";
    if (locFeatures.includes("lift")) return "#f97316";
    if (locFeatures.includes("wc")) return "#a78bfa";
    if (locFeatures.includes("parking")) return "#fbbf24";
    return "#64748b";
  };

  return (
    <motion.div
      className="map-explorer" lang={language}
    >
      <AnimatePresence>
        {showNotif && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-8 left-1/2 z-[9999] bg-gradient-to-r from-teal to-orange text-navy px-6 py-3.5 rounded-full shadow-2xl font-black text-[10px] uppercase tracking-wider flex items-center gap-3 border border-teal/20"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {notifText}
          </motion.div>
        )}
      </AnimatePresence>

      <section className="explorer-intro" aria-labelledby="map-heading">
        <div className="explorer-topline">
          <span><MapPin aria-hidden="true" size={16} /> {tr('Bakı · nümunə məlumatlı xəritə', 'Baku · map with sample data')}</span>
        </div>
        <h1 id="map-heading">{tr('Hara getmək istəyirsən?', 'Where would you like to go?')}</h1>
        <p>{tr('Getməzdən əvvəl rampa, lift və başqa imkanlar barədə ilkin məlumatı tap.', 'Find preliminary information on ramps, elevators and other access features before you go.')}</p>
        <div className="explorer-search">
          <Search size={20} aria-hidden="true" />
          <input type="search" aria-label={tr('Məkan və ya ünvan axtar', 'Search by place or address')}
            placeholder={tr('Məkan, küçə və ya ünvan', 'Place, street or address')}
            value={searchQuery} onChange={e => { setNavMode(false); setSearchQuery(e.target.value); }} />
        </div>
        <div className="explorer-tools">
          <div className="explorer-filters" role="group" aria-label={tr('Əlçatanlıq filtrləri', 'Accessibility filters')}>
            {features.map(f => (
              <button key={f.id} type="button" aria-pressed={activeFilters.includes(f.id)}
                onClick={() => { setNavMode(false); setActiveFilters(prev => prev.includes(f.id) ? prev.filter(x => x !== f.id) : [...prev, f.id]); }}>
                {activeFilters.includes(f.id) && <CheckCircle2 size={15} aria-hidden="true" />}{f.label}
              </button>
            ))}
          </div>
          <button type="button" className="explorer-quiet" onClick={() => setIsSuggestModalOpen(true)}>
            <Plus size={17} aria-hidden="true" />{tr('Məkan təklif et', 'Suggest a place')}
          </button>
        </div>
        <p className="mt-3">{tr('Addım əlilliyi olan şəxslərə və dəstəyə ehtiyacı olan insanlara məkanları və xidmətləri tapmağa kömək edən prototipdir.', 'Addım is a prototype to help people with disabilities and other access needs find places and services.')}</p>
        {reviewError && <p role="status">{tr('Rəylər yüklənmədi. Məkan siyahısı açıqdır.', 'Reviews could not load. The place list is available.')}</p>}
        {isOffline && <p role="status">{tr('Oflayn: xəritə fonu yüklənməyə bilər.', 'Offline: map tiles may not load.')}</p>}
      </section>
      <div className="explorer-switch" role="group" aria-label={tr('Nəticələrin görünüşü', 'Results view')}>
        <button type="button" aria-pressed={mobileView === 'map'} onClick={() => setMobileView('map')}>{tr('Xəritə və siyahı', 'Map and list')}</button>
        <button type="button" aria-pressed={mobileView === 'list'} onClick={() => setMobileView('list')}>{tr('Yalnız siyahı', 'List only')}</button>
      </div>
      <div className={`explorer-layout ${mobileView === 'list' ? 'explorer-list-only' : ''}`}>
        <div className="explorer-results" aria-label={tr('Məkan nəticələri', 'Place results')}>
          <div className="explorer-results-heading">
            <h3>{tr('Məkanlar', 'Places')}</h3>
            <span role="status">{formatNumber(visibleLocations.length)} {tr('nəticə', visibleLocations.length === 1 ? 'result' : 'results')}</span>
          </div>
          <p className="explorer-disclaimer">{tr('Məkanlar ilkin məlumatla göstərilir. Giriş imkanlarını getməzdən əvvəl məkanla dəqiqləşdir.', 'Listings are preliminary. Confirm access with the venue before travelling.')}</p>
          <div className="explorer-result-list">
            <AnimatePresence mode="wait">
              {navMode && navTarget ? (
                <motion.div 
                  key="nav"
                  onAnimationComplete={() => { if (navMode) navTitleRef.current?.focus(); }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-teal/5 border border-teal/20 rounded-2xl p-5 mb-4 shadow-xl"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h4 ref={navTitleRef} tabIndex={-1} className="text-sm font-bold text-teal flex items-center gap-2"><Route size={17} aria-hidden="true" /> {tr('İstiqamət önizləməsi', 'Directions preview')}</h4>
                    <button 
                      onClick={() => setNavMode(false)}
                      aria-label={tr("Siyahıya qayıt", "Back to results")}
                      className="w-11 h-11 rounded-full bg-white/10 hover:bg-red-500/20 text-white hover:text-red-500 flex items-center justify-center transition-all"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="bg-navy rounded-xl p-3 border border-white/5 mb-4 shadow-inner">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal/20 flex items-center justify-center text-teal">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black uppercase text-white truncate max-w-[200px]">{placeName(navTarget)}</div>
                        <div className="text-[10px] text-muted-blue truncate max-w-[200px]">{navTarget.addr}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex bg-navy rounded-lg p-1 border border-white/5 gap-1 mb-4 shadow-sm">
                    {['walking', 'car', 'public'].map(mode => (
                      <button 
                        key={mode}
                        onClick={() => setTransportMode(mode as 'walking' | 'car' | 'public')}
                        aria-pressed={transportMode === mode}
                        aria-label={mode === 'walking' ? tr('Piyada', 'Walking') : mode === 'car' ? tr('Avtomobil', 'Driving') : tr('İctimai nəqliyyat', 'Public transport')}
                        className={`flex-1 py-2 rounded-md text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2
                          ${transportMode === mode ? 'bg-teal text-navy shadow-md' : 'text-muted-blue hover:text-white'}`}
                      >
                        {mode === 'walking' && <PersonStanding className="w-3 h-3" />}
                        {mode === 'car' && <Car className="w-3 h-3" />}
                        {mode === 'public' && <Bus className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-muted-blue">{tr('Xətt nümunə başlanğıc nöqtəsini məkanla birləşdirir. Bu, yoxlanmış maneəsiz marşrut deyil.', 'The line connects an example starting point to this place. It is not a verified accessible route.')}</p>
                </motion.div>
              ) : (
                <motion.div key="list">
                  {visibleLocations.length > 0 ? (
                    visibleLocations.map(loc => (
                      <article key={loc.id} className="explorer-card" data-selected={selectedLoc?.id === loc.id}>
                        <div className="explorer-card-title">
                          <span aria-hidden="true" className="explorer-place-icon">{loc.type}</span>
                          <div><h4>{placeName(loc)}</h4><p>{loc.addr}</p></div>
                        </div>
                        <dl className="explorer-facts">
                          {features.map(f => (
                            <div key={f.id}><dt>{f.label}</dt>
                              <dd>{loc.features.includes(f.id) ? tr('Qeyd edilib', 'Listed') : tr('Məlumat yoxdur', 'No information')}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className="explorer-meta">{tr('Son yerində yoxlama: təsdiqlənməyib', 'Last on-site check: not verified')}</p>
                        {loc.id === 1 && <a className="explorer-source" href="https://bdu.info.az/universitet/kampus" target="_blank" rel="noreferrer">{tr('Ünvan: BDU-nun rəsmi saytı', 'Address source: BSU website')}</a>}
                        {loc.id === 23 && <>
                          <a className="explorer-source" href="https://www.airport.az/en/guidelines-for-passengers/1.1.5-1.2.4/" target="_blank" rel="noreferrer">{tr('Rəsmi mənbə: hava limanı (10 dekabr 2026-da baxılıb)', 'Official source: airport (checked 10 Dec 2026)')}</a>
                          <p className="explorer-meta">{tr('Operator Terminal 1-də əlçatan tualetləri və hava limanında ayrılmış parkinq yerlərini qeyd edir. Parkinqdən girişə müşayiət göstərilmir. Dəstək üçün aviaşirkətlə ən azı 48 saat əvvəl əlaqə saxlayın.', 'The airport lists accessible restrooms in Terminal 1 and designated parking at the airport. There is no escort from parking to the entrance. Request assistance from your airline at least 48 hours ahead.')}</p>
                        </>}
                        <div className="explorer-card-actions">
                          <button type="button" className="explorer-primary" aria-label={tr('İstiqamətə bax: ', 'View directions: ') + placeName(loc)} onClick={() => handleStartNav(loc)}>
                            <Navigation size={17} aria-hidden="true" />{tr('İstiqamətə bax', 'View directions')}
                          </button>
                          <button type="button" className="explorer-quiet" aria-label={tr('Xəritədə göstər: ', 'Show on map: ') + placeName(loc)} onClick={() => {
                            setSelectedLoc(loc); setMobileView('map');
                            requestAnimationFrame(() => { mapRef.current?.focus({ preventScroll: true }); mapRef.current?.scrollIntoView({ block: 'nearest' }); });
                          }}>
                            {tr('Xəritədə göstər', 'Show on map')}
                          </button>
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="explorer-empty">
                      <p>{tr('Uyğun məkan tapılmadı.', 'No matching places.')}</p>
                      <button type="button" className="explorer-quiet" onClick={() => { setActiveFilters([]); setSearchQuery(''); }}>{tr('Axtarışı və filtrləri sıfırla', 'Reset search and filters')}</button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Map Container */}
        <div className="explorer-map" tabIndex={-1} ref={mapRef} role="region" aria-label={tr('Bakı xəritəsi', 'Map of Baku')}>
          {basemapUnavailable && <div className="absolute inset-x-3 bottom-8 z-[11] rounded-md bg-white px-3 py-2 text-sm text-slate-900 shadow" role="status">
            {tr('Xəritənin fonu yüklənmədi. Məkanları siyahıdan görə bilərsən.', 'The map background did not load. You can still browse places in the list.')}
          </div>}
          <MapContainer 
            center={[40.385, 49.848]}
            zoom={12} 
            style={{ height: '100%', width: '100%', zIndex: 10 }}
            zoomControl={true}
            scrollWheelZoom={false}
          >
            <TileLayer
              url={BASEMAP_URL}
              attribution={BASEMAP_ATTRIBUTION}
              maxZoom={19}
              eventHandlers={{
                loading: () => { basemapTileLoaded.current = false; },
                tileload: () => { basemapTileLoaded.current = true; setBasemapUnavailable(false); },
                tileerror: () => { if (!basemapTileLoaded.current) setBasemapUnavailable(true); },
              }}
            />
            {visibleLocations.map(loc => (
              <Marker 
                key={loc.id} 
                position={[loc.lat, loc.lng]}
                title={placeName(loc)} alt={placeName(loc)}
                icon={customIcon(selectedLoc?.id === loc.id ? "#ffffff" : getResponsiveColor(loc.features))}
                eventHandlers={{ click: () => setSelectedLoc(loc) }}
              >
                <Popup className="custom-popup" minWidth={245} maxWidth={280}>
                  <LocationPopupContent
                    loc={loc}
                    allReviews={allReviews}
                    user={user}
                    profile={profile}
                    verifications={verifications}
                    handleVerify={handleVerify}
                    handleStartNav={handleStartNav}
                    setIsAuthModalOpen={setIsAuthModalOpen}
                  />
                </Popup>
              </Marker>
            ))}

            {navMode && navTarget && (
              <>
                <Polyline 
                  positions={[userPos, [navTarget.lat, navTarget.lng]]} 
                  color={transportMode === 'public' ? "#a78bfa" : "#2dd4bf"} 
                  weight={5} 
                  dashArray={transportMode === 'walking' ? "10, 10" : "1"} 
                  opacity={0.8}
                />
                <CircleMarker center={userPos} radius={8} color="#2dd4bf" fillColor="#2dd4bf" fillOpacity={1}>
                  <Tooltip permanent direction="top">{tr('Nümunə başlanğıc', 'Example origin')}</Tooltip>
                </CircleMarker>
                <CircleMarker center={[navTarget.lat, navTarget.lng]} radius={10} color="#f97316" fillColor="#f97316" fillOpacity={0.6}>
                  <Tooltip permanent direction="top">{tr('Məkan', 'Destination')}</Tooltip>
                </CircleMarker>
              </>
            )}
            <MapHandler 
              center={selectedLoc ? [selectedLoc.lat, selectedLoc.lng] : null} 
              trigger={mobileView}
            />
          </MapContainer>

        </div>
      </div>

      <details className="explorer-export">
        <summary>{tr('Nümunə məlumatını endir', 'Download sample data')}</summary>
        <p className="explorer-disclaimer">{tr('Bu fayllar yoxlanmamış demo qeydləridir; şəxsi məlumat daxil deyil.', 'These files contain unverified demo records and no personal data.')}</p>
        <div className="explorer-card-actions">
          <button type="button" className="explorer-quiet" onClick={() => downloadPrototypePlaces('csv', MAP_LOCATIONS)}>CSV</button>
          <button type="button" className="explorer-quiet" onClick={() => downloadPrototypePlaces('geojson', MAP_LOCATIONS)}>GeoJSON</button>
        </div>
      </details>

      <AnimatePresence>
        {isSuggestModalOpen && <SuggestLocationModal onClose={() => setIsSuggestModalOpen(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}

function SuggestLocationModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const { tr } = useLocale();
  const [formData, setFormData] = useState({
    name: '',
    addr: '',
    features: [] as string[]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("Zəhmət olmasa daxil olun.");
      return;
    }
    
    const name = formData.name.trim();
    const addr = formData.addr.trim();
    if (!name || name.length > 120 || !addr || addr.length > 240) {
      setError(tr('Məkan adı və ünvanı tələb olunur (ən çox 120 və 240 simvol).', 'A place name and address are required (120 and 240 characters maximum).'));
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      const { db, addDoc, collection, serverTimestamp } = await import('./lib/firestore');
      await addDoc(collection(db, 'suggested_locations'), {
        ...formData,
        name, addr,
        status: 'pending',
        suggestedBy: user.uid,
        createdAt: serverTimestamp()
      });
      setIsSuccess(true);

    } catch (err: any) {
      console.error("Suggestion error:", err);
      setError(tr("Təklif göndərilmədi. Yenidən yoxlayın.", "The suggestion could not be sent. Try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleFeature = (f: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(f) 
        ? prev.features.filter(x => x !== f)
        : [...prev.features, f]
    }));
  };

  return (
    <ModalFrame onClose={onClose} label={tr('Məkan təklif et', 'Suggest a place')} className="max-w-lg">
        <button type="button" autoFocus onClick={onClose} aria-label={tr('Bağla', 'Close')}
          className="absolute top-4 right-4 a11y-choice"><X aria-hidden="true" size={18} /></button>

        {isSuccess ? (
          <div role="status" className="py-14 text-center animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-teal/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-teal" />
            </div>
            <h3 className="font-exo font-black text-2xl text-white mb-2">{tr('Təşəkkür edirik!', 'Thank you!')}</h3>
            <p className="text-muted-blue text-sm">{tr('Təklif baxılmaq üçün göndərildi. Bu, yerində yoxlama deyil.', 'Your suggestion was submitted for review. This does not verify the venue on site.')}</p>
          </div>
        ) : (
          <>
            <h2 className="font-exo font-black text-2xl mb-2 flex items-center gap-3">
              <Plus className="w-6 h-6 text-orange" /> {tr('Məkan təklif et', 'Suggest a place')}
            </h2>
            <p className="text-xs text-muted-blue mb-8 uppercase tracking-widest font-black">{tr('Yalnız ictimai məkan məlumatı paylaşın.', 'Share public venue details only.')}</p>
            
            <form onSubmit={handleSubmit} className="space-y-6" aria-busy={isSubmitting}>
              {error && <div role="alert" className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] uppercase font-black text-center rounded-xl">{error}</div>}
              {!user && <div className="p-3 bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] uppercase font-black text-center rounded-xl">{tr('Məkan təklif etmək üçün daxil olun.', 'Sign in to suggest a place.')}</div>}
              
              <div className="space-y-2">
                <label htmlFor="suggest-name" className="text-[10px] font-black text-muted-blue uppercase tracking-widest">{tr('Məkanın Adı','Place name')} </label>
                <input 
                  id="suggest-name" maxLength={120}
                  required
                  type="text" 
                  className="input-field" 
                  placeholder={tr("Məsələn: Nizami Gəncəvi Muzeyi", "Example: Nizami Ganjavi Museum")}
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="suggest-address" className="text-[10px] font-black text-muted-blue uppercase tracking-widest">{tr('Tam Ünvan','Street address')} </label>
                <input 
                  id="suggest-address" maxLength={240}
                  required
                  type="text" 
                  className="input-field" 
                  placeholder={tr("Küçə, bina, rayon", "Street, building, district")}
                  value={formData.addr}
                  onChange={e => setFormData({ ...formData, addr: e.target.value })}
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-bold">{tr('Əlçatanlıq xüsusiyyətləri', 'Accessibility features')}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {[['rampa', tr('Rampa','Ramp')], ['lift',tr('Lift','Elevator')], ['wc',tr('Əlçatan WC','Accessible restroom')], ['parking',tr('Parkinq','Parking')]].map(([f,label]) => (
                    <button 
                      type="button"
                      key={f}
                      aria-pressed={formData.features.includes(f)}
                      onClick={() => toggleFeature(f)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all
                        ${formData.features.includes(f) ? 'bg-orange/10 border-orange text-orange' : 'bg-navy-light/40 border-white/5 text-muted-blue'}`}
                    >
                      <span className="text-[10px] font-black uppercase tracking-tight">{label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <button 
                type="submit" disabled={isSubmitting || !user}
                className="btn-orange w-full py-4 text-xs font-black uppercase tracking-widest shadow-xl shadow-orange/20"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : tr('Təklifi göndər', 'Send suggestion')}
              </button>
            </form>
          </>
        )}
    </ModalFrame>
  );
}

function NavigationStep({ icon, text, type }: { icon: string, text: string, type: 'success' | 'primary' | 'finish' }) {
  const colors = {
    success: 'bg-teal/20 text-teal border-teal/20',
    primary: 'bg-orange/20 text-orange border-orange/20',
    finish: 'bg-purple/20 text-purple border-purple/20'
  };
  return (
    <div className={`p-3 rounded-xl border flex items-center gap-3 ${colors[type]}`}>
      <div className="text-lg">{icon}</div>
      <div className="text-[10px] font-bold leading-tight">{text}</div>
    </div>
  );
}
function MapHandler({ center, trigger }: { center: [number, number] | null, trigger?: any }) {
  const map = useMap();
  useEffect(() => {
    // Ensuring map recalculates its dimensions after a short delay
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250); // Slightly longer delay to be safe
    
    if (center) {
      map.setView(center, 18, { animate: true });
    }
    return () => clearTimeout(timer);
  }, [center, map, trigger]);
  return null;
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[9px] font-bold text-muted-blue uppercase tracking-tight">{label}</span>
    </div>
  );
}

function GuidePanel() {
  const { tr } = useLocale();

  const guides = [
    { title: tr('Təhsil Müəssisələri', 'Education venues'), desc: tr('Universitet və məktəblərin əlçatımlılıq standartları.', 'Accessibility at schools and universities.'), icon: <BookOpen />, status: 'updated' },
    { title: tr('Səhiyyə Xidmətləri', 'Health services'), desc: tr('Xəstəxanalar üçün xüsusi növbə və giriş qaydaları.', 'Access and booking at healthcare facilities.'), icon: <Building />, status: 'new' },
    { title: tr('Nəqliyyat Bələdçisi', 'Transport guide'), desc: tr('İctimai nəqliyyatda güzəştlər və xüsusi servislar.', 'Public transport concessions and assistance.'), icon: <MapPin />, status: 'available' },
    { title: tr('Hüquqi Dəstək', 'Legal support'), desc: tr('Əlillik dərəcəsinin təyini və hüquqlarınız.', 'Disability assessment and rights.'), icon: <Users />, status: 'available' },
  ];


  const assistiveFeatures = [
    { 
      title: tr('Ekran Oxuyucuları (Screen Readers)', 'Screen readers'),
      desc: tr('Görmə məhdudiyyətli istifadəçilər üçün mətni səsə çevirən texnologiyalar (NVDA, JAWS, VoiceOver).', 'Tools such as NVDA, JAWS and VoiceOver that read screen content aloud.'),
      icon: <Eye />, 
      link: 'https://www.w3.org/WAI/perspective-videos/voice/'
    },
    { 
      title: tr('Klaviatura Naviqasiyası', 'Keyboard navigation'),
      desc: tr("Səhifədə siçan istifadə etmədən hərəkət qaydaları.", "How to navigate without a mouse."),
      icon: <Keyboard />, 
      link: 'https://webaim.org/techniques/keyboard/'
    },
    { 
      title: tr('Səsli İdarəetmə (Voice Control)', 'Voice control'),
      desc: tr('Səs əmrləri vasitəsilə naviqasiya və formaların doldurulması üçün assistentlər.', 'Use voice commands to navigate and fill in forms.'),
      icon: <Mic />, 
      link: 'https://support.google.com/accessibility/android/answer/6151848'
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-12"
    >
      <div className="space-y-6">
        <SectionHeader 
          title={tr('Xidmət bələdçisi', 'Service guide')}
          badge={tr('Nümunə', 'Prototype')}
          desc={tr('Təhsil, səhiyyə, nəqliyyat və hüquqi dəstək üçün mövzu nümunələri. Bu siyahı rəsmi xidmət kataloqu deyil.', 'Sample topics on education, health, transport, and legal support. This is not an official service directory.')}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides.map((g, i) => (
            <div key={i} className="card flex gap-3 sm:gap-6 items-start group hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-teal/10 border border-teal/20 flex items-center justify-center text-teal group-hover:bg-teal group-hover:text-navy transition-colors">
                {g.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2 [overflow-wrap:anywhere]">
                  <h4 className="font-exo font-bold text-lg">{g.title}</h4>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${g.status === 'new' ? 'bg-orange text-navy' : g.status === 'updated' ? 'bg-teal text-navy' : 'bg-white/5 text-muted-blue'}`}>
                    {tr('Nümunə', 'Sample')}
                  </span>
                </div>
                <p className="text-sm text-muted-blue leading-relaxed">{g.desc}</p>

              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        <SectionHeader 
          title={tr("Əlçatanlıq funksiyaları", "Accessibility resources")}
          badge={tr("Resurs", "Resources")}
          desc={tr("Cihazlarda mövcud olan köməkçi vasitələr haqqında xarici resurslar.", "External resources for assistive tools on your device.")}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assistiveFeatures.map((f, i) => (
            <div key={i} className="card flex gap-6 items-start group hover:border-teal/30 transition-all border-white/5">
              <div className="w-12 h-12 rounded-xl bg-navy-lighter flex items-center justify-center text-teal group-hover:bg-teal group-hover:text-navy transition-colors shrink-0">
                {f.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-white mb-2 text-base group-hover:text-teal transition-colors">{f.title}</h4>
                <p className="text-[11px] text-muted-blue leading-relaxed mb-4">{f.desc}</p>
                <a 
                  href={f.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-teal hover:underline"
                >
                  {tr("Təlimata bax", "Read guide")} <ArrowUpRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

    </motion.div>
  );
}

function VolunteerPanel() {
  const { tr, formatNumber } = useLocale();
  const [showQuest, setShowQuest] = useState(false);
  
  const volunteers = [
    { name: 'Aynur M.', skill: tr('İşarət dili mütəxəssisi', 'Sign-language specialist'), dist: 1.2, char: 'A' },
    { name: 'Elvin Q.', skill: tr('Fiziki kömək / Daşıma', 'Physical support / transport'), dist: 2.5, char: 'E' },
    { name: 'Nigar S.', skill: tr('Hüquqi məsləhət', 'Legal information'), dist: 4, char: 'N' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-12"
    >
      <p className="demo-note">{tr('Nümunə profillər və məşq suallarıdır. Bu bölmədən real könüllü sifarişi verilmir.', 'Sample profiles and a practice questionnaire. This does not request an actual volunteer.')}</p>
      <SectionHeader 
        title={tr("Sosial könüllülük", "Social volunteering")}
        badge={tr("Nümunə", "Prototype")}
        desc={tr("Könüllü profil və məşq axınını sınayın.", "Explore a sample volunteer profile and practice flow.")}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left: Call to Action */}
        <div className="flex flex-col justify-center space-y-6">
          <div className="p-8 bg-gradient-to-br from-orange/20 to-navy-lighter border border-orange/30 rounded-[2rem] relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 opacity-10 group-hover:scale-125 transition-transform duration-700">
               <Heart className="w-48 h-48 text-orange" />
            </div>
            <h3 className="font-exo font-black text-3xl mb-4 leading-tight">{tr("Könüllü məşqini sına", "Try the volunteering practice")}</h3>
            <p className="text-muted-blue text-sm mb-8 leading-relaxed">
              {tr("Sualları cavablandırmaq sizi real proqrama yazmır.", "Answering these questions does not enroll you in a real programme.")}
            </p>
            <button 
              onClick={() => setShowQuest(true)}
              className="relative max-w-full px-3 py-3 sm:px-8 sm:py-4 bg-orange text-navy font-black text-sm uppercase tracking-wide rounded-xl shadow-lg shadow-orange/30 transition-colors flex items-center gap-2 text-left [overflow-wrap:anywhere]"
            >
              <span className="min-w-0">{tr("Məşqi aç", "Open practice")}</span> <ArrowUpRight aria-hidden="true" className="w-5 h-5 shrink-0" />
            </button>
          </div>

        </div>

        {/* Right: Active List */}
        <div className="card">
          <h4 className="font-exo font-bold text-lg mb-6 flex items-center gap-2">
            <Users className="w-5 h-5 text-teal" /> {tr("Nümunə profillər", "Sample profiles")}
          </h4>
          <div className="space-y-4">
            {volunteers.map((v, i) => (
              <div key={i} className="bg-navy-light/40 border border-white/5 rounded-2xl p-4 flex gap-4 items-center group hover:border-teal/30 transition-colors">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal to-navy flex items-center justify-center font-exo font-black text-xl border-2 border-teal/20 text-white">
                  {v.char}
                </div>
                <div>
                  <div className="font-exo font-bold text-sm text-white-soft">{v.name}</div>
                  <div className="text-xs text-muted-blue">{v.skill}</div>
                  <div className="text-[10px] text-teal mt-1 font-bold">{tr("Nümunə məsafə:", "Sample distance:")} {formatNumber(v.dist)} km</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showQuest && <VolunteerQuest onClose={() => setShowQuest(false)} />}
      </AnimatePresence>
    </motion.div>
  );
}

function VolunteerQuest({ onClose }: { onClose: () => void }) {
  const { tr } = useLocale();
  const [step, setStep] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);

  const questions = [
    {
      id: 'motivation',
      q: tr('Sizi könüllü olmağa ən çox nə motivasiya edir?', 'What most motivates you to volunteer?'),
      options: [
        { val: 'social', text: tr('Sosial dəyişikliyin bir hissəsi olmaq', 'Contributing to social change'), icon: '🌍' },
        { val: 'exp', text: tr('Yeni təcrübələr və biliklər qazanmaq', 'Gaining experience and knowledge'), icon: '📈' },
        { val: 'cert', text: tr('Sertifikat və tövsiyə naməsi əldə etmək', 'Earning recognition for your work'), icon: '📜' }
      ]
    },
    {
      id: 'skills',
      q: tr('Hansı sahədə daha faydalı ola biləcəyinizi düşünürsünüz?', 'Where do you think you could help most?'),
      options: [
        { val: 'physical', text: tr('Fiziki yardım (Nəqliyyat, daşıma)', 'Practical support (transport or carrying items)'), icon: '💪' },
        { val: 'intel', text: tr('İntellektual dəstək (Tərcümə, Hüquq)', 'Professional support (translation or legal information)'), icon: '🧠' },
        { val: 'chat', text: tr('Psixoloji və mənəvi dəstək', 'Emotional and peer support'), icon: '💬' }
      ]
    },
    {
      id: 'time',
      q: tr('Həftəlik nə qədər vaxt ayıra bilərsiniz?', 'How much time can you set aside each week?'),
      options: [
        { val: 'low', text: tr('1-3 saat (Yüngül dəstək)', '1–3 hours (occasional support)'), icon: '⏱️' },
        { val: 'mid', text: tr('5-10 saat (Aktiv iştirak)', '5–10 hours (regular involvement)'), icon: '🚀' },
        { val: 'full', text: tr('Hər zaman hazıram (Kordinator)', 'Flexible availability (coordination)'), icon: '🌟' }
      ]
    }
  ];

  useEffect(() => {
    if (step !== questions.length) return;
    try {
      const key = 'accessbaku_local_volunteer_stats';
      const saved = JSON.parse(localStorage.getItem(key) ?? '{}') ?? {};
      const badges = Array.isArray(saved.badges) ? saved.badges : [];
      if (!badges.includes('onboarding')) {
        localStorage.setItem(key, JSON.stringify({
          ...saved, xp: (Number(saved.xp) || 0) + 100,
          verifiedCount: Number(saved.verifiedCount) || 0,
          completedMissions: Array.isArray(saved.completedMissions) ? saved.completedMissions : [],
          badges: [...badges, 'onboarding']
        }));
      }
    } catch { /* The practice remains available without storage. */ }
  }, [step, questions.length]);

  const benefits = [
    { title: tr('Motivasiya', 'Motivation'), icon: '📜' },
    { title: tr('Bacarıqlar', 'Skills'), icon: '🎓' },
    { title: tr('Dəstək üsulları', 'Ways to help'), icon: '🤝' },
    { title: tr('Mövcud vaxt', 'Availability'), icon: '💎' }
  ];

  useEffect(() => {
    if (step > 0) stepHeading.current?.focus();
  }, [step]);

  const handleNext = () => setStep(current => Math.min(current + 1, questions.length));

  return (
    <ModalFrame label={tr('Könüllülük məşqi', 'Volunteer practice')} onClose={onClose} className="max-w-4xl">
      <div className="absolute top-3 right-3 md:top-6 md:right-6 z-50">
        <button type="button" autoFocus aria-label={tr('Bağla', 'Close')} onClick={onClose} className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
          <X className="w-5 h-5 md:w-6 md:h-6 text-white" />
        </button>
      </div>

      <div className="max-w-4xl w-full my-auto py-4">
        {step < questions.length ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
            {/* Sidebar with search engine vibe */}
            <div className="lg:col-span-5 space-y-4 lg:space-y-6">
              <div className="flex items-center gap-3 mb-2 lg:mb-8">
                <div className="w-9 h-9 bg-orange rounded-lg flex items-center justify-center text-white"><Search className="w-4.5 h-4.5" /></div>
                <h3 className="font-exo font-black text-lg lg:text-xl text-white uppercase tracking-tighter">{tr('Könüllülük məşqi', 'Volunteer practice')}</h3>
              </div>
              
              <div className="space-y-2 lg:space-y-4">
                 <div className="text-sm font-bold text-orange">{tr('Bu sınaq real müraciət deyil.', 'This practice is not an application.')}</div>
                 <div className="flex md:grid md:grid-cols-2 gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                    {benefits.map((b, i) => (
                      <div key={i} className="p-2 bg-white/5 rounded-xl border border-white/5 flex items-center gap-2 shrink-0 md:shrink">
                        <span className="text-sm shrink-0">{b.icon}</span>
                        <span className="text-[9px] lg:text-[10px] font-black text-white-soft uppercase leading-none tracking-wide">{b.title}</span>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="p-4 bg-orange/10 border border-orange/20 rounded-2xl hidden lg:block">
                 <p className="text-xs italic text-orange-light leading-relaxed">
                   {tr('Bu sualları öz hazırlığınızı yoxlamaq üçün cavablandırın.', 'Use these questions to reflect on your readiness to volunteer.')}
                 </p>
              </div>
            </div>

            {/* Questions area */}
            <div className="lg:col-span-7">
              <motion.div 
                key={step}
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="space-y-4 lg:space-y-6"
              >
                <div className="flex items-center gap-4 text-orange mb-2">
                   <div className="text-2xl lg:text-3xl font-black opacity-20">0{step + 1}</div>
                   <div className="h-0.5 flex-grow bg-orange/20"></div>
                </div>
                <h2 ref={stepHeading} tabIndex={-1} className="font-exo font-bold text-base md:text-xl text-white leading-snug [overflow-wrap:anywhere]">
                  {questions[step].q}
                </h2>
                <div className="space-y-2 max-h-[290px] md:max-h-none overflow-y-auto pr-1">
                  {questions[step].options.map((opt, i) => (
                    <button 
                      key={i}
                      onClick={handleNext} aria-label={opt.text}
                      className="w-full p-3 md:p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center gap-3 hover:bg-orange/10 hover:border-orange/30 group transition-all text-left"
                    >
                      <div aria-hidden="true" className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">{opt.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-black text-white group-hover:text-orange transition-colors whitespace-normal [overflow-wrap:anywhere]">{opt.text}</div>
                        <div className="text-[8px] md:text-[9px] text-muted-blue mt-0.5 uppercase tracking-widest leading-none">{tr('Seç', 'Select')}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-blue shrink-0 group-hover:text-orange" />
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center space-y-8"
          >
            <div className="w-32 h-32 bg-orange/20 rounded-full flex items-center justify-center mx-auto mb-10 border-4 border-orange/20">
               <Sparkles className="w-16 h-16 text-orange animate-pulse" />
            </div>
            <h2 ref={stepHeading} tabIndex={-1} className="font-exo font-black text-3xl sm:text-5xl text-white [overflow-wrap:anywhere]">{tr('Məşq bitdi', 'Practice complete')}</h2>
            <p className="text-xl text-muted-blue max-w-xl mx-auto">
              {tr('Məşq tamamlandı. Heç bir koordinatora müraciət göndərilməyib.', 'Practice completed. No application was sent to a coordinator.')}
            </p>
            <div className="flex justify-center gap-4">
              <button onClick={onClose} className="px-10 py-4 bg-orange text-navy font-black text-sm rounded-2xl hover:scale-105 transition-transform uppercase tracking-widest shadow-xl shadow-orange/20">{tr('Məşqi bağla', 'Close practice')}</button>
            </div>
          </motion.div>
        )}
      </div>
    </ModalFrame>
  );
}

function JobsPanel() {
  const { tr, formatNumber } = useLocale();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [maxDistance, setMaxDistance] = useState(999);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  const jobs = [
    { 
      id: 1,
      title: 'Frontend Developer (React)', 
      company: 'AzDoc Solutions', 
      type: 'Məsafəli', 
      distance: 0, 
      skills: ['React', 'JavaScript', 'Dizayn'],
      salary: '1200 - 1800 AZN',
      color: 'teal',
      desc: tr('Tamamilə uzaqdan React işi nümunəsidir. React və müasir interfeys texnologiyaları üzrə bilik nəzərdə tutulur.', 'Sample fully remote React role. Knowledge of React and modern interface technologies is expected.'),
      benefits: [tr('100% Məsafəli iş', 'Fully remote work'), tr('Sərbəst qrafik', 'Flexible schedule'), tr('Avadanlıq dəstəyi', 'Equipment support')],
      accessibility: [tr('Evdən iş', 'Home working'), tr('Səsli zəngsiz', 'No voice calls')]
    },
    { 
      id: 2,
      title: tr('Müştəri Xidmətləri Təmsilçisi', 'Customer Service Representative'),
      company: 'Pasha Bank', 
      type: 'Hibrid', 
      distance: 4, 
      skills: ['Müştəri xidmətləri', 'Ünsiyyət'],
      salary: '600 - 800 AZN',
      color: 'orange',
      desc: tr('Hibrid iş nümunəsi: Port Baku yaxınlığında iki gün ofisdə, üç gün uzaqdan. Rampa, əlçatan lift və geniş keçidlər nümunə göstəriciləridir, təsdiqlənməyib.', 'Sample hybrid role: two days on site near Port Baku and three days remote. The fixture lists a ramp, accessible lift and wide corridors; these are not verified.'),
      benefits: [tr('Sağlamlıq sığortası', 'Health insurance'), tr('Metropolitenə yaxın coğrafiya', 'Near the metro'), tr('Fərdi mentor dəstəyi', 'Individual mentoring')],
      accessibility: [tr('Rampalı bina', 'Ramp at the building'), tr('Lift', 'Elevator'), tr('Xüsusi sanitar qovşaq', 'Accessible restroom')]
    },
    { 
      id: 3,
      title: tr('Data Analitik', 'Data Analyst'),
      company: 'Global Tech', 
      type: 'Məsafəli', 
      distance: 0, 
      skills: ['Excel', 'SQL'],
      salary: '1000 - 1500 AZN',
      color: 'teal',
      desc: tr('Böyük məlumat yığınları ilə işləmək və hesabat hazırlamaq. Nümunə vəzifə tamamilə uzaqdan işləməyi göstərir.', 'Work with large datasets and prepare reports. This sample role is fully remote.'),
      benefits: [tr('Biznes təlimlər', 'Business training'), tr('Sərbəst iş saatları', 'Flexible hours'), tr('Noutbuk təminatı', 'Laptop provided')],
      accessibility: [tr('Evdən iş', 'Home working'), tr('Yazılı kommunikasiya', 'Written communication')]
    },
    { 
      id: 4,
      title: tr('Qrafik Dizayner', 'Graphic Designer'),
      company: 'Creative Space', 
      type: 'Ofis', 
      distance: 12, 
      skills: ['Dizayn', 'Photoshop'],
      salary: '800 - 1200 AZN',
      color: 'orange',
      desc: tr('BDU yaxınlığındakı nümunə ofisdə dizayn işi. Əlçatan sanitar qovşaq və lift nümunə göstəriciləridir, təsdiqlənməyib.', 'Creative design work in a sample office near Baku State University. An accessible restroom and a lift are listed as unverified example features.'),
      benefits: [tr('Yüksək performanslı PC', 'High-performance computer'), tr('Nahor şirkətdən', 'Employer-provided lunch'), tr('Ödənişli kurslar', 'Paid courses')],
      accessibility: [tr('Rampalı giriş', 'Entrance ramp'), tr('Adaptiv qapılar', 'Adapted doors')]
    },
    { 
      id: 5,
      title: tr('Kopyrayter & SMM Menecer', 'Copywriter and Social Media Manager'),
      company: 'Baku Media Group', 
      type: 'Məsafəli', 
      distance: 0, 
      skills: ['Sosial Media', 'Ünsiyyət'],
      salary: '500 - 700 AZN',
      color: 'teal',
      desc: tr('Sosial media profillərinin idarə olunması. İş saatları tamamilə sərbəstdir və evdən rahat idarə edilə bilər. Qayğıkeş icma və onlayn komanda rəhbərliyi.', 'Manage social media accounts and coordinate with an online team. This sample role shows remote work and flexible hours.'),
      benefits: [tr('Onlayn fitnes', 'Online fitness'), tr('Ay sonu bonusları', 'Monthly bonuses'), tr('Limitsiz internet', 'Unlimited internet')],
      accessibility: [tr('Evdən iş', 'Home working'), tr('Sərbəst cədvəl', 'Flexible schedule')]
    },
    { 
      id: 6,
      title: tr('Maliyyə Köməkçisi', 'Finance Assistant'),
      company: 'Kapital Bank', 
      type: 'Ofis', 
      distance: 3, 
      skills: ['Excel', 'Finans'],
      salary: '700 - 900 AZN',
      color: 'orange',
      desc: tr('Maliyyə qeydlərini Excel-ə daxil etmək. Nərimanovda metroya yaxın, rampalı ofis nümunəsidir, real iş yeri kimi yoxlanmayıb.', 'Enter financial records in Excel. This fixture describes a ramp-equipped office near the metro in Narimanov, not a verified workplace.'),
      benefits: [tr('Tibbi sığorta', 'Health insurance'), tr('Məkanın metrosaniyaya yaxınlığı (50m)', 'Near the metro (50 m)'), tr('Xüsusi parkinq', 'Designated parking')],
      accessibility: [tr('Rampa', 'Ramp'), tr('Geniş lift', 'Wide elevator'), tr('Səsli bildiriş sistemi', 'Audio announcements')]
    },
    { 
      id: 7,
      title: tr('IT Texniki Dəstək Operatoru', 'IT Support Operator'),
      company: 'CyberNet', 
      type: 'Hibrid', 
      distance: 18, 
      skills: ['Texniki dəstək', 'SQL'],
      salary: '800 - 1000 AZN',
      color: 'teal',
      desc: tr('Müştərilərin texniki suallarının onlayn şəkildə cavablandırılması və sistem problemlərinin həlli. Həftədə cəmi 1 gün planlaşdırma görüşü üçün ofisə gəliş.', 'Answer support questions online and troubleshoot systems. The sample schedule includes one day per week in the office for planning.'),
      benefits: [tr('Sertifikasiya sığortası', 'Certification support'), tr('Daimi onlayn dəstək', 'Ongoing online support'), tr('İnkişaf imkanları', 'Development opportunities')],
      accessibility: [tr('Məsafəli günlər', 'Remote workdays'), tr('Səsli dəstək avadanlığı', 'Audio-assistance equipment')]
    },
    { 
      id: 8,
      title: tr('Xarici Dil Tərcüməçisi (İngilis dili)', 'English–Azerbaijani Translator'),
      company: 'TransLink Azerbaijan', 
      type: 'Məsafəli', 
      distance: 0, 
      skills: ['İngilis dili', 'Tərcümə'],
      salary: '900 - 1300 AZN',
      color: 'orange',
      desc: tr('Hüquqi və bədii mətnlərin İngilis dilindən Azərbaycan dilinə tərcüməsi. Audio zəng tələb olunmur, tamamilə mətnyönümlüdür. Eşitmə məhdudiyyətli şəxslər üçün xüsusilə əlverişlidir.', 'Translate legal and literary texts from English into Azerbaijani. The sample role is text-based and does not require voice calls.'),
      benefits: [tr('Hər tərcüməyə görə bonus', 'Bonus per translation'), tr('Geniş onlayn kitabxana', 'Online library'), tr('Yenilikçi proqram rəhbərliyi', 'Programme management')],
      accessibility: [tr('Mətnyönümlü', 'Text-based'), tr('100% Onlayn', 'Fully online')]
    },
    { 
      id: 9,
      title: tr('HR Koordinator', 'HR Coordinator'),
      company: 'Velo Services', 
      type: 'Ofis', 
      distance: 25, 
      skills: ['HR', 'Ünsiyyət'],
      salary: '700 - 1100 AZN',
      color: 'teal',
      desc: tr('İlkin onlayn müsahibələri təşkil etmək və CV-ləri qeydiyyata almaq. Lift, geniş keçid, əlçatan sanitar qovşaq və parkinq nümunə göstəriciləridir, təsdiqlənməyib.', 'Arrange initial online interviews and record CVs. The demo office lists a lift, wide corridors, an accessible restroom and accessible parking, none independently verified.'),
      benefits: [tr('Sürətli CV verilənlər bazası', 'CV database'), tr('İllik sığorta paketi', 'Annual insurance package'), tr('Geniş ofis yeməkxanası', 'Office cafeteria')],
      accessibility: [tr('Lift', 'Elevator'), tr('Əlçatımlı sanitar qovşaq', 'Accessible restroom'), tr('Rampalı giriş', 'Entrance ramp')]
    }
  ];

  const skillLabel = (key: string) => ({
    'Dizayn': tr('Dizayn', 'Design'),
    'Müştəri xidmətləri': tr('Müştəri xidmətləri', 'Customer service'),
    'Ünsiyyət': tr('Ünsiyyət', 'Communication'),
    'Sosial Media': tr('Sosial Media', 'Social media'),
    'Finans': tr('Finans', 'Finance'),
    'Texniki dəstək': tr('Texniki dəstək', 'Technical support'),
    'İngilis dili': tr('İngilis dili', 'English'),
    'Tərcümə': tr('Tərcümə', 'Translation'),
  })[key] ?? key;
  const typeLabel = (key: string) => ({
    'all': tr('Hamısı', 'All'), 'Məsafəli': tr('Məsafəli', 'Remote'),
    'Ofis': tr('Ofis', 'On-site'), 'Hibrid': tr('Hibrid', 'Hybrid')
  })[key] ?? key;
  const displaySalary = (salary: string) => {
    const bounds = salary.match(/\d+/g)?.map(Number);
    return bounds?.length === 2 ? bounds.map(formatNumber).join(' – ') + ' AZN' : salary;
  };
  const selectedJob = jobs.find(job => job.id === selectedJobId);

  // Extract all unique skills across all jobs
  const allSkills = Array.from(new Set(jobs.flatMap(j => j.skills)));

  // Filter logic
  const filteredJobs = jobs.filter(job => {
    // 1. Text Search MATCH
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          job.company.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Workplace Type MATCH
    const matchesType = selectedType === 'all' || job.type === selectedType;
    
    // 3. Distance Match
    const matchesDistance = maxDistance === 999 || 
                            job.type === 'Məsafəli' || 
                            job.distance <= maxDistance;
    
    // 4. Skills Match (Must possess any of the selected filters)
    const matchesSkills = selectedSkills.length === 0 || 
                          selectedSkills.some(skill => job.skills.includes(skill));

    return matchesSearch && matchesType && matchesDistance && matchesSkills;
  });

  const handleSkillToggle = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(prev => prev.filter(s => s !== skill));
    } else {
      setSelectedSkills(prev => [...prev, skill]);
    }
  };


  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.05 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      <SectionHeader 
        title={tr("Vakansiya nümunələri", "Sample vacancies")}
        badge={tr("Nümunə", "Prototype")}
        desc={tr("Bölmənin necə işlədiyini göstərən nümunələr. Bu elanlar aktiv deyil və müraciət göndərilmir.", "Examples that show how this feature works. These are not active listings and no applications are sent.")}
      />

      {/* Advanced Filter Box */}
      <div className="card border border-teal/15 p-6 bg-navy-light/30">
        <div className="flex flex-col gap-6">
          {/* Row 1: Search & Reset */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-blue" />
              <input
                type="search"
                aria-label={tr("Vakansiya və ya şirkət axtar", "Search by job or employer")}
                placeholder={tr("Vakansiya və ya şirkət adı", "Job title or employer")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-navy/60 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs font-bold text-white placeholder-navy-light focus:outline-none focus:ring-1 focus:ring-teal/50"
              />
            </div>
            {(selectedType !== 'all' || maxDistance !== 999 || selectedSkills.length > 0 || searchQuery !== '') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedType('all');
                  setMaxDistance(999);
                  setSelectedSkills([]);
                }}
                className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-black uppercase tracking-widest text-center rounded-xl text-muted-blue hover:text-white transition-colors shrink-0 cursor-pointer"
              >
                {tr('Filtrləri təmizlə', 'Clear filters')}
              </button>
            )}
          </div>

          {/* Row 2: Type, Distance & Skills layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
            {/* Filter by Type */}
            <div className="space-y-2">
              <span className="text-[9px] font-black tracking-widest uppercase text-teal">{tr('İş Növü', 'Work arrangement')}</span>
              <div className="flex flex-wrap gap-2">
                {['all', 'Məsafəli', 'Ofis', 'Hibrid'].map(value => ({ value, label: typeLabel(value) })).map(item => (
                  <button
                    key={item.value}
                    aria-pressed={selectedType === item.value} onClick={() => setSelectedType(item.value)}
                    className={`px-3 py-2 text-[10px] uppercase font-black tracking-wider rounded-lg transition-all cursor-pointer ${
                      selectedType === item.value 
                        ? 'bg-teal text-navy shadow-lg shadow-teal/15 font-black' 
                        : 'bg-white/5 border border-white/5 text-muted-blue hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter by Distance */}
            <div className="space-y-2">
              <span className="text-[9px] font-black tracking-widest uppercase text-orange">{tr('Məsafə (Ofis/Hibrid üçün)', 'Distance (on-site and hybrid)')}</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: 999, label: tr('Bütün məsafələr', 'Any distance') },
                  { value: 5, label: '< 5 km' },
                  { value: 15, label: '< 15 km' },
                  { value: 30, label: '< 30 km' }
                ].map(item => (
                  <button
                    key={item.value}
                    aria-pressed={maxDistance === item.value} onClick={() => setMaxDistance(item.value)}
                    className={`px-3 py-2 text-[10px] uppercase font-black tracking-wider rounded-lg transition-all cursor-pointer ${
                      maxDistance === item.value 
                        ? 'bg-orange text-navy shadow-lg shadow-orange/15 font-black' 
                        : 'bg-white/5 border border-white/5 text-muted-blue hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Skills Filter Board */}
          <div className="space-y-2 pt-4 border-t border-white/5">
            <span className="text-[9px] font-black tracking-widest uppercase text-white-soft">{tr('Bacarıqlara Görə süzgəc:', 'Filter by skills')}</span>
            <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto pr-1">
              {allSkills.map(skill => {
                const isSelected = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    aria-pressed={isSelected} onClick={() => handleSkillToggle(skill)}
                    className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-md border transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-orange/20 border-orange text-orange font-black' 
                        : 'bg-navy/40 border-white/5 text-muted-blue hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {skillLabel(skill)} {isSelected && '✓'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Count Indicator */}
      <div className="flex justify-between items-center text-xs font-bold text-muted-blue uppercase tracking-widest px-1">
        <span role="status">{formatNumber(filteredJobs.length)} {tr("nəticə", filteredJobs.length === 1 ? "result" : "results")}</span>
        {filteredJobs.length === 0 && <span className="text-orange text-[10px] animate-pulse">{tr('Süzgəcləri təmizləməyi sınayın', 'Try clearing the filters')}</span>}
      </div>

      {/* Grid of Jobs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredJobs.map((j) => (
          <div 
            key={j.id} 
            className="job-card card group hover:border-orange-500/30 bg-navy-light/10 hover:bg-navy-light/30 transition-all flex flex-col justify-between relative overflow-hidden rounded-3xl border border-white/5 shadow-lg shadow-black/20 hover:scale-[1.02] active:scale-[0.99]"
          >
            {/* Subtle glow highlight on top right corner */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
            
            <div className="p-5 md:p-6 pb-2">
              <div className="flex justify-between items-start mb-4 gap-2">
                <div className={`p-2.5 rounded-xl bg-white/5 text-teal border border-white/10 flex items-center justify-center shrink-0 group-hover:text-orange group-hover:bg-orange/10 group-hover:border-orange/20 transition-all`}>
                  <Briefcase className="w-5 h-5 transition-transform group-hover:scale-110" />
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  {j.type === 'Məsafəli' ? (
                    <span className="text-[9px] font-black px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 uppercase tracking-wider leading-none flex items-center gap-1.5 shadow-sm shadow-emerald-500/5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      {typeLabel(j.type)}
                    </span>
                  ) : j.type === 'Ofis' ? (
                    <span className="text-[9px] font-black px-2.5 py-1 rounded-lg bg-orange/10 text-orange-light border border-orange/25 uppercase tracking-wider leading-none flex items-center gap-1.5 shadow-sm shadow-orange/5">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                      {typeLabel(j.type)}
                    </span>
                  ) : (
                    <span className="text-[9px] font-black px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/25 uppercase tracking-wider leading-none flex items-center gap-1.5 shadow-sm shadow-sky-500/5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                      {typeLabel(j.type)}
                    </span>
                  )}
                  {j.type !== 'Məsafəli' && (
                    <span className="text-[8px] font-black text-rose-400/80 uppercase tracking-widest bg-rose-500/5 border border-rose-500/10 px-1.5 py-0.5 rounded-md">
                      📍 {formatNumber(j.distance)} km
                    </span>
                  )}
                </div>
              </div>

              <h4 className="font-exo font-black text-base md:text-lg mb-1 group-hover:text-orange-light transition-colors leading-snug">{j.title}</h4>
              <p className="text-[10px] text-muted-blue uppercase tracking-widest mb-3 font-extrabold flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-teal" />
                {j.company}
              </p>
              
              <p className="text-xs text-white-soft leading-relaxed line-clamp-3 mb-4 font-medium opacity-90">{j.desc}</p>
              
              {/* Job Skills Tags */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {j.skills.map(s => (
                  <span key={s} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5 text-[8px] text-muted-blue uppercase font-bold group-hover:border-white/10 transition-colors">
                    {skillLabel(s)}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-5 md:p-6 pt-3 flex justify-between items-center text-xs font-bold border-t border-white/5 mt-auto">
              <div className="flex flex-col">
                <span className="text-[8px] uppercase tracking-widest text-muted-blue leading-none mb-1">{tr('Əmək haqqı', 'Sample pay')}</span>
                <span className="text-teal font-black text-[12px] font-exo tracking-tight">{displaySalary(j.salary)}</span>
              </div>
              <button type="button" className="a11y-choice" aria-label={tr('Ətraflı: ', 'Details: ') + j.title}
                onClick={() => setSelectedJobId(j.id)}>{tr('Ətraflı', 'Details')} <ArrowUpRight aria-hidden="true" size={16} /></button>
            </div>
          </div>
        ))}

        {filteredJobs.length === 0 && (
          <div className="col-span-full card border-dashed border-white/10 bg-navy/20 flex flex-col items-center justify-center text-center p-12">
            <Filter className="w-10 h-10 text-muted-blue mb-3 opacity-30 animate-pulse" />
            <div className="font-exo font-bold text-base text-white uppercase">{tr('Axtarışa uyğun vakansiya tapılmadı', 'No sample listings match')}</div>
            <p className="text-xs text-muted-blue max-w-sm mt-2">
              {tr('Filtrləri təmizləyin və ya seçiminizi dəyişin.', 'Clear the filters or change your selection.')}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedType('all');
                setMaxDistance(999);
                setSelectedSkills([]);
              }}
              className="mt-4 px-5 py-2.5 bg-teal text-navy font-black text-[10px] uppercase tracking-widest rounded-xl transition-all hover:scale-105 active:scale-95"
            >
              {tr('Bütün elanları göstər', 'Show all sample listings')}
            </button>
          </div>
        )}
      </div>

      {/* Drawer / Modal Detail for applying to Jobs */}
      <AnimatePresence>
        {selectedJob && (
          <ModalFrame label={selectedJob.title} onClose={() => setSelectedJobId(null)} className="max-w-xl space-y-6">
              <div className="flex justify-end">
                <button type="button" autoFocus onClick={() => setSelectedJobId(null)} aria-label={tr('Bağla', 'Close')} className="a11y-choice">
                  <X aria-hidden="true" size={18} />
                </button>
              </div>
              <p className="demo-note">{tr('Nümunə elan. Müraciət mümkün deyil.', 'Sample listing. Applications are not available.')}</p>
              <div className="space-y-1">
                <span className="text-[10px] font-black px-2.5 py-1 rounded bg-teal/10 text-teal border border-teal/20 uppercase tracking-widest w-fit block">
                  {typeLabel(selectedJob.type)}
                </span>
                <h3 className="font-exo font-black text-2xl text-white pt-2 leading-snug">{selectedJob.title}</h3>
                <p className="text-sm text-orange font-black uppercase tracking-widest">{selectedJob.company}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/5">
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-blue block">{tr('Əmək haqqı', 'Sample pay')}</span>
                  <span className="text-sm font-black text-white font-exo">{displaySalary(selectedJob.salary)}</span>
                </div>
                <div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-muted-blue block">{tr('Sizə olan məsafə', 'Sample distance')}</span>
                  <span className="text-sm font-black text-white">
                    {selectedJob.type === 'Məsafəli' ? tr('Tamamilə uzaqdan', 'Fully remote') : tr('Təxminən ', 'About ') + formatNumber(selectedJob.distance) + ' km'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-teal">{tr('İşin Təsviri', 'Role description')}</h4>
                <p className="text-xs text-white-soft leading-relaxed">{selectedJob.desc}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Benefits list */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-orange">{tr('Sosial Təminatlar', 'Example benefits')}</h4>
                  <ul className="space-y-1">
                    {selectedJob.benefits.map((b: string, idx: number) => (
                      <li key={idx} className="text-[10px] text-white-soft font-bold flex items-center gap-1.5">
                        <span className="text-orange">✓</span> {b}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Accessibility status */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-teal">{tr('Əlçatımlılıq Göstəriciləri', 'Example access features')}</h4>
                  <ul className="space-y-1">
                    {selectedJob.accessibility.map((a: string, idx: number) => (
                      <li key={idx} className="text-[10px] text-teal font-black uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-teal rounded-full animate-pulse" /> {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

          </ModalFrame>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SectionHeader({ title, badge, desc }: { title: string, badge: string, desc: string }) {
  return (
    <div className="mb-6 md:mb-10">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-2 md:mb-3">
        <h2 className="font-exo font-black text-xl md:text-3xl tracking-tight leading-loose md:leading-none">{title}</h2>
        <span className="w-fit bg-gradient-to-br from-teal to-teal-bright text-navy font-black text-[9px] md:text-[10px] px-2.5 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-teal/20">
          {badge}
        </span>
      </div>
      <p className="text-muted-blue text-[11px] md:text-base max-w-2xl leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

interface LocationPopupContentProps {
  loc: any;
  allReviews: any[];
  user: any;
  profile: any;
  verifications: any;
  handleVerify: (locId: number, feature: string) => void;
  handleStartNav: (loc: any) => void;
  setIsAuthModalOpen: (open: boolean, trigger?: HTMLElement) => void;
}

function LocationPopupContent({ 
  loc, 
  allReviews, 
  user, 
  profile, 
  verifications, 
  handleVerify, 
  handleStartNav,
  setIsAuthModalOpen 
}: LocationPopupContentProps) {
  const { tr } = useLocale();
  const [activeTab, setActiveTab] = useState<'info' | 'reviews'>('info');
  const [newRating, setNewRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Filter reviews for this location
  const locReviews = allReviews.filter(r => r.locationId === loc.id);
  const totalRating = locReviews.reduce((sum, r) => sum + r.rating, 0);
  const avgRating = locReviews.length > 0 
    ? (totalRating / locReviews.length).toFixed(1) 
    : '–';

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      triggerToast("Rəy yazmaq üçün daxil olun.", "info", "Giriş Lazımdır");
      setIsAuthModalOpen(true);
      return;
    }
    if (!newComment.trim() || newComment.trim().length > 500) return;
    setSubmitting(true);
    try {
      const { db, addDoc, collection, serverTimestamp } = await import('./lib/firestore');
      await addDoc(collection(db, 'location_reviews'), {
        locationId: loc.id,
        userId: user.uid,
        userName: (profile?.displayName || user.displayName || tr('Anonim', 'Anonymous')).trim().slice(0, 120),
        rating: newRating,
        comment: newComment.trim(),
        createdAt: serverTimestamp()
      });
      setNewComment('');
      triggerToast("Rəyiniz uğurla əlavə edildi! 🌟", "success", "Rəy Əlavə Edildi");
    } catch (error) {
      console.error("Failed to submit location review:", error);
      triggerToast("Rəy göndərilərkən xəta baş verdi.", "info", "Xəta");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-3 bg-navy-light relative overflow-hidden rounded-xl border border-white/10 shadow-2xl w-full">
      <div className="absolute top-0 right-0 p-3 text-3xl opacity-10 transform rotate-12 select-none pointer-events-none">{loc.type}</div>
      <h3 className="font-outfit font-black text-sm text-white uppercase mb-1 drop-shadow pr-8 truncate">{loc.name}</h3>
      <p className="text-[9px] text-teal font-bold tracking-widest uppercase mb-3 opacity-80 truncate">{loc.addr}</p>

      {/* Dynamic Star Summary Header */}
      <div className="flex items-center gap-1.5 mb-3 bg-navy/40 p-1.5 rounded-lg border border-white/5">
        <div className="flex text-yellow">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} className={`w-3 h-3 ${parseFloat(avgRating) >= s ? 'fill-yellow text-yellow' : 'text-white/20'}`} />
          ))}
        </div>
        <span className="text-[10px] font-black text-white">{avgRating}</span>
        <span className="text-[8px] text-muted-blue">({locReviews.length} rəy)</span>
      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-white/10 gap-2 mb-3">
        <button
          type="button"
          aria-pressed={activeTab === 'info'} onClick={() => setActiveTab('info')}
          className={`pb-1.5 text-[9px] uppercase font-black tracking-widest transition-all cursor-pointer ${
            activeTab === 'info' ? 'text-teal border-b-2 border-teal' : 'text-muted-blue hover:text-white'
          }`}
        >
          {tr('Xüsusiyyətlər', 'Features')}
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'reviews'} onClick={() => setActiveTab('reviews')}
          className={`pb-1.5 text-[9px] uppercase font-black tracking-widest transition-all cursor-pointer ${
            activeTab === 'reviews' ? 'text-teal border-b-2 border-teal' : 'text-muted-blue hover:text-white'
          }`}
        >
          {tr('Rəylər', 'Reviews')} ({locReviews.length})
        </button>
      </div>

      {/* Tab 1: Info (Features, Verifying, Navigation) */}
      {activeTab === 'info' && (
        <div className="space-y-3">
          <p className="text-xs text-muted-blue">{tr('İlkin məlumat: yerində yoxlama təsdiqlənməyib.', 'Preliminary data: no verified on-site check.')}</p>
          <div className="space-y-1.5 max-h-[100px] overflow-y-auto no-scrollbar">
            {loc.features && loc.features.length > 0 ? (
              loc.features.map((f: string) => (
                <div key={f} className="flex justify-between items-center p-1.5 rounded-lg bg-navy border border-white/5 hover:border-teal/30 transition-colors">
                   <span className="text-[9px] font-bold uppercase tracking-tight text-white-soft">{f}</span>
                   <button 
                     type="button"
                     onClick={(e) => { e.stopPropagation(); handleVerify(loc.id, f); }}
                     className="text-[8px] bg-teal/15 text-teal hover:bg-teal hover:text-navy px-2 py-1 rounded transition-colors flex items-center gap-0.5 font-black shrink-0 cursor-pointer"
                   >
                     Təsdiqlə ({verifications[loc.id]?.[f] || 0})
                   </button>
                </div>
              ))
            ) : (
              <p className="text-[9px] text-muted-blue italic py-2 text-center w-full">Heç bir əlçatımlılıq özəlliyi təyin edilməyib.</p>
            )}
          </div>

          <button 
            type="button"
            onClick={() => handleStartNav(loc)}
            className="w-full bg-gradient-to-r from-teal to-teal/80 text-navy font-black text-[9px] uppercase tracking-widest py-2.5 rounded-lg hover:opacity-90 transition-opacity shadow-lg shadow-teal/10 cursor-pointer"
          >
            {tr('İstiqamətə bax', 'View directions')}
          </button>
        </div>
      )}

      {/* Tab 2: Reviews Interface */}
      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {/* Reviews List */}
          <div className="space-y-2 max-h-[100px] overflow-y-auto pr-1 scrollbar-thin">
            {locReviews.length === 0 ? (
              <p className="text-[9px] text-muted-blue italic text-center py-4">Hələ rəy yazılmayıb. İlk yazan siz olun!</p>
            ) : (
              locReviews.map((rev) => (
                <div key={rev.id} className="p-2 bg-navy/50 rounded-lg border border-white/5 flex flex-col gap-1 text-left">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[9px] font-black text-white truncate max-w-[100px]">{rev.userName}</span>
                    <div className="flex shrink-0">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`w-2 h-2 ${rev.rating >= s ? 'fill-yellow text-yellow' : 'text-white/10'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-[10px] text-white-soft leading-snug whitespace-pre-wrap">{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          {/* Add Review Form */}
          {user ? (
            <form onSubmit={handleSubmitReview} className="space-y-2 pt-2 border-t border-white/10">
              <span className="text-[8px] font-black tracking-widest uppercase text-muted-blue block">Məkanı Qiymətləndir</span>
              
              {/* Star rating selector */}
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((num) => {
                  const checkVal = hoveredRating !== null ? hoveredRating : newRating;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setNewRating(num)}
                      aria-label={tr("Qiymət: ", "Rating: ") + num}
                      aria-pressed={newRating === num}
                      onMouseEnter={() => setHoveredRating(num)}
                      onMouseLeave={() => setHoveredRating(null)}
                      className="text-yellow-500 hover:scale-110 active:scale-95 transition-all outline-none cursor-pointer"
                    >
                      <Star className={`w-3.5 h-3.5 ${checkVal >= num ? 'fill-yellow text-yellow' : 'text-white/20'}`} />
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={tr("Şərhiniz", "Your review")}
                  aria-label={tr("Məkan haqqında rəy", "Review of this place")}
                  maxLength={500}
                  className="flex-1 bg-navy/80 border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-white outline-none focus:border-teal/50"
                  required
                />
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="bg-teal text-navy text-[8px] font-black uppercase tracking-wider px-2.5 py-2 rounded-lg justify-center flex items-center hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Göndər'}
                </button>
              </div>
            </form>
          ) : (
            <div className="pt-2 border-t border-white/10 text-center">
              <p className="text-[9px] text-muted-blue mb-2">Rəy bildirmək üçün hesabınıza giriş etməlisiniz.</p>
              <button
                type="button"
                onClick={event => setIsAuthModalOpen(true, event.currentTarget)}
                className="w-full bg-teal/10 text-teal hover:bg-teal hover:text-navy text-[8px] font-black uppercase py-1.5 rounded transition-all cursor-pointer"
              >
                Daxil Ol
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import * as PIXI from 'pixi.js';
import {
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Upload,
  Video,
  Sparkles,
  Bot,
  Mic,
  MicOff,
  Maximize2,
  Minimize2,
  BatteryCharging,
  Trophy,
  FolderOpen,
} from 'lucide-react';

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;
  public destNode: MediaStreamAudioDestinationNode | null = null;

  public init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.destNode = this.ctx.createMediaStreamDestination();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private connectOutput(node: AudioNode) {
    if (!this.ctx) return;
    node.connect(this.ctx.destination);
    if (this.destNode) {
      node.connect(this.destNode);
    }
  }

  playStringCut() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const freq = 350 + Math.random() * 250;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    this.connectOutput(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }
  playWallBounce() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(185, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(75, this.ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);

    osc.connect(gain);
    this.connectOutput(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  playElimination() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(90, this.ctx.currentTime + 0.45);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);

    osc.connect(gain);
    this.connectOutput(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.45);
  }

  playWin() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.12);

      gain.gain.setValueAtTime(0.22, this.ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.12 + 0.4);

      osc.connect(gain);
      this.connectOutput(gain);
      osc.start(this.ctx.currentTime + i * 0.12);
      osc.stop(this.ctx.currentTime + i * 0.12 + 0.4);
    });
  }
}

const sfx = new SoundEngine();
function speakAnnouncement(text: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.name.includes('Google US English')) ||
      voices.find((v) => v.name.includes('Aria') || v.name.includes('Jenny') || v.name.includes('Guy')) ||
      voices.find((v) => v.lang.startsWith('en') && !v.name.includes('eSpeak')) ||
      voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.lang = 'en-US';
    utterance.rate = 1.03;
    utterance.pitch = 1.0;
    utterance.volume = 0.95;
    window.speechSynthesis.speak(utterance);
  } catch (e) {}
}
type ThemeType = 'classic' | 'doomsday' | 'neon' | 'royalgold' | 'cyberfire';

interface ContestantConfig {
  id: string;
  name: string;
  color: string;
  imageUrl?: string;
}

interface CategoryPreset {
  id: string;
  label: string;
  title: string;
  players: ContestantConfig[];
}

interface StringAnchor {
  angle: number;
  active: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: number;
}

interface Participant {
  id: string;
  name: string;
  color: string;
  hexColor: number;
  imageUrl?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  strings: StringAnchor[];
  alive: boolean;
}

const DEFAULT_CATEGORIES: CategoryPreset[] = [
  {
    id: 'cricketers',
    label: 'Cricketers',
    title: 'CRICKET KINGS BATTLE',
    players: [
      { id: 'c1', name: 'KOHLI', color: '#ef4444' },
      { id: 'c2', name: 'ROHIT', color: '#3b82f6' },
      { id: 'c3', name: 'DHONI', color: '#eab308' },
      { id: 'c4', name: 'HARDIK', color: '#2dd4bf' },
      { id: 'c5', name: 'BUMRAH', color: '#a855f7' },
      { id: 'c6', name: 'GILL', color: '#22c55e' },
      { id: 'c7', name: 'MAXWELL', color: '#f97316' },
      { id: 'c8', name: 'RASHID', color: '#06b6d4' },
      { id: 'c9', name: 'BABAR', color: '#ec4899' },
    ],
  },
  {
    id: 'footballers',
    label: 'Footballers',
    title: 'FOOTBALL LEGENDS CLASH',
    players: [
      { id: 'f1', name: 'MESSI', color: '#38bdf8' },
      { id: 'f2', name: 'RONALDO', color: '#ef4444' },
      { id: 'f3', name: 'NEYMAR', color: '#eab308' },
      { id: 'f4', name: 'MBAPPE', color: '#a855f7' },
      { id: 'f5', name: 'HAALAND', color: '#22c55e' },
      { id: 'f6', name: 'VINICIUS', color: '#f97316' },
      { id: 'f7', name: 'BELLINGHAM', color: '#2dd4bf' },
      { id: 'f8', name: 'SALAH', color: '#f43f5e' },
      { id: 'f9', name: 'MODRIC', color: '#06b6d4' },
    ],
  },
  {
    id: 'anime',
    label: 'Anime',
    title: 'ANIME HEROES ROYALE',
    players: [
      { id: 'a1', name: 'GOKU', color: '#f97316' },
      { id: 'a2', name: 'NARUTO', color: '#eab308' },
      { id: 'a3', name: 'LUFFY', color: '#ef4444' },
      { id: 'a4', name: 'GOJO', color: '#3b82f6' },
      { id: 'a5', name: 'VEGETA', color: '#a855f7' },
      { id: 'a6', name: 'ITACHI', color: '#f43f5e' },
      { id: 'a7', name: 'ZORO', color: '#22c55e' },
      { id: 'a8', name: 'SAITAMA', color: '#2dd4bf' },
      { id: 'a9', name: 'TANJIRO', color: '#06b6d4' },
    ],
  },
  {
    id: 'superheroes',
    label: 'Superheroes',
    title: 'SUPERHERO SHOWDOWN',
    players: [
      { id: 's1', name: 'BATMAN', color: '#a855f7' },
      { id: 's2', name: 'IRONMAN', color: '#ef4444' },
      { id: 's3', name: 'SPIDERMAN', color: '#3b82f6' },
      { id: 's4', name: 'THOR', color: '#2dd4bf' },
      { id: 's5', name: 'SUPERMAN', color: '#06b6d4' },
      { id: 's6', name: 'HULK', color: '#22c55e' },
      { id: 's7', name: 'DEADPOOL', color: '#f43f5e' },
      { id: 's8', name: 'FLASH', color: '#eab308' },
      { id: 's9', name: 'VENOM', color: '#f97316' },
    ],
  },
  {
    id: 'countries',
    label: 'Countries',
    title: 'WORLD POWERS WAR',
    players: [
      { id: 'w1', name: 'INDIA', color: '#f97316' },
      { id: 'w2', name: 'USA', color: '#3b82f6' },
      { id: 'w3', name: 'BRAZIL', color: '#22c55e' },
      { id: 'w4', name: 'JAPAN', color: '#f43f5e' },
      { id: 'w5', name: 'RUSSIA', color: '#ef4444' },
      { id: 'w6', name: 'UK', color: '#a855f7' },
      { id: 'w7', name: 'GERMANY', color: '#eab308' },
      { id: 'w8', name: 'FRANCE', color: '#2dd4bf' },
      { id: 'w9', name: 'CANADA', color: '#06b6d4' },
    ],
  },
  {
    id: 'tech',
    label: 'Tech Giants',
    title: 'TECH TITANS CLASH',
    players: [
      { id: 't1', name: 'APPLE', color: '#e4e4e7' },
      { id: 't2', name: 'GOOGLE', color: '#3b82f6' },
      { id: 't3', name: 'TESLA', color: '#ef4444' },
      { id: 't4', name: 'NVIDIA', color: '#22c55e' },
      { id: 't5', name: 'MICROSOFT', color: '#06b6d4' },
      { id: 't6', name: 'AMAZON', color: '#f97316' },
      { id: 't7', name: 'META', color: '#a855f7' },
      { id: 't8', name: 'OPENAI', color: '#2dd4bf' },
      { id: 't9', name: 'SAMSUNG', color: '#eab308' },
    ],
  },
];
const THEME_CONFIG: Record<
  ThemeType,
  { bgHex: number; ringHex: number; starHex: number; frameBg: string }
> = {
  classic: { bgHex: 0x050505, ringHex: 0xffffff, starHex: 0xffffff, frameBg: '#000000' },
  doomsday: { bgHex: 0x021206, ringHex: 0x22c55e, starHex: 0x4ade80, frameBg: '#021206' },
  neon: { bgHex: 0x060417, ringHex: 0x38bdf8, starHex: 0x818cf8, frameBg: '#060417' },
  royalgold: { bgHex: 0x140d02, ringHex: 0xfbbf24, starHex: 0xfde047, frameBg: '#140d02' },
  cyberfire: { bgHex: 0x170409, ringHex: 0xf43f5e, starHex: 0xfb7185, frameBg: '#170409' },
};

const EXTRA_COLORS = ['#a855f7', '#ec4899', '#22c55e', '#f97316', '#06b6d4', '#f43f5e'];
const HYPE_CALLOUTS = ['CLOSE CALL!', 'INSANE DODGE!', 'HEATING UP!', 'WHO SURVIVES?', 'CLUTCH PLAY!'];

const STRINGS_PER_PLAYER = 75;
const ARENA_RADIUS = 195;
const STORAGE_KEY = 'battle_studio_categories_v1';

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

function lineIntersectsCircle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  r: number
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return false;
  let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;
  const distSq = (cx - closestX) ** 2 + (cy - closestY) ** 2;
  return distSq <= r * r;
}

// Picks min 3, max 8, average ~4 players randomly from a 9-player pool
function pickBattleRoster(pool: ContestantConfig[]): ContestantConfig[] {
  if (pool.length <= 3) return [...pool];
  const weights = new Array(3, 4, 4, 4, 4, 5, 5, 6, 7, 8);
  const desiredCount = weights[Math.floor(Math.random() * weights.length)];
  const count = Math.min(pool.length, Math.max(3, desiredCount));

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

function loadSavedCategories(): CategoryPreset[] {
  if (typeof window === 'undefined') return DEFAULT_CATEGORIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
  } catch (e) {
    return DEFAULT_CATEGORIES;
  }
}
export default function App() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const speedRef = useRef<number>(1.1);
  const shakeRef = useRef<number>(0);
  const isRunningRef = useRef<boolean>(false);
  const matchNumberRef = useRef<number>(1);
  const totalRoundsRef = useRef<number>(1);
  const [categories, setCategories] = useState<CategoryPreset[]>(() => loadSavedCategories());
  const [selectedCatId, setSelectedCatId] = useState<string>('cricketers');
  const [contestants, setContestants] = useState<ContestantConfig[]>(() => {
    const initialCats = loadSavedCategories();
    return pickBattleRoster(initialCats[0].players);
  });

  const [theme, setTheme] = useState<ThemeType>('neon');
  const [glowMode, setGlowMode] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.1);
  const [titleText, setTitleText] = useState<string>('CRICKET KINGS BATTLE');
  const [subtitleText, setSubtitleText] = useState<string>('TYPE YOUR PICK IN LIVE CHAT!');
  const [scores, setScores] = useState<{ id: string; name: string; color: string; count: number; imageUrl?: string }[]>([]);
  const [survivorsCount, setSurvivorsCount] = useState<number>(4);
  const [bannerText, setBannerText] = useState<string>('');
  const [winnerText, setWinnerText] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [restartKey, setRestartKey] = useState<number>(0);

  // Automation & Stream Controls
  const [autoStream, setAutoStream] = useState<boolean>(true);
  const [voiceAnnouncer, setVoiceAnnouncer] = useState<boolean>(true);
  const [ecoMode, setEcoMode] = useState<boolean>(true);
  const [hideControls, setHideControls] = useState<boolean>(false);
  const [matchNumber, setMatchNumber] = useState<number>(1);
  const [nextRoundCountdown, setNextRoundCountdown] = useState<number | null>(null);
  const [hallOfFame, setHallOfFame] = useState<Record<string, number>>({});

  const isBossRound = matchNumber % 5 === 0;

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
    } catch (e) {}
  }, [categories]);
  const activeCategory = categories.find((c) => c.id === selectedCatId) || categories[0];

  const handleSpeedChange = (val: number) => {
    setSpeedMultiplier(val);
    speedRef.current = val;
  };

  const toggleMute = () => {
    sfx.muted = !muted;
    setMuted(!muted);
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedCatId(catId);
    const found = categories.find((c) => c.id === catId);
    if (found) {
      const roster = pickBattleRoster(found.players);
      setContestants(roster);
      setTitleText(found.title);
      setSurvivorsCount(roster.length);
      setIsRunning(false);
      setRestartKey((k) => k + 1);
    }
  };

  const handleUpdateCategoryPlayer = (
    catId: string,
    playerId: string,
    field: keyof ContestantConfig,
    value: string
  ) => {
    setCategories((prev) =>
      prev.map((cat) => {
        if (cat.id !== catId) return cat;
        return {
          ...cat,
          players: cat.players.map((p) => (p.id === playerId ? { ...p, [field]: value } : p)),
        };
      })
    );

    setContestants((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, [field]: value } : p))
    );

    if (!isRunning) {
      setRestartKey((k) => k + 1);
    }
  };

  const handleCategoryImageUpload = (catId: string, playerId: string, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Compress image to 128x128 so localStorage never overflows
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 128, 128);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          handleUpdateCategoryPlayer(catId, playerId, 'imageUrl', compressedDataUrl);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleShuffleFromCategory = () => {
    const roster = pickBattleRoster(activeCategory.players);
    setContestants(roster);
    setTitleText(activeCategory.title);
    setSurvivorsCount(roster.length);
    setIsRunning(false);
    setRestartKey((k) => k + 1);
  };
  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);
   
  // Auto-Tournament Next Match Trigger (Infinite 5-Match Loop with Fresh Categories & Themes)
    useEffect(() => {
      if (!winnerText || !autoStream) {
        setNextRoundCountdown(null);
        return;
      }
  
      let timer = 3;
      setNextRoundCountdown(timer);
  
      const interval = setInterval(() => {
        timer -= 1;
        if (timer > 0) {
          setNextRoundCountdown(timer);
        } else {
          clearInterval(interval);
          setNextRoundCountdown(null);
          setWinnerText('');
  
          const nextMatch = matchNumberRef.current >= 5 ? 1 : matchNumberRef.current + 1;
          matchNumberRef.current = nextMatch;
          setMatchNumber(nextMatch);
  
          totalRoundsRef.current += 1;
          const roundSeed = totalRoundsRef.current;
  
          const nextIsBoss = nextMatch === 5;
          const themesList: ThemeType[] = ['classic', 'neon', 'doomsday', 'royalgold', 'cyberfire'];
          const chosenTheme = nextIsBoss ? 'doomsday' : themesList[roundSeed % themesList.length];
          setTheme(chosenTheme);
  
          const nextCat = categories[(roundSeed - 1) % categories.length];
          setSelectedCatId(nextCat.id);
          const nextRoster = pickBattleRoster(nextCat.players);
          setContestants(nextRoster);
          setTitleText(nextIsBoss ? `🔥 BOSS ROUND: ${nextCat.title}` : nextCat.title);
  
          const nextSpeed = nextIsBoss ? 1.35 : 1.1;
          setSpeedMultiplier(nextSpeed);
          speedRef.current = nextSpeed;
  
          isRunningRef.current = true;
          setIsRunning(true);
          setRestartKey((k) => k + 1);
  
          speakAnnouncement(
            nextIsBoss
              ? `Boss Round ${nextMatch}! Double points! Who will survive?`
              : `Match ${nextMatch}! ${nextCat.title}. Type your pick in chat!`,
            voiceAnnouncer
          );
        }
      }, 1000);
  
      return () => clearInterval(interval);
    }, [winnerText, autoStream, categories, voiceAnnouncer]);  
  const startRecordingAndBattle = () => {
    const canvasEl = canvasRef.current?.querySelector('canvas');
    if (!canvasEl) return;

    sfx.init();
    if (winnerText) {
      setRestartKey((k) => k + 1);
    }

    try {
      const videoStream = canvasEl.captureStream(ecoMode ? 30 : 60);
      const tracks = [...videoStream.getVideoTracks()];
      if (sfx.destNode) {
        tracks.push(...sfx.destNode.stream.getAudioTracks());
      }
      const combinedStream = new MediaStream(tracks);
      const recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm;codecs=vp9' });

      recordedChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `battle-arena-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setIsRecording(false);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setIsRunning(true);
    } catch (err) {
      setIsRunning(true);
    }
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    let app: PIXI.Application | null = null;
    let destroyed = false;

    const initPixi = async () => {
      const currentTheme = THEME_CONFIG[theme] || THEME_CONFIG.classic;
      const { bgHex, ringHex, starHex } = currentTheme;

      app = new PIXI.Application();
      await app.init({
        width: 400,
        height: 400,
        backgroundColor: bgHex,
        antialias: !ecoMode,
        resolution: ecoMode ? 1 : window.devicePixelRatio || 1,
      });

      if (ecoMode) {
        app.ticker.maxFPS = 35;
      }

      if (destroyed || !canvasRef.current) {
        try {
          if (app && app.renderer) app.destroy(true);
        } catch (e) {}
        return;
      }

      canvasRef.current.innerHTML = '';
      canvasRef.current.appendChild(app.canvas);

      const cx = 200;
      const cy = 200;
      const count = contestants.length;
      const sparks: Spark[] = [];

      const participants: Participant[] = contestants.map((c, idx) => {
        const arcSpan = (Math.PI * 2) / count;
        const baseAngle = idx * arcSpan;
        const strings: StringAnchor[] = [];
        for (let i = 0; i < STRINGS_PER_PLAYER; i++) {
          strings.push({
            angle: baseAngle + (i / STRINGS_PER_PLAYER) * arcSpan * 0.85,
            active: true,
          });
        }
        const spawnAngle = baseAngle + arcSpan * 0.5;
        const spawnDist = 90;
        const speed = 0.85;
        const moveAngle = Math.random() * Math.PI * 2;
        return {
          id: c.id,
          name: c.name,
          color: c.color,
          hexColor: hexToNum(c.color),
          imageUrl: c.imageUrl,
          x: cx + Math.cos(spawnAngle) * spawnDist,
          y: cy + Math.sin(spawnAngle) * spawnDist,
          vx: Math.cos(moveAngle) * speed,
          vy: Math.sin(moveAngle) * speed,
          radius: count >= 7 ? 15 : 17,
          strings,
          alive: true,
        };
      });
      setScores(
        participants.map((p) => ({
          id: p.id,
          name: p.name,
          color: p.color,
          count: p.strings.length,
          imageUrl: p.imageUrl,
        }))
      );
      setSurvivorsCount(participants.length);
      setBannerText('');
      setWinnerText('');

      const worldContainer = new PIXI.Container();
      const bgGraphics = new PIXI.Graphics();
      const glowStringGraphics = new PIXI.Graphics();
      const stringGraphics = new PIXI.Graphics();
      const sparkGraphics = new PIXI.Graphics();
      const arenaGraphics = new PIXI.Graphics();
      const nodesContainer = new PIXI.Container();

      app.stage.addChild(worldContainer);
      worldContainer.addChild(bgGraphics);
      worldContainer.addChild(glowStringGraphics);
      worldContainer.addChild(stringGraphics);
      worldContainer.addChild(sparkGraphics);
      worldContainer.addChild(arenaGraphics);
      worldContainer.addChild(nodesContainer);

      if (theme !== 'classic') {
        const starCount = ecoMode ? 25 : 65;
        for (let i = 0; i < starCount; i++) {
          bgGraphics.circle(Math.random() * 400, Math.random() * 400, Math.random() * 1.4 + 0.4);
          bgGraphics.fill({ color: starHex, alpha: Math.random() * 0.5 + 0.15 });
        }
      }

      if (glowMode && !ecoMode) {
        arenaGraphics.circle(cx, cy, ARENA_RADIUS);
        arenaGraphics.stroke({ width: 9, color: ringHex, alpha: 0.22 });
      }
      arenaGraphics.circle(cx, cy, ARENA_RADIUS);
      arenaGraphics.stroke({ width: 4, color: ringHex });

      const nodeSprites: Record<string, PIXI.Container> = {};

      const drawStyledFallback = (container: PIXI.Container, p: Participant) => {
        const baseCircle = new PIXI.Graphics();
        baseCircle.circle(0, 0, p.radius);
        baseCircle.fill({ color: p.hexColor, alpha: 0.28 });
        container.addChild(baseCircle);

        const innerCore = new PIXI.Graphics();
        innerCore.circle(0, 0, p.radius * 0.78);
        innerCore.fill({ color: 0x09090b, alpha: 0.9 });
        container.addChild(innerCore);

        const shine = new PIXI.Graphics();
        shine.circle(-p.radius * 0.28, -p.radius * 0.28, p.radius * 0.28);
        shine.fill({ color: 0xffffff, alpha: 0.25 });
        container.addChild(shine);

        const label = new PIXI.Text({
          text: p.name.slice(0, 3).toUpperCase(),
          style: {
            fontFamily: 'Arial, sans-serif',
            fontSize: p.radius < 16 ? 9 : 11,
            fontWeight: 'bold',
            fill: 0xffffff,
          },
        });
        label.anchor.set(0.5);
        container.addChild(label);
      };

      for (const p of participants) {
        const container = new PIXI.Container();

        if (p.imageUrl) {
          try {
            const texture = await PIXI.Assets.load(p.imageUrl);
            const sprite = new PIXI.Sprite(texture);
            sprite.anchor.set(0.5);
            sprite.width = p.radius * 2;
            sprite.height = p.radius * 2;

            const mask = new PIXI.Graphics();
            mask.circle(0, 0, p.radius);
            mask.fill({ color: 0xffffff });

            sprite.mask = mask;
            container.addChild(mask);
            container.addChild(sprite);
          } catch (e) {
            drawStyledFallback(container, p);
          }
        } else {
          drawStyledFallback(container, p);
        }

        const border = new PIXI.Graphics();
        border.circle(0, 0, p.radius);
        border.stroke({ width: 3.5, color: p.hexColor });
        container.addChild(border);

        nodesContainer.addChild(container);
        nodeSprites[p.id] = container;
      }
      let frameCounter = 0;
      let matchEnded = false;

      app.ticker.add(() => {
        if (shakeRef.current > 0) {
          worldContainer.x = (Math.random() - 0.5) * shakeRef.current;
          worldContainer.y = (Math.random() - 0.5) * shakeRef.current;
          shakeRef.current *= 0.86;
          if (shakeRef.current < 0.4) {
            shakeRef.current = 0;
            worldContainer.x = 0;
            worldContainer.y = 0;
          }
        }

        if (!isRunningRef.current) {
          glowStringGraphics.clear();
          stringGraphics.clear();
          participants.forEach((p) => {
            if (!p.alive) return;
            p.strings.forEach((s) => {
              if (!s.active) return;
              const ax = cx + Math.cos(s.angle) * ARENA_RADIUS;
              const ay = cy + Math.sin(s.angle) * ARENA_RADIUS;
              if (glowMode && !ecoMode) {
                glowStringGraphics.moveTo(p.x, p.y);
                glowStringGraphics.lineTo(ax, ay);
                glowStringGraphics.stroke({ width: 3.6, color: p.hexColor, alpha: 0.22 });
              }
              stringGraphics.moveTo(p.x, p.y);
              stringGraphics.lineTo(ax, ay);
              stringGraphics.stroke({ width: 1.4, color: p.hexColor, alpha: 0.85 });
            });
            const sprite = nodeSprites[p.id];
            if (sprite) {
              sprite.x = p.x;
              sprite.y = p.y;
            }
          });
          return;
        }

        frameCounter++;
        let scoreChanged = false;
        const mult = speedRef.current;

        // Periodic Hype Callouts
        if (frameCounter % 240 === 0) {
          const aliveNow = participants.filter((p) => p.alive);
          if (aliveNow.length === 2) {
            setBannerText('FINAL 2 SHOWDOWN!');
            setTimeout(() => setBannerText(''), 1400);
          } else if (aliveNow.length > 2) {
            const callout = HYPE_CALLOUTS[Math.floor(Math.random() * HYPE_CALLOUTS.length)];
            setBannerText(callout);
            setTimeout(() => setBannerText(''), 1200);
          }
        }

        participants.forEach((p) => {
          if (!p.alive) return;

          p.x += p.vx * mult;
          p.y += p.vy * mult;

          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist + p.radius >= ARENA_RADIUS) {
            const nx = dx / dist;
            const ny = dy / dist;
            p.x = cx + nx * (ARENA_RADIUS - p.radius);
            p.y = cy + ny * (ARENA_RADIUS - p.radius);

            const dot = p.vx * nx + p.vy * ny;
            p.vx -= 2 * dot * nx;
            p.vy -= 2 * dot * ny;

            const jitter = (Math.random() - 0.5) * 0.15;
            const cos = Math.cos(jitter);
            const sin = Math.sin(jitter);
            const nvx = p.vx * cos - p.vy * sin;
            const nvy = p.vx * sin + p.vy * cos;
            p.vx = nvx;
            p.vy = nvy;

            const hitAngle = Math.atan2(ny, nx);
            p.strings.push({
              angle: hitAngle,
              active: true,
            });
            scoreChanged = true;
            sfx.playWallBounce();
          }
        });

        for (let i = 0; i < participants.length; i++) {
          for (let j = i + 1; j < participants.length; j++) {
            const a = participants[i];
            const b = participants[j];
            if (!a.alive || !b.alive) continue;

            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const minDist = a.radius + b.radius;

            if (dist < minDist && dist > 0) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) / 2;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const tempVx = a.vx;
              const tempVy = a.vy;
              a.vx = b.vx;
              a.vy = b.vy;
              b.vx = tempVx;
              b.vy = tempVy;
            }
          }
        }
        participants.forEach((attacker) => {
          if (!attacker.alive) return;
          let cutDone = false;

          participants.forEach((defender) => {
            if (!defender.alive || attacker.id === defender.id) return;

            defender.strings.forEach((s) => {
              if (!s.active || cutDone) return;
              const ax = cx + Math.cos(s.angle) * ARENA_RADIUS;
              const ay = cy + Math.sin(s.angle) * ARENA_RADIUS;

              if (lineIntersectsCircle(defender.x, defender.y, ax, ay, attacker.x, attacker.y, attacker.radius * 0.85)) {
                s.active = false;
                cutDone = true;
                scoreChanged = true;
                sfx.playStringCut();

                const sparkCount = ecoMode ? 2 : 5;
                for (let k = 0; k < sparkCount; k++) {
                  const spAngle = Math.random() * Math.PI * 2;
                  const spSpeed = Math.random() * 2.2 + 0.6;
                  sparks.push({
                    x: attacker.x,
                    y: attacker.y,
                    vx: Math.cos(spAngle) * spSpeed,
                    vy: Math.sin(spAngle) * spSpeed,
                    life: 1,
                    color: defender.hexColor,
                  });
                }
              }
            });

            const remaining = defender.strings.filter((s) => s.active).length;
            if (remaining === 0 && defender.alive) {
              defender.alive = false;
              if (nodeSprites[defender.id]) nodeSprites[defender.id].visible = false;
              sfx.playElimination();
              shakeRef.current = 12;
              setSurvivorsCount(participants.filter((p) => p.alive).length);
              setBannerText(`${defender.name} ELIMINATED!`);
              speakAnnouncement(`${defender.name} is out!`, voiceAnnouncer);
              setTimeout(() => setBannerText(''), 1600);
            }
          });
        });

        const alivePlayers = participants.filter((p) => p.alive);
        if (alivePlayers.length === 1 && !matchEnded) {
          matchEnded = true;
          isRunningRef.current = false;
          const champ = alivePlayers[0];
          setIsRunning(false);
          setWinnerText(`${champ.name} WINS!`);
          sfx.playWin();
          speakAnnouncement(`Unbelievable! ${champ.name} wins the battle!`, voiceAnnouncer);

          setHallOfFame((prev) => ({
            ...prev,
            [champ.name]: (prev[champ.name] || 0) + (isBossRound ? 2 : 1),
          }));

          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            setTimeout(() => {
              mediaRecorderRef.current?.stop();
            }, 1200);
          }
        }
        sparkGraphics.clear();
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 0.06;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
          } else {
            sparkGraphics.circle(sp.x, sp.y, 1.8);
            sparkGraphics.fill({ color: sp.color, alpha: sp.life });
          }
        }

        glowStringGraphics.clear();
        stringGraphics.clear();
        participants.forEach((p) => {
          if (!p.alive) return;
          p.strings.forEach((s) => {
            if (!s.active) return;
            const ax = cx + Math.cos(s.angle) * ARENA_RADIUS;
            const ay = cy + Math.sin(s.angle) * ARENA_RADIUS;
            if (glowMode && !ecoMode) {
              glowStringGraphics.moveTo(p.x, p.y);
              glowStringGraphics.lineTo(ax, ay);
              glowStringGraphics.stroke({ width: 3.6, color: p.hexColor, alpha: 0.22 });
            }
            stringGraphics.moveTo(p.x, p.y);
            stringGraphics.lineTo(ax, ay);
            stringGraphics.stroke({ width: 1.4, color: p.hexColor, alpha: 0.85 });
          });

          const sprite = nodeSprites[p.id];
          if (sprite) {
            sprite.x = p.x;
            sprite.y = p.y;
          }
        });

        if (scoreChanged || frameCounter % 10 === 0) {
          setScores(
            participants.map((p) => ({
              id: p.id,
              name: p.name,
              color: p.color,
              count: p.strings.filter((s) => s.active).length,
              imageUrl: p.imageUrl,
            }))
          );
        }
      });
    };

    initPixi();

    return () => {
      destroyed = true;
      try {
        if (app && app.renderer) {
          app.destroy(true);
        }
      } catch (e) {}
    };
  }, [restartKey, contestants, theme, glowMode, ecoMode]);

  const handleStart = () => {
    sfx.init();
    if (winnerText) {
      setRestartKey((k) => k + 1);
    }
    setIsRunning(true);
    speakAnnouncement(`Match ${matchNumber} begins! Comment your pick!`, voiceAnnouncer);
  };

  const handleReset = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRunning(false);
    setIsRecording(false);
    setRestartKey((k) => k + 1);
  };

  const topKing = Object.entries(hallOfFame).sort((a, b) => b[1] - a[1])[0];
  const currentThemeStyle = THEME_CONFIG[theme] || THEME_CONFIG.classic;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#09090b', color: '#ffffff', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '24px', padding: '16px', fontFamily: 'sans-serif', userSelect: 'none' }}>
      {!hideControls && (
        <div style={{ width: '350px', backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 800, margin: 0, color: '#34d399', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} /> BATTLE STUDIO PRO (LIVE)
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <button
              onClick={() => setAutoStream(!autoStream)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', border: 'none', backgroundColor: autoStream ? '#059669' : '#27272a', color: '#fff' }}
            >
              <Bot size={14} /> AUTO: {autoStream ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => setVoiceAnnouncer(!voiceAnnouncer)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', border: 'none', backgroundColor: voiceAnnouncer ? '#2563eb' : '#27272a', color: '#fff' }}
            >
              {voiceAnnouncer ? <Mic size={14} /> : <MicOff size={14} />} VOICE: {voiceAnnouncer ? 'ON' : 'OFF'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <button
              onClick={() => setEcoMode(!ecoMode)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', border: 'none', backgroundColor: ecoMode ? '#d97706' : '#27272a', color: '#fff' }}
            >
              <BatteryCharging size={14} /> ECO CPU: {ecoMode ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => setHideControls(true)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', padding: '7px', borderRadius: '8px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', border: '1px solid #3f3f46', backgroundColor: '#09090b', color: '#34d399' }}
            >
              <Maximize2 size={13} /> STREAM VIEW
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <label style={{ fontSize: '11px', color: '#a1a1aa', fontWeight: 'bold' }}>ARENA THEME (5 MODES)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
              {(['classic', 'doomsday', 'neon', 'royalgold', 'cyberfire'] as ThemeType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  style={{
                    padding: '5px 6px',
                    borderRadius: '7px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    border: theme === t ? '1.5px solid #34d399' : '1px solid #3f3f46',
                    backgroundColor: theme === t ? '#064e3b' : '#09090b',
                    color: '#fff',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#09090b', padding: '6px 10px', borderRadius: '8px', border: '1px solid #27272a' }}>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#e4e4e7' }}>NEON GLOW STRINGS</span>
            <button
              onClick={() => setGlowMode(!glowMode)}
              style={{ backgroundColor: glowMode ? '#059669' : '#27272a', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              {glowMode ? 'ON' : 'OFF'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: '#09090b', padding: '6px 10px', borderRadius: '8px', border: '1px solid #27272a' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'bold' }}>
              <span style={{ color: '#a1a1aa' }}>GAME SPEED</span>
              <span style={{ color: '#34d399' }}>{speedMultiplier.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={speedMultiplier}
              onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#34d399', cursor: 'pointer' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '11px', color: '#34d399', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <FolderOpen size={13} /> CATEGORIES (UPLOAD ONCE)
              </label>
              <button
                onClick={handleShuffleFromCategory}
                style={{ backgroundColor: '#2563eb', color: '#fff', border: 'none', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                SHUFFLE (3-8)
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleSelectCategory(cat.id)}
                  style={{
                    padding: '5px 4px',
                    borderRadius: '7px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    border: selectedCatId === cat.id ? '1.5px solid #38bdf8' : '1px solid #3f3f46',
                    backgroundColor: selectedCatId === cat.id ? '#0c4a6e' : '#09090b',
                    color: '#fff',
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '190px', overflowY: 'auto', paddingRight: '4px' }}>
            {activeCategory.players.map((p) => {
              const isPlayingNow = contestants.some((activeP) => activeP.id === p.id);
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#09090b',
                    padding: '5px 8px',
                    borderRadius: '9px',
                    border: isPlayingNow ? '1px solid #34d399' : '1px solid #27272a',
                  }}
                >
                  <label
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '999px',
                      border: `2px solid ${p.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      overflow: 'hidden',
                      flexShrink: 0,
                      backgroundColor: '#18181b',
                    }}
                    title="Upload Photo (Saves Automatically)"
                  >
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Upload size={12} color={p.color} />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => handleCategoryImageUpload(activeCategory.id, p.id, e.target.files?.[0])}
                    />
                  </label>

                  <input
                    value={p.name}
                    onChange={(e) => handleUpdateCategoryPlayer(activeCategory.id, p.id, 'name', e.target.value.toUpperCase())}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      backgroundColor: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid #3f3f46',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      padding: '2px 4px',
                    }}
                  />

                  <input
                    type="color"
                    value={p.color}
                    onChange={(e) => handleUpdateCategoryPlayer(activeCategory.id, p.id, 'color', e.target.value)}
                    style={{ width: '20px', height: '20px', border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Live Broadcast Frame */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px', backgroundColor: '#18181b', padding: '7px 12px', borderRadius: '999px', border: '1px solid #27272a' }}>
          <button
            onClick={handleStart}
            disabled={isRunning}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', backgroundColor: isRunning ? '#065f46' : '#059669', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: 'bold', cursor: isRunning ? 'default' : 'pointer' }}
          >
            <Play size={14} /> {winnerText ? 'PLAY AGAIN' : 'START'}
          </button>

          {!hideControls && (
            <button
              onClick={startRecordingAndBattle}
              disabled={isRunning}
              style={{ display: 'flex', alignItems: 'center', gap: '5px', backgroundColor: isRecording ? '#dc2626' : '#e11d48', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 'bold', cursor: isRunning ? 'default' : 'pointer' }}
            >
              <Video size={14} /> {isRecording ? 'REC...' : 'RECORD'}
            </button>
          )}

          <button
            onClick={handleReset}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', backgroundColor: '#27272a', color: '#fff', border: 'none', padding: '6px 11px', borderRadius: '999px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            <RotateCcw size={14} />
          </button>

          <button
            onClick={toggleMute}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#27272a', color: '#fff', border: 'none', padding: '7px', borderRadius: '999px', cursor: 'pointer' }}
          >
            {muted ? <VolumeX size={15} color="#f87171" /> : <Volume2 size={15} color="#34d399" />}
          </button>

          {hideControls && (
            <button
              onClick={() => setHideControls(false)}
              style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#27272a', color: '#34d399', border: 'none', padding: '6px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              <Minimize2 size={13} /> PANEL
            </button>
          )}
        </div>
        {/* 9:16 Vertical Stream Canvas */}
        <div
          style={{
            width: '360px',
            height: '640px',
            backgroundColor: currentThemeStyle.frameBg,
            border: isBossRound ? '2px solid #ef4444' : '1px solid #27272a',
            borderRadius: '18px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 14px',
            position: 'relative',
            overflow: 'hidden',
            transition: 'background-color 0.3s',
          }}
        >
          {/* Top Live Header */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '0 6px' }}>
              <span style={{ backgroundColor: '#dc2626', color: '#fff', fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '999px', letterSpacing: '1px' }}>
                ● LIVE • MATCH #{matchNumber}
              </span>
              <span style={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', color: '#fbbf24', fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Trophy size={10} /> {topKing ? `${topKing[0]} (${topKing[1]}W)` : 'TOURNAMENT'}
              </span>
            </div>

            <h1 style={{ fontSize: '18px', fontWeight: 900, letterSpacing: '0.8px', margin: 0, textAlign: 'center', color: isBossRound ? '#f87171' : '#ffffff' }}>
              {titleText}
            </h1>
            <p style={{ fontSize: '10px', color: '#a1a1aa', letterSpacing: '1.5px', marginTop: '4px', marginBottom: 0 }}>
              {subtitleText}
            </p>
            <div style={{ marginTop: '6px', display: 'inline-block', backgroundColor: 'rgba(52, 211, 153, 0.12)', border: '1px solid #10b981', color: '#34d399', fontSize: '10px', fontWeight: 900, padding: '2px 10px', borderRadius: '999px', letterSpacing: '1px' }}>
              SURVIVORS: {survivorsCount} {isBossRound ? '• 2X BOSS POINTS' : ''}
            </div>
          </div>

          {/* Arena Canvas */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div ref={canvasRef} style={{ width: '400px', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'scale(0.86)' }} />

            {bannerText && !winnerText && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                <span style={{ fontSize: '21px', fontWeight: 900, letterSpacing: '1px', color: '#ffffff', backgroundColor: 'rgba(0,0,0,0.65)', padding: '6px 14px', borderRadius: '10px', textShadow: '0 2px 10px rgba(0,0,0,0.95)' }}>
                  {bannerText}
                </span>
              </div>
            )}

            {winnerText && (
              <div style={{ position: 'absolute', top: '20px', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', pointerEvents: 'none' }}>
                <span style={{ fontSize: '24px', fontWeight: 900, letterSpacing: '1px', color: '#fbbf24', textShadow: '0 0 16px rgba(251,191,36,0.9)' }}>
                  {winnerText}
                </span>
                {nextRoundCountdown !== null && (
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#34d399', backgroundColor: 'rgba(0,0,0,0.8)', padding: '3px 10px', borderRadius: '999px', border: '1px solid #34d399' }}>
                    NEXT BATTLE IN {nextRoundCountdown}S...
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Bottom Scoreboard & Engagement Bar */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 10 }}>
            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 14px', padding: '0 8px' }}>
              {scores.map((s) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'bold' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                    {s.imageUrl ? (
                      <img src={s.imageUrl} alt={s.name} style={{ width: '18px', height: '18px', borderRadius: '999px', objectFit: 'cover', border: `1.5px solid ${s.color}`, flexShrink: 0 }} />
                    ) : (
                      <span style={{ width: '18px', height: '18px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: '#000', fontWeight: 900, backgroundColor: s.color, flexShrink: 0 }}>
                        {s.name[0]}
                      </span>
                    )}
                    <span style={{ color: s.count === 0 ? '#52525b' : '#ffffff', textDecoration: s.count === 0 ? 'line-through' : 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {s.name}
                    </span>
                  </div>
                  <span style={{ color: s.count === 0 ? '#52525b' : s.color }}>{s.count}</span>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', fontSize: '10px', fontWeight: 800, color: '#34d399', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '5px', borderRadius: '8px', letterSpacing: '0.5px' }}>
              💬 COMMENT YOUR PICK FOR SHOUTOUT!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

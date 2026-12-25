import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CABINET, LOAN_AMOUNT, START_WALLET } from "./data";

export interface AppliedJob {
  id: string;
  title: string;
  appliedAt: number;
}

export interface CustomJobRecord {
  id: string;
  title: string;
  verdict: string;
}

export interface LawProposal {
  id: string;
  text: string;
  verdict: string;
  createdAt: number;
}

export interface CheckResult {
  name: string;
  caseNumber: string;
  caseIndex: number;
  createdAt: number;
}

export interface DiagnosisRecord {
  symptomId: string;
  name: string;
  certNumber: string;
  createdAt: number;
}

export interface OrderLine {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface OrderRecord {
  number: string;
  lines: OrderLine[];
  total: number;
  createdAt: number;
}

export interface AppState {
  version: number;
  sworn: boolean;
  onDuty: boolean;
  visitedCities3D: string[];
  visitedBuildings: string[];
  lawVotes: Record<string, "for" | "against">;
  proposedLaws: LawProposal[];
  constitutionRead: string[];
  oathTaken: boolean;
  decreesRead: string[];
  ministerTasks: Record<string, number>;
  lastMinisterTask: Record<string, string>;
  likedPeople: string[];
  jobs: AppliedJob[];
  customJobs: CustomJobRecord[];
  checksDone: number;
  lastCheck: CheckResult | null;
  pardoned: string[];
  diagnosis: DiagnosisRecord | null;
  diagnosisCount: number;
  ambulanceCalls: number;
  wallet: number;
  debt: number;
  tray: Record<string, number>;
  orders: OrderRecord[];
  duelsWon: string[];
  pollVote: "yes" | "no" | null;
  readNews: string[];
  achievements: string[];
  adultUnlocked: boolean;
}

const STORAGE_KEY = "dipsikostan_save_v1";

export const DEFAULT_STATE: AppState = {
  version: 1,
  sworn: false,
  onDuty: false,
  visitedCities3D: [],
  visitedBuildings: [],
  lawVotes: {},
  proposedLaws: [],
  constitutionRead: [],
  oathTaken: false,
  decreesRead: [],
  ministerTasks: {},
  lastMinisterTask: {},
  likedPeople: [],
  jobs: [],
  customJobs: [],
  checksDone: 0,
  lastCheck: null,
  pardoned: [],
  diagnosis: null,
  diagnosisCount: 0,
  ambulanceCalls: 0,
  wallet: START_WALLET,
  debt: 0,
  tray: {},
  orders: [],
  duelsWon: [],
  pollVote: null,
  readNews: [],
  achievements: [],
  adultUnlocked: false,
};

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "sworn", icon: "🐋", title: "Присягнул(а) Киту", description: "Вступить в должность вице-президента по мокрым делам." },
  { id: "oath", icon: "📜", title: "Верный 6–7", description: "Присягнуть Конституции Дипсикостана." },
  { id: "explorer", icon: "🌍", title: "Картограф 3D", description: "Посетить пять городов в 3D-режиме." },
  { id: "architect", icon: "🏗️", title: "Ревизор зданий", description: "Осмотреть пять разных зданий в 3D-городах." },
  { id: "legislator", icon: "⚖️", title: "Законотворец", description: "Проголосовать по трём законам." },
  { id: "constitution", icon: "📖", title: "Знаток Конституции", description: "Открыть пять глав Конституции." },
  { id: "executor", icon: "🖋️", title: "Исполнитель указов", description: "Ознакомиться с шестью указами Кита." },
  { id: "hr", icon: "🗂️", title: "Кадровик", description: "Выдать министрам три поручения." },
  { id: "fan", icon: "💛", title: "Фанат народа", description: "Поставить лайки трём народным звёздам." },
  { id: "worker", icon: "🧹", title: "Труженик 24/7", description: "Устроиться на работу или учредить свою должность." },
  { id: "sheriff", icon: "🚨", title: "Народный следователь", description: "Проверить гражданина или помиловать заключённого." },
  { id: "patient", icon: "🩺", title: "Официально болен", description: "Получить диагноз и справку от Доктора Рассола." },
  { id: "gourmet", icon: "🍽️", title: "Гурман 24/7", description: "Сделать заказ в госбуфете «Сикс-Севевен»." },
  { id: "winner", icon: "🏆", title: "Гроза нейросетей", description: "Победить любого ИИ-соседа на дуэли." },
  { id: "adult", icon: "🔞", title: "Свидетель 18+", description: "Пройти возрастной шлагбаум и войти в ночной Дипсикостан." },
];

function earnedIds(s: AppState): string[] {
  const earned: string[] = [];
  if (s.sworn) earned.push("sworn");
  if (s.oathTaken) earned.push("oath");
  if (s.visitedCities3D.length >= 5) earned.push("explorer");
  if (s.visitedBuildings.length >= 5) earned.push("architect");
  if (Object.keys(s.lawVotes).length >= 3) earned.push("legislator");
  if (s.constitutionRead.length >= 5) earned.push("constitution");
  if (s.decreesRead.length >= 6) earned.push("executor");
  const tasks = Object.values(s.ministerTasks).reduce((sum, n) => sum + n, 0);
  if (tasks >= 3) earned.push("hr");
  if (s.likedPeople.length >= 3) earned.push("fan");
  if (s.jobs.length > 0 || s.customJobs.length > 0) earned.push("worker");
  if (s.checksDone > 0 || s.pardoned.length > 0) earned.push("sheriff");
  if (s.diagnosis) earned.push("patient");
  if (s.orders.length > 0) earned.push("gourmet");
  if (s.duelsWon.length > 0) earned.push("winner");
  if (s.adultUnlocked) earned.push("adult");
  return earned;
}

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<AppState> | null;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export interface ToastItem {
  id: number;
  text: string;
  icon: string;
}

type UpdateArg = Partial<AppState> | ((prev: AppState) => Partial<AppState>);

interface AppContextValue {
  state: AppState;
  update: (patch: UpdateArg) => void;
  reset: () => void;
  toasts: ToastItem[];
  pushToast: (text: string, icon?: string) => void;
  dismissToast: (id: number) => void;
  profileOpen: boolean;
  setProfileOpen: (open: boolean) => void;
  celebrate: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function celebrate(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  const pieces = ["🐋", "💸", "🐝", "🌀", "✨", "6️⃣", "7️⃣", "🐋"];
  for (let i = 0; i < 34; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = pieces[i % pieces.length];
    piece.style.left = `${4 + Math.random() * 92}vw`;
    piece.style.fontSize = `${0.9 + Math.random() * 1.3}rem`;
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 260}px`);
    piece.style.setProperty("--spin", `${(Math.random() - 0.5) * 1080}deg`);
    piece.style.animationDelay = `${Math.random() * 0.35}s`;
    piece.style.animationDuration = `${1.6 + Math.random() * 0.9}s`;
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 3200);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const toastSeq = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be unavailable; the country still works for this visit.
    }
  }, [state]);

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, icon = "🐋") => {
      const id = ++toastSeq.current;
      setToasts((prev) => [...prev.slice(-3), { id, text, icon }]);
      const timer = window.setTimeout(() => dismissToast(id), 4800);
      timers.current.push(timer);
    },
    [dismissToast],
  );

  const update = useCallback((patch: UpdateArg) => {
    setState((prev) => {
      const nextPatch = typeof patch === "function" ? patch(prev) : patch;
      return { ...prev, ...nextPatch };
    });
  }, []);

  const reset = useCallback(() => {
    setState({ ...DEFAULT_STATE, achievements: [] });
    pushToast("Дипсикостан перезапущен. Награды, киты и долги обнулены. Кит говорит, что так и было.", "🔄");
  }, [pushToast]);

  useEffect(() => {
    const newlyEarned = earnedIds(state).filter((id) => !state.achievements.includes(id));
    if (newlyEarned.length === 0) return;
    setState((prev) => ({
      ...prev,
      achievements: [...prev.achievements, ...newlyEarned.filter((id) => !prev.achievements.includes(id))],
    }));
    for (const id of newlyEarned) {
      const achievement = ACHIEVEMENTS.find((item) => item.id === id);
      if (achievement) pushToast(`Новая награда: «${achievement.title}». ${achievement.description}`, achievement.icon);
    }
  }, [state, pushToast]);

  const value = useMemo<AppContextValue>(
    () => ({ state, update, reset, toasts, pushToast, dismissToast, profileOpen, setProfileOpen, celebrate }),
    [state, update, reset, toasts, pushToast, dismissToast, profileOpen],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function taskCount(state: AppState): number {
  return Object.values(state.ministerTasks).reduce((sum, n) => sum + n, 0);
}

export function nextLoanAmount(): number {
  return LOAN_AMOUNT;
}

"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { dayRound, DAY, EPOCH, empty, merge, type Progress } from "@/lib/game";
import { validate } from "@/lib/validate";

type Identity = { id: string; name: string } | null;
type Store = {
  data: Progress;
  ready: boolean;
  today: number;
  user: Identity;
  configured: boolean;
  notice: string;
  update: (fn: (p: Progress) => Progress) => void;
};
const Context = createContext<Store | null>(null);
const guestKey = "zeroshot:v1:guest";
function read(key: string) {
  const raw = localStorage.getItem(key);
  return raw ? (validate(JSON.parse(raw)) ?? empty()) : empty();
}
export function Player({
  children,
  user,
  configured,
  initialDay,
}: {
  children: React.ReactNode;
  user: Identity;
  configured: boolean;
  initialDay: number;
}) {
  const key = user ? "zeroshot:v1:github:" + user.id : guestKey;
  const current = useRef<Progress>(empty());
  const [data, setData] = useState<Progress>(empty);
  const [ready, setReady] = useState(false),
    [notice, setNotice] = useState("");
  const [today, setToday] = useState(initialDay);
  const [retry, setRetry] = useState(0);
  const update = useCallback(
    (fn: (p: Progress) => Progress) => {
      let previous = current.current;
      try {
        previous = merge(previous, read(key));
      } catch {}
      const next = fn(previous);
      current.current = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        setNotice(
          "Browser storage is unavailable. Keep this tab open to retain this round.",
        );
      }
      setData(next);
    },
    [key],
  );
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      const now = Date.now();
      const n = dayRound(now);
      setToday(n);
      timer = setTimeout(tick, Math.max(50, EPOCH + n * DAY - now + 20));
    };
    tick();
    window.addEventListener("focus", tick);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", tick);
    };
  }, []);
  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      let value = empty();
      try {
        value = read(key);
        if (user && localStorage.getItem(guestKey)) {
          value = merge(value, read(guestKey));
          localStorage.setItem(key, JSON.stringify(value));
          localStorage.removeItem(guestKey);
        }
      } catch {
        setNotice(
          "Browser storage could not be read. This tab can still play.",
        );
      }
      current.current = value;
      setData(value);
      setReady(true);
    });
    const onStorage = (event: StorageEvent) => {
      if (event.key === key && event.newValue) {
        try {
          const other = validate(JSON.parse(event.newValue));
          if (other) {
            const next = merge(current.current, other);
            current.current = next;
            setData(next);
          }
        } catch {}
      }
    };
    const onOnline = () => setRetry((v) => v + 1);
    window.addEventListener("storage", onStorage);
    window.addEventListener("online", onOnline);
    window.addEventListener("focus", onOnline);
    return () => {
      mounted = false;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("focus", onOnline);
    };
  }, [key, user]);
  useEffect(() => {
    if (!ready || !user) return;
    const controller = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout>;
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
          signal: controller.signal,
        });
        if (!response.ok) throw Error("sync");
        const server = validate(await response.json());
        if (!server) throw Error("sync");
        const next = merge(current.current, server);
        if (JSON.stringify(next) !== JSON.stringify(current.current))
          update(() => next);
        setNotice("");
      } catch {
        if (!controller.signal.aborted) {
          setNotice("Account sync is paused. Your progress is on this device.");
          retryTimer = setTimeout(() => setRetry((v) => v + 1), 30000);
        }
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      clearTimeout(retryTimer);
      controller.abort();
    };
  }, [data, ready, user, update, retry]);
  return (
    <Context.Provider
      value={{ data, ready, today, user, configured, notice, update }}
    >
      {children}
    </Context.Provider>
  );
}
export function usePlayer() {
  const store = useContext(Context);
  if (!store) throw Error("Missing player");
  return store;
}

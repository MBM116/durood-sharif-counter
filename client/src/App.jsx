import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "./api";
import { MONTHS } from "./constants";
import Header from "./components/Header";
import MonthCard from "./components/MonthCard";
import YearChart from "./components/YearChart";
import YearlySummary from "./components/YearlySummary";
import MonthlySummary from "./components/MonthlySummary";
import CounterTabs from "./components/CounterTabs";
import { useCountUp } from "./hooks/useCountUp";

export default function App() {
  const [years, setYears] = useState([]);
  const [year, setYear] = useState(null);
  const [counters, setCounters] = useState([]);
  const [days, setDays] = useState(Array(12).fill(31));
  const [countsByCounter, setCountsByCounter] = useState({});
  const [drafts, setDrafts] = useState({});
  const [activeCounterId, setActiveCounterId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const timers = useRef({});
  const nameTimers = useRef({});
  const countsRef = useRef({});
  useEffect(() => {
    countsRef.current = countsByCounter;
  }, [countsByCounter]);

  const notify = useCallback((msg, kind = "info") => {
    setToast({ msg, kind, id: Date.now() });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadYear = useCallback(
    async (y) => {
      Object.values(timers.current).forEach(clearTimeout);
      timers.current = {};
      setSaving(false);
      setDrafts({});
      setLoading(true);
      try {
        const data = await api.year(y);
        setCounters(data.counters);
        setDays(data.daysInMonth);
        setCountsByCounter(data.countsByCounter || {});
        setYear(y);
        setActiveCounterId((prev) => {
          if (prev && data.counters.some((c) => c.id === prev)) return prev;
          return data.counters[0]?.id ?? null;
        });
      } catch (err) {
        notify(err.message, "error");
      } finally {
        setLoading(false);
      }
    },
    [notify],
  );

  useEffect(() => {
    (async () => {
      try {
        const list = await api.years();
        setYears(list);
        const initial = list.includes(2027) ? 2027 : list[0];
        if (initial) await loadYear(initial);
        else setLoading(false);
      } catch (err) {
        notify(err.message, "error");
        setLoading(false);
      }
    })();
  }, [loadYear, notify]);

  useEffect(
    () => () => {
      Object.values(timers.current).forEach(clearTimeout);
      Object.values(nameTimers.current).forEach(clearTimeout);
    },
    [],
  );

  /* ---- derived totals ---- */
  const monthlyByCounter = useMemo(() => {
    const result = {};
    for (const c of counters) {
      const arr = Array(12).fill(0);
      const cCounts = countsByCounter[c.id] || {};
      for (const [key, val] of Object.entries(cCounts)) {
        const m = Number(key.split("-")[0]);
        if (m >= 1 && m <= 12) arr[m - 1] += val;
      }
      result[c.id] = arr;
    }
    return result;
  }, [counters, countsByCounter]);

  const monthlyGrandTotals = useMemo(() => {
    const arr = Array(12).fill(0);
    for (const c of counters)
      (monthlyByCounter[c.id] || []).forEach((t, i) => (arr[i] += t));
    return arr;
  }, [counters, monthlyByCounter]);

  const counterGrandTotals = useMemo(() => {
    const r = {};
    for (const c of counters)
      r[c.id] = (monthlyByCounter[c.id] || []).reduce((a, b) => a + b, 0);
    return r;
  }, [counters, monthlyByCounter]);

  const grandTotal = useMemo(
    () => monthlyGrandTotals.reduce((a, b) => a + b, 0),
    [monthlyGrandTotals],
  );

  const activeDays = useMemo(() => {
    const set = new Set();
    for (const c of counters) {
      for (const [k, v] of Object.entries(countsByCounter[c.id] || {})) {
        if (v > 0) set.add(k);
      }
    }
    return set.size;
  }, [counters, countsByCounter]);

  /* ---- count change ---- */
  const handleCountChange = useCallback(
    (counterId, month, day, rawValue) => {
      if (!year) return;
      const key = `${month}-${day}`;
      const draftKey = `${counterId}:${key}`;
      const raw = String(rawValue).replace(/[^\d]/g, "").slice(0, 9);
      const clean = raw === "" ? 0 : parseInt(raw, 10);

      setDrafts((d) => ({ ...d, [draftKey]: raw }));
      setCountsByCounter((prev) => {
        const next = { ...prev };
        const cc = { ...(next[counterId] || {}) };
        if (clean === 0) delete cc[key];
        else cc[key] = clean;
        next[counterId] = cc;
        return next;
      });

      setSaving(true);
      clearTimeout(timers.current[draftKey]);
      timers.current[draftKey] = setTimeout(async () => {
        try {
          await api.setCount(year, counterId, month, day, clean);
        } catch (err) {
          notify(err.message, "error");
        } finally {
          delete timers.current[draftKey];
          if (Object.keys(timers.current).length === 0) setSaving(false);
        }
      }, 450);
    },
    [year, notify],
  );

  const handleBlur = useCallback(
    (counterId, month, day) => {
      if (!year) return;
      const key = `${month}-${day}`;
      const draftKey = `${counterId}:${key}`;
      setDrafts((d) => {
        if (!(draftKey in d)) return d;
        const n = { ...d };
        delete n[draftKey];
        return n;
      });
      if (timers.current[draftKey]) {
        clearTimeout(timers.current[draftKey]);
        delete timers.current[draftKey];
        const val = (countsRef.current[counterId] || {})[key] ?? 0;
        api
          .setCount(year, counterId, month, day, val)
          .catch((err) => notify(err.message, "error"));
        if (Object.keys(timers.current).length === 0) setSaving(false);
      }
    },
    [year, notify],
  );

  /* ---- years ---- */
  const addYear = useCallback(
    async (y) => {
      try {
        await api.addYear(y);
        setYears(await api.years());
        await loadYear(y);
        notify(`${y} added — counts start empty.`, "success");
      } catch (err) {
        notify(err.message, "error");
      }
    },
    [loadYear, notify],
  );

  /* ---- counters ---- */
  const addCounter = useCallback(
    async (name) => {
      if (!year) return;
      try {
        const created = await api.addCounter(year, name);
        setCounters((prev) => [...prev, created]);
        setCountsByCounter((prev) => ({ ...prev, [created.id]: {} }));
        setActiveCounterId(created.id);
        notify(`Counter "${created.name}" added.`, "success");
      } catch (err) {
        notify(err.message, "error");
      }
    },
    [year, notify],
  );

  const renameCounter = useCallback(
    (id, name) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setCounters((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name: trimmed } : c)),
      );
      clearTimeout(nameTimers.current[id]);
      nameTimers.current[id] = setTimeout(() => {
        api
          .renameCounter(id, trimmed)
          .catch((err) => notify(err.message, "error"));
      }, 400);
    },
    [notify],
  );

  const deleteCounter = useCallback(
    async (id) => {
      if (!year) return;
      const target = counters.find((c) => c.id === id);
      try {
        await api.deleteCounter(id);

        const prefix = `${id}:`;
        for (const k of Object.keys(timers.current)) {
          if (k.startsWith(prefix)) {
            clearTimeout(timers.current[k]);
            delete timers.current[k];
          }
        }
        setDrafts((d) => {
          const n = { ...d };
          for (const k of Object.keys(n)) if (k.startsWith(prefix)) delete n[k];
          return n;
        });

        setCounters((prev) => prev.filter((c) => c.id !== id));
        setCountsByCounter((prev) => {
          const n = { ...prev };
          delete n[id];
          return n;
        });
        setActiveCounterId((prev) => {
          if (prev === id) {
            const remaining = counters.filter((c) => c.id !== id);
            return remaining[0]?.id ?? null;
          }
          return prev;
        });

        if (Object.keys(timers.current).length === 0) setSaving(false);
        notify(`${target?.name ?? "Counter"} deleted from ${year}.`, "info");
      } catch (err) {
        notify(err.message, "error");
      }
    },
    [year, counters, notify],
  );

  const displayTotal = useCountUp(grandTotal, 900);

  if (loading && !year) {
    return (
      <div className="min-h-screen grid place-items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 rounded-full border-2 border-gold/30 border-t-gold animate-spin" />
          <p className="text-sm tracking-[0.3em] uppercase text-white/40">
            Loading
          </p>
        </motion.div>
      </div>
    );
  }

  const activeCounter = counters.find((c) => c.id === activeCounterId) || null;
  const activeCounts = activeCounterId
    ? countsByCounter[activeCounterId] || {}
    : {};
  const activeMonthly = activeCounterId
    ? monthlyByCounter[activeCounterId] || []
    : [];
  const activeMax = Math.max(1, ...activeMonthly);

  return (
    <div className="min-h-screen">
      <Header
        years={years}
        year={year}
        onSelect={loadYear}
        onAddYear={addYear}
        saving={saving}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-8 pb-24">
        {/* HERO */}
        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.35fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl border border-gold/20 bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 p-8"
          >
            <div className="pointer-events-none absolute -top-28 -right-20 w-72 h-72 rounded-full bg-gold/15 blur-3xl" />
            <p className="text-[11px] uppercase tracking-[0.35em] text-white/40">
              Grand Total · {year ?? "—"}
            </p>
            <p className="mt-3 font-display text-5xl sm:text-6xl tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-gold to-gold-dark">
              {displayTotal.toLocaleString()}
            </p>
            <p className="mt-2 text-xs text-white/40">
              Across {counters.length} counter{counters.length === 1 ? "" : "s"}
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <StatChip label="Active Days" value={activeDays} />
              <StatChip label="Counters" value={counters.length} />
            </div>
          </motion.div>

          <YearChart
            counters={counters}
            monthlyByCounter={monthlyByCounter}
            year={year}
          />
        </section>

        {/* YEARLY SUMMARY */}
        <section className="mt-8">
          <YearlySummary
            year={year}
            counters={counters}
            counterGrandTotals={counterGrandTotals}
            monthlyByCounter={monthlyByCounter}
            grandTotal={grandTotal}
          />
        </section>

        {/* MONTHLY SUMMARY */}
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display tracking-[0.25em] text-sm text-gold-light uppercase">
              Monthly Summary · All Counters
            </h2>
            <span className="text-[11px] text-white/35">{year}</span>
          </div>
          <MonthlySummary
            counters={counters}
            monthlyByCounter={monthlyByCounter}
            counterGrandTotals={counterGrandTotals}
            monthlyGrandTotals={monthlyGrandTotals}
            grandTotal={grandTotal}
          />
        </section>

        {/* COUNTER TABS */}
        <section className="mt-10">
          <CounterTabs
            counters={counters}
            activeId={activeCounterId}
            year={year}
            onSelect={setActiveCounterId}
            onAdd={addCounter}
            onDelete={deleteCounter}
            totals={counterGrandTotals}
          />
        </section>

        {/* GRID / EMPTY STATE */}
        <section className="mt-6">
          {counters.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-dashed border-gold/20 bg-ink-800/40 p-12 text-center"
            >
              <p className="font-display text-lg text-white/60 mb-2">
                No counters for {year}
              </p>
              <p className="text-sm text-white/40">
                Click <span className="text-gold">+ Add Counter</span> above to
                create your first counter for this year.
              </p>
            </motion.div>
          ) : activeCounter ? (
            <>
              <motion.div
                key={activeCounter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="flex flex-wrap items-end justify-between gap-4 mb-5"
              >
                <div className="flex-1 min-w-[200px]">
                  <label className="text-[10px] uppercase tracking-[0.3em] text-white/40 block mb-2">
                    Counter Title (editable)
                  </label>
                  <CounterTitleInput
                    counter={activeCounter}
                    onRename={renameCounter}
                  />
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/40 mb-1">
                    Counter Total
                  </p>
                  <p className="font-display text-3xl text-gold tabular-nums">
                    {(
                      counterGrandTotals[activeCounter.id] || 0
                    ).toLocaleString()}
                  </p>
                </div>
              </motion.div>

              <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {MONTHS.map((name, i) => (
                  <MonthCard
                    key={`${activeCounter.id}-${year}-${i}`}
                    index={i}
                    name={name}
                    monthIndex={i}
                    year={year}
                    counterId={activeCounter.id}
                    days={days[i]}
                    counts={activeCounts}
                    drafts={drafts}
                    total={activeMonthly[i] || 0}
                    maxTotal={activeMax}
                    onChange={handleCountChange}
                    onBlur={handleBlur}
                  />
                ))}
              </div>
            </>
          ) : null}
        </section>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className={`fixed bottom-6 right-6 z-50 rounded-xl px-5 py-3 text-sm shadow-2xl backdrop-blur-xl border ${
              toast.kind === "error"
                ? "bg-rose-500/15 border-rose-400/40 text-rose-200"
                : "bg-gold/15 border-gold/40 text-gold-light"
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatChip({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <p className="text-[10px] uppercase tracking-[0.25em] text-white/35">
        {label}
      </p>
      <p className="mt-1 font-display text-lg text-gold-light tabular-nums">
        {value}
      </p>
    </div>
  );
}

function CounterTitleInput({ counter, onRename }) {
  const [value, setValue] = useState(counter.name);
  const taRef = useRef(null);

  useEffect(() => {
    setValue(counter.name);
  }, [counter.id]);

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${ta.scrollHeight}px`;
  }, [value]);

  const handleBlur = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setValue(counter.name);
      return;
    }
    if (trimmed !== counter.name) onRename(counter.id, trimmed);
  };

  return (
    <textarea
      ref={taRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      rows={1}
      maxLength={2000}
      aria-label="Counter title"
      className="w-full font-display text-2xl sm:text-3xl bg-transparent border-b border-gold/30 focus:border-gold text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-gold to-gold-dark outline-none pb-1 transition resize-none overflow-hidden leading-tight whitespace-pre-wrap break-words"
    />
  );
}

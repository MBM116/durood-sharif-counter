import { motion } from "framer-motion";
import { MONTHS } from "../constants";

export default function YearlySummary({
  year,
  counters,
  counterGrandTotals,
  monthlyByCounter,
  grandTotal,
}) {
  const maxCounterTotal = Math.max(
    1,
    ...counters.map((c) => counterGrandTotals[c.id] || 0),
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-white/10 bg-ink-800/60 backdrop-blur-xl p-5 sm:p-6"
    >
      {/* Header */}
      <div className="flex items-end justify-between gap-4 mb-5 flex-wrap">
        <div>
          <h2 className="font-display tracking-[0.25em] text-sm text-gold-light uppercase">
            Yearly Summary
          </h2>
          <p className="text-[11px] text-white/35 mt-1">
            Cumulative total per counter · {year}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.25em] text-white/40">
            Grand Total
          </p>
          <p className="font-display text-xl text-gold tabular-nums">
            {(grandTotal || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Per-counter cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {counters.map((c, idx) => {
          const total = counterGrandTotals[c.id] || 0;
          const pct = grandTotal > 0 ? (total / grandTotal) * 100 : 0;
          const pctLabel = total > 0 && pct < 1 ? "<1%" : `${Math.round(pct)}%`;
          const barPct = (total / maxCounterTotal) * 100;

          const monthly = monthlyByCounter[c.id] || Array(12).fill(0);
          const sparkMax = Math.max(1, ...monthly);
          const bestMonth = monthly.indexOf(Math.max(...monthly, 0));
          const hasBest = monthly[bestMonth] > 0;

          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative overflow-hidden rounded-2xl border border-gold/15 bg-gradient-to-br from-ink-700/70 via-ink-800/70 to-ink-900/70 p-5"
            >
              <div className="pointer-events-none absolute -top-16 -right-12 w-40 h-40 rounded-full bg-gold/10 blur-3xl" />

              {/* Title + share % */}
              <div className="flex items-center justify-between gap-2">
                <h3
                  className="font-display tracking-[0.14em] text-[13px] text-gold-light truncate"
                  title={c.name}
                >
                  {c.name}
                </h3>
                <span className="text-[10px] tabular-nums text-white/40 shrink-0">
                  {pctLabel}
                </span>
              </div>

              {/* Cumulative total */}
              <p className="mt-2 font-display text-3xl tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-gold to-gold-dark">
                {total.toLocaleString()}
              </p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/35 mt-0.5">
                Cumulative · {year}
              </p>

              {/* Progress vs largest counter */}
              <div className="mt-4 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-light"
                  initial={{ width: 0 }}
                  animate={{ width: `${barPct}%` }}
                  transition={{
                    duration: 0.9,
                    ease: "easeOut",
                    delay: 0.15 + idx * 0.05,
                  }}
                />
              </div>

              {/* Mini monthly sparkline */}
              <div className="mt-4 flex items-end gap-[3px] h-8">
                {monthly.map((v, i) => {
                  const h = Math.max(4, (v / sparkMax) * 100);
                  return (
                    <motion.div
                      key={i}
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{
                        duration: 0.6,
                        delay: 0.2 + i * 0.02,
                        ease: "easeOut",
                      }}
                      className="flex-1 rounded-sm bg-gold/60 hover:bg-gold transition-colors"
                      title={`${MONTHS[i]}: ${v.toLocaleString()}`}
                    />
                  );
                })}
              </div>

              {/* Best month footer */}
              <div className="mt-2 flex items-center justify-between text-[10px] text-white/35">
                <span>
                  Best: {hasBest ? MONTHS[bestMonth].slice(0, 3) : "—"}
                </span>
                <span className="tabular-nums">
                  {hasBest ? monthly[bestMonth].toLocaleString() : "0"}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

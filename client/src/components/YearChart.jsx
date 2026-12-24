import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MONTHS } from "../constants";

const COLORS = [
  "#D4AF37",
  "#F5E6A3",
  "#8B6F1F",
  "#E8CE7A",
  "#C9A94A",
  "#BF9A2D",
  "#FFD966",
  "#A08440",
];

export default function YearChart({ counters, monthlyByCounter, year }) {
  const chartData = MONTHS.map((m, i) => {
    const row = { month: m.slice(0, 3) };
    for (const c of counters)
      row[`c${c.id}`] = (monthlyByCounter[c.id] || [])[i] || 0;
    return row;
  });

  const stacked = counters.length > 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.08 }}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-800/60 backdrop-blur-xl p-6"
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-display tracking-[0.25em] text-sm text-gold-light uppercase">
          Monthly Totals
        </h2>
        <span className="text-[11px] text-white/35">{year}</span>
      </div>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            key={year + counters.map((c) => c.id).join(",")}
            data={chartData}
            margin={{ top: 12, right: 8, left: -14, bottom: 0 }}
          >
            <defs>
              {counters.map((c, idx) => (
                <linearGradient
                  key={c.id}
                  id={`bar-${c.id}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={COLORS[idx % COLORS.length]}
                    stopOpacity={0.95}
                  />
                  <stop
                    offset="100%"
                    stopColor={COLORS[idx % COLORS.length]}
                    stopOpacity={0.5}
                  />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.06)"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={64}
            />

            {stacked && (
              <Legend
                wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }}
                iconType="circle"
                iconSize={8}
              />
            )}

            <Tooltip
              cursor={{ fill: "rgba(212,175,55,0.08)" }}
              contentStyle={{
                background: "#12121A",
                border: "1px solid rgba(212,175,55,0.35)",
                borderRadius: 12,
                color: "#fff",
                fontSize: 12,
              }}
              labelStyle={{ color: "#F5E6A3" }}
              formatter={(value, name) => {
                const counter = counters.find((c) => `c${c.id}` === name);
                return [Number(value).toLocaleString(), counter?.name ?? name];
              }}
            />

            {counters.map((c, idx) => (
              <Bar
                key={c.id}
                dataKey={`c${c.id}`}
                stackId={stacked ? "a" : undefined}
                fill={`url(#bar-${c.id})`}
                radius={
                  stacked
                    ? [
                        idx === counters.length - 1 ? 6 : 0,
                        idx === counters.length - 1 ? 6 : 0,
                        0,
                        0,
                      ]
                    : [6, 6, 0, 0]
                }
                maxBarSize={44}
                animationDuration={1100}
                animationEasing="ease-out"
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}

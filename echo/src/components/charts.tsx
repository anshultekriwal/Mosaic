"use client";

import { useState, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Table2, LineChart as LineIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const AXIS = { stroke: "#6B7A74", fontSize: 12 } as const;
const GRID = "#E2DDCF";

export interface SeriesDef {
  key: string;
  label: string;
  color: string;
  dash?: string;
}

function TooltipBox({ active, payload, label, unit, series }: { active?: boolean; payload?: { dataKey: string; value: number | null }[]; label?: string; unit?: string; series: SeriesDef[] }) {
  if (!active || !payload?.length) return null;
  const empty = payload.every((p) => p.value == null);
  return (
    <div className="rounded-xl bg-paper px-3 py-2 text-sm shadow-lift ring-1 ring-line">
      <p className="mb-1 font-semibold text-ink">{label}</p>
      {empty && <p className="text-ink-soft">No check-in recorded</p>}
      {payload.map((p) => {
        const s = series.find((x) => x.key === p.dataKey);
        if (!s) return null;
        return (
          <p key={p.dataKey} className="flex items-center gap-2 text-ink-soft">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}: <span className="font-semibold text-ink tabular">{p.value == null ? "–" : `${p.value}${unit ?? ""}`}</span>
          </p>
        );
      })}
    </div>
  );
}

/** Chart frame with a figure caption and a chart/table toggle so data is never colour-only. */
export function ChartFrame({
  id,
  title,
  caption,
  children,
  table,
  actions,
  className,
}: {
  id?: string;
  title: string;
  caption?: ReactNode;
  children: ReactNode;
  table: { columns: string[]; rows: (string | number | null)[][] };
  actions?: ReactNode;
  className?: string;
}) {
  const [view, setView] = useState<"chart" | "table">("chart");
  return (
    <figure id={id} className={cn("scroll-mt-28 rounded-2xl bg-paper p-5 shadow-soft ring-1 ring-line/70", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <div className="flex rounded-full bg-sand p-0.5" role="group" aria-label={`${title}: view as`}>
            <button type="button" aria-pressed={view === "chart"} onClick={() => setView("chart")} className={cn("grid h-7 w-8 place-items-center rounded-full", view === "chart" && "bg-paper shadow-sm")} aria-label="Chart">
              <LineIcon className="h-3.5 w-3.5" />
            </button>
            <button type="button" aria-pressed={view === "table"} onClick={() => setView("table")} className={cn("grid h-7 w-8 place-items-center rounded-full", view === "table" && "bg-paper shadow-sm")} aria-label="Table">
              <Table2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      {view === "chart" ? (
        <div aria-hidden>{children}</div>
      ) : (
        <div className="max-h-72 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-mute">
                {table.columns.map((c) => (
                  <th key={c} className="py-1.5 pr-3 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular">
              {table.rows.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  {r.map((v, j) => (
                    <td key={j} className="py-1.5 pr-3">
                      {v ?? (j > 0 && r.slice(1).every((x) => x == null) ? (j === 1 ? "No check-in recorded" : "") : "–")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Screen readers always get the table. */}
      {view === "chart" && (
        <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j}>{v ?? "No check-in recorded"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
      {caption && <figcaption className="mt-3 text-sm text-ink-soft">{caption}</figcaption>}
    </figure>
  );
}

export function Legend({ series }: { series: SeriesDef[] }) {
  if (series.length < 2) return null;
  return (
    <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <svg width="18" height="6" aria-hidden>
            <line x1="0" y1="3" x2="18" y2="3" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash} />
          </svg>
          {s.label}
        </li>
      ))}
    </ul>
  );
}

export function TrendChart({
  data,
  series,
  xKey = "label",
  yDomain = [0, 100],
  unit,
  height = 260,
  reference,
}: {
  data: Record<string, string | number | null>[];
  series: SeriesDef[];
  xKey?: string;
  yDomain?: [number, number | "auto"];
  unit?: string;
  height?: number;
  reference?: { y: number; label: string };
}) {
  const last = data[data.length - 1];
  // Spread end-of-line labels so they never overlap: at least ~13px apart.
  const plotH = height - 40;
  const pxPerUnit = typeof yDomain[1] === "number" ? plotH / (yDomain[1] - yDomain[0]) : 0;
  const labelDy: Record<string, number> = {};
  if (pxPerUnit > 0) {
    const ends = series
      .map((s) => ({ key: s.key, v: typeof last?.[s.key] === "number" ? (last[s.key] as number) : null }))
      .filter((e): e is { key: string; v: number } => e.v != null)
      .sort((a, b) => b.v - a.v);
    let prevY = -Infinity;
    for (const e of ends) {
      const y = Math.max(-e.v * pxPerUnit, prevY + 13);
      labelDy[e.key] = y + e.v * pxPerUnit;
      prevY = y;
    }
  }
  return (
    <>
      <Legend series={series} />
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 10, right: series.length > 1 ? 84 : 44, bottom: 0, left: -18 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey={xKey} tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={16} />
          <YAxis domain={yDomain} tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
          {reference && <ReferenceLine y={reference.y} stroke="#6B7A74" strokeDasharray="4 4" label={{ value: reference.label, position: "insideTopLeft", fill: "#6B7A74", fontSize: 11 }} />}
          <Tooltip content={<TooltipBox unit={unit} series={series} />} cursor={{ stroke: "#6B7A74", strokeDasharray: "3 3" }} />
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={2.25}
              strokeDasharray={s.dash}
              dot={{ r: 3.5, fill: s.color, stroke: "#FFFDF8", strokeWidth: 2 }}
              activeDot={{ r: 6, stroke: "#FFFDF8", strokeWidth: 2 }}
              connectNulls={false}
              isAnimationActive
              label={(p: { index?: number; x?: number | string; y?: number | string; value?: unknown }) =>
                p.index === data.length - 1 && last?.[s.key] != null && series.length <= 4 ? (
                  <text key={s.key} x={Number(p.x) + 8} y={Number(p.y) + 4 + (labelDy[s.key] ?? 0)} fontSize={11} fill="#20342F" fontWeight={600}>
                    {series.length > 1 ? `${s.label} ${String(p.value)}` : String(p.value)}
                  </text>
                ) : (
                  <g key={`${s.key}-${p.index}`} />
                )
              }
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </>
  );
}

export function Bars({
  data,
  series,
  xKey = "label",
  unit,
  height = 240,
  stacked = false,
}: {
  data: Record<string, string | number | null>[];
  series: SeriesDef[];
  xKey?: string;
  unit?: string;
  height?: number;
  stacked?: boolean;
}) {
  return (
    <>
      <Legend series={series} />
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -18 }} barCategoryGap="24%">
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey={xKey} tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} interval="preserveStartEnd" minTickGap={12} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip content={<TooltipBox unit={unit} series={series} />} cursor={{ fill: "rgb(32 52 47 / 0.05)" }} />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              stackId={stacked ? "a" : undefined}
              fill={s.color}
              stroke="#FFFDF8"
              strokeWidth={stacked ? 1.5 : 0}
              radius={!stacked || i === series.length - 1 ? [4, 4, 0, 0] : 0}
              maxBarSize={36}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

"use client";

import { useMemo, useState } from "react";

export type PlatformMonth = { label: string; schools: number; subs: number };

const WIDTH = 720;
const HEIGHT = 250;
const PAD = { top: 18, right: 18, bottom: 42, left: 42 };

function linePath(values: number[], max: number) {
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  return values.map((value, index) => {
    const x = PAD.left + (values.length <= 1 ? plotWidth / 2 : (index / (values.length - 1)) * plotWidth);
    const y = PAD.top + plotHeight - (value / max) * plotHeight;
    return `${index === 0 ? "M" : "L"}${x},${y}`;
  }).join(" ");
}

export function PlatformGrowthChart({ months }: { months: PlatformMonth[] }) {
  const [activeIndex, setActiveIndex] = useState(Math.max(0, months.length - 1));
  const [showSchools, setShowSchools] = useState(true);
  const [showSubscriptions, setShowSubscriptions] = useState(true);
  const max = useMemo(() => Math.max(1, ...months.flatMap((month) => [month.schools, month.subs])), [months]);
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const active = months[activeIndex];
  const xFor = (index: number) => PAD.left + (months.length <= 1 ? plotWidth / 2 : (index / (months.length - 1)) * plotWidth);
  const yFor = (value: number) => PAD.top + plotHeight - (value / max) * plotHeight;

  return (
    <section className="liquid-chart" aria-label="Évolution mensuelle des établissements et abonnements">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-xs font-bold tracking-widest uppercase text-slate-400">Tendance — six derniers mois</p>
          <p className="mt-1 text-sm text-slate-500">Nouveaux établissements et abonnements enregistrés</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button type="button" aria-pressed={showSchools} onClick={() => setShowSchools((value) => !value)} className={`liquid-chart-legend ${showSchools ? "is-active" : ""}`}>
            <span className="liquid-chart-dot schools" /> Établissements
          </button>
          <button type="button" aria-pressed={showSubscriptions} onClick={() => setShowSubscriptions((value) => !value)} className={`liquid-chart-legend ${showSubscriptions ? "is-active" : ""}`}>
            <span className="liquid-chart-dot subscriptions" /> Abonnements
          </button>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <svg className="liquid-chart-svg min-w-[560px] w-full" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-labelledby="platform-growth-title platform-growth-desc">
          <title id="platform-growth-title">Évolution mensuelle de la plateforme</title>
          <desc id="platform-growth-desc">Courbes des nouveaux établissements et abonnements, calculées depuis les enregistrements Supabase des six derniers mois.</desc>
          {[0, 1, 2, 3].map((step) => {
            const y = PAD.top + (plotHeight / 3) * step;
            const value = Math.round((max * (3 - step)) / 3);
            return <g key={step}><line x1={PAD.left} y1={y} x2={WIDTH - PAD.right} y2={y} className="liquid-chart-grid" /><text x={PAD.left - 10} y={y + 4} textAnchor="end" className="liquid-chart-label">{value}</text></g>;
          })}
          {showSchools && <path d={linePath(months.map((month) => month.schools), max)} className="liquid-chart-line schools" />}
          {showSubscriptions && <path d={linePath(months.map((month) => month.subs), max)} className="liquid-chart-line subscriptions" />}
          {months.map((month, index) => (
            <g key={`${month.label}-${index}`} onMouseEnter={() => setActiveIndex(index)} onFocus={() => setActiveIndex(index)}>
              <rect
                x={xFor(index) - 22}
                y={PAD.top}
                width="44"
                height={plotHeight}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${month.label}: ${month.schools} nouveaux établissements, ${month.subs} abonnements`}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    event.preventDefault();
                    setActiveIndex(Math.max(0, Math.min(months.length - 1, index + (event.key === "ArrowRight" ? 1 : -1))));
                  }
                }}
              />
              {showSchools && <circle cx={xFor(index)} cy={yFor(month.schools)} r={activeIndex === index ? 6 : 4} className="liquid-chart-point schools" />}
              {showSubscriptions && <circle cx={xFor(index)} cy={yFor(month.subs)} r={activeIndex === index ? 6 : 4} className="liquid-chart-point subscriptions" />}
              <text x={xFor(index)} y={HEIGHT - 13} textAnchor="middle" className="liquid-chart-label">{month.label}</text>
            </g>
          ))}
        </svg>
      </div>

      {active && <div className="liquid-chart-readout" role="status" aria-live="polite">
        <strong>{active.label}</strong>
        {showSchools && <span><i className="liquid-chart-dot schools" />{active.schools} nouveaux établissements</span>}
        {showSubscriptions && <span><i className="liquid-chart-dot subscriptions" />{active.subs} abonnements créés</span>}
      </div>}
    </section>
  );
}

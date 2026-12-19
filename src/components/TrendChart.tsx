import { useState } from 'react';
import { AttemptRecord } from '../types';
import { formatShortDate } from '../utils';

type TrendChartProps = {
  attempts: AttemptRecord[];
};

export function TrendChart({ attempts }: TrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (attempts.length === 0) {
    return (
      <div className="flex items-center justify-center h-44 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 px-4 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Complete your first attempt to see your score trend chart here.
        </p>
      </div>
    );
  }

  const width = 760;
  const height = 220;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yForPct = (pct: number) => padTop + chartH - (Math.max(0, Math.min(100, pct)) / 100) * chartH;

  const points = attempts.map((attempt, idx) => {
    const pct = attempt.maxScore > 0 ? (attempt.score / attempt.maxScore) * 100 : 0;
    const x =
      attempts.length === 1
        ? padLeft + chartW / 2
        : padLeft + (idx / (attempts.length - 1)) * chartW;
    const y = yForPct(pct);
    return { attempt, idx, pct, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : '';

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null;
  const yTicks = [0, 25, 55, 75, 100];

  return (
    <div className="relative w-full">
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Score trend across ${attempts.length} attempt${attempts.length === 1 ? '' : 's'}`}
          className="w-full min-w-[320px] h-auto max-h-[240px]"
        >
          {/* Grid lines */}
          {yTicks.map((tick) => {
            const y = yForPct(tick);
            const isReady = tick === 75;
            const isNearly = tick === 55;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={
                    isReady
                      ? '#059669'
                      : isNearly
                        ? '#d97706'
                        : 'currentColor'
                  }
                  strokeOpacity={isReady || isNearly ? 0.45 : 0.14}
                  strokeDasharray={isReady || isNearly ? '4 4' : undefined}
                  strokeWidth={isReady || isNearly ? 1.25 : 1}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Reference band labels */}
          <text
            x={width - padRight}
            y={yForPct(75) - 5}
            textAnchor="end"
            className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-medium"
          >
            Ready (75%)
          </text>
          <text
            x={width - padRight}
            y={yForPct(55) - 5}
            textAnchor="end"
            className="fill-amber-700 dark:fill-amber-400 text-[10px] font-medium"
          >
            Nearly there (55%)
          </text>

          {/* Area fill */}
          {areaPath && (
            <path
              d={areaPath}
              className="fill-sky-600/10 dark:fill-sky-400/12"
            />
          )}

          {/* Line */}
          {points.length > 1 && (
            <path
              d={linePath}
              fill="none"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="stroke-sky-700 dark:stroke-sky-400"
            />
          )}

          {/* Data points */}
          {points.map((p) => {
            const isActive = hoveredIdx === p.idx;
            return (
              <g key={p.attempt.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={14}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`Attempt ${p.idx + 1}: ${p.attempt.score} out of ${p.attempt.maxScore} (${Math.round(p.pct)}%) on ${formatShortDate(p.attempt.date)}`}
                  onMouseEnter={() => setHoveredIdx(p.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(p.idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className="outline-none"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 6 : 4.5}
                  strokeWidth={2}
                  className="fill-white dark:fill-slate-900 stroke-sky-700 dark:stroke-sky-400 transition-transform duration-150 pointer-events-none"
                />
                <text
                  x={p.x}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
                >
                  #{p.idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div
          className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 pt-2.5"
          aria-live="polite"
        >
          <span className="font-medium">
            Attempt #{hovered.idx + 1} · {formatShortDate(hovered.attempt.date)}
          </span>
          <span className="font-mono tabular-nums">
            {hovered.attempt.score}/{hovered.attempt.maxScore} ({hovered.pct.toFixed(1)}%)
          </span>
        </div>
      )}
    </div>
  );
}

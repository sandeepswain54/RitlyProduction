import React from "react";
import type { ActivityPoint } from "@/types/dashboard";

interface PlatformActivityChartProps {
  data: ActivityPoint[];
}

export function PlatformActivityChart({ data }: PlatformActivityChartProps) {
  const width = 460;
  const height = 175;
  const padLeft = 38;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxY = 50; // 50K

  const getX = (index: number) =>
    padLeft + (index / Math.max(data.length - 1, 1)) * plotW;

  const getY = (val: number) => padTop + plotH - (val / maxY) * plotH;

  const buildPolyline = (points: { x: number; y: number }[]) =>
    points.map((p) => `${p.x},${p.y}`).join(" ");

  const buildAreaPath = (points: { x: number; y: number }[]) => {
    if (points.length === 0) return "";
    const baseline = padTop + plotH;
    const linePart = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ");
    return `${linePart} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`;
  };

  const purplePoints = data.map((d, i) => ({
    x: getX(i),
    y: getY(d.productDistribution),
  }));

  const pinkPoints = data.map((d, i) => ({
    x: getX(i),
    y: getY(d.surveyResponses),
  }));

  const yTicks = [0, 10, 20, 30, 40, 50];

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_10px_-4px_rgba(30,22,51,0.05)]">
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[14.5px] font-bold text-[#1E1633]">
          Platform Activity{" "}
          <span className="text-[12.5px] font-medium text-[#7C718D]">
            (Last 6 Months)
          </span>
        </h3>
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-4 text-[11px] font-medium text-[#5E5272]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#7E22CE]" />
          Product Distribution
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#EC4899]" />
          Survey Responses
        </span>
      </div>

      {/* SVG Line + Area Chart */}
      <div className="mt-2 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-44 w-full overflow-visible"
          role="img"
          aria-label="Platform Activity over the last 6 months"
        >
          <defs>
            <linearGradient id="purpleArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="pinkArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EC4899" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y Labels */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#F1ECF6"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-[#7D7190] text-[10px] font-medium"
                >
                  {tick === 0 ? "0" : `${tick}K`}
                </text>
              </g>
            );
          })}

          {/* Area Fills */}
          <path d={buildAreaPath(purplePoints)} fill="url(#purpleArea)" />
          <path d={buildAreaPath(pinkPoints)} fill="url(#pinkArea)" />

          {/* Lines */}
          <polyline
            fill="none"
            stroke="#7E22CE"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={buildPolyline(purplePoints)}
          />
          <polyline
            fill="none"
            stroke="#EC4899"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={buildPolyline(pinkPoints)}
          />

          {/* Data Points */}
          {purplePoints.map((pt, idx) => (
            <circle
              key={`p-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#7E22CE"
              stroke="#FFFFFF"
              strokeWidth="1.3"
            />
          ))}
          {pinkPoints.map((pt, idx) => (
            <circle
              key={`s-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#EC4899"
              stroke="#FFFFFF"
              strokeWidth="1.3"
            />
          ))}

          {/* X Axis Month Labels */}
          {data.map((d, idx) => (
            <text
              key={d.month}
              x={getX(idx)}
              y={height - 6}
              textAnchor="middle"
              className="fill-[#5E5272] text-[10.5px] font-medium"
            >
              {d.month}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}


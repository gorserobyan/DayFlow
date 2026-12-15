import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';

export interface BarDatum {
  label: string;
  value: number;
  /** Optional secondary line shown in the tooltip. */
  detail?: string;
  highlight?: boolean;
}

interface SimpleBarChartProps {
  data: BarDatum[];
  height?: number;
  /** Fixed y-axis maximum (e.g. 100 for percentages). */
  max?: number;
  format?: (value: number) => string;
  ariaLabel: string;
}

const BAR = '#6366f1'; // indigo-500
const BAR_HIGHLIGHT = '#4338ca'; // indigo-700

function ChartTooltip({ active, payload, format }: TooltipProps<number, string> & { format: (v: number) => string }) {
  const datum = payload?.[0]?.payload as BarDatum | undefined;
  if (!active || !datum) return null;
  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-pop">
      <p className="font-medium text-zinc-900">{datum.label}</p>
      <p className="tabular-nums text-zinc-600">{format(datum.value)}</p>
      {datum.detail && <p className="text-muted">{datum.detail}</p>}
    </div>
  );
}

/** Single-series bar chart: one hue, no legend, recessive grid, hover tooltip. */
export function SimpleBarChart({ data, height = 180, max, format = String, ariaLabel }: SimpleBarChartProps) {
  return (
    <figure aria-label={ariaLabel} className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid vertical={false} stroke="#f0f0f3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#71717a' }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: '#a1a1aa' }}
            domain={[0, max ?? 'auto']}
            allowDecimals={false}
            width={40}
            tickFormatter={(v: number) => format(v)}
          />
          <Tooltip cursor={{ fill: '#f4f4f5', radius: 6 }} content={<ChartTooltip format={format} />} />
          <Bar
            dataKey="value"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
            shape={(props: unknown) => {
              const { x, y, width, height: h, payload } = props as { x: number; y: number; width: number; height: number; payload: BarDatum };
              const r = Math.min(4, h);
              return (
                <path
                  d={`M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${y + h} Z`}
                  fill={payload.highlight ? BAR_HIGHLIGHT : BAR}
                />
              );
            }}
          />
        </BarChart>
      </ResponsiveContainer>
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

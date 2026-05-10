'use client';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';

interface MiniSparklineProps {
  data: number[];
  positive?: boolean;
  height?: number;
}

export function MiniSparkline({ data, positive, height = 40 }: MiniSparklineProps) {
  const chartData = data.map((v, i) => ({ i, v }));
  const isPositive = positive ?? (data[data.length - 1] >= data[0]);
  const color = isPositive ? 'var(--profit-green)' : 'var(--warning-red)';

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          animationDuration={500}
        />
        <Tooltip
          content={() => null}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

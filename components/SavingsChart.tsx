'use client';

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ChartData {
  name: string;
  current: number;
  recommended: number;
}

interface SavingsChartProps {
  currentData: number[];
  recommendedData: number[];
  chartType: 'daily-kwh' | 'monthly-cost' | 'cumulative';
  /** Override default chart heading */
  title?: string;
}

export function SavingsChart({
  currentData,
  recommendedData,
  chartType,
  title,
}: SavingsChartProps) {
  if (chartType === 'daily-kwh') {
    const data: ChartData[] = [
      { name: 'Mon', current: currentData[0], recommended: recommendedData[0] },
      { name: 'Tue', current: currentData[1], recommended: recommendedData[1] },
      { name: 'Wed', current: currentData[2], recommended: recommendedData[2] },
      { name: 'Thu', current: currentData[3], recommended: recommendedData[3] },
      { name: 'Fri', current: currentData[4], recommended: recommendedData[4] },
      { name: 'Sat', current: currentData[5], recommended: recommendedData[5] },
      { name: 'Sun', current: currentData[6], recommended: recommendedData[6] },
    ];

    return (
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-800">
          {title ?? 'Estimated daily kWh (current vs top pick)'}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis label={{ value: 'kWh', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Bar dataKey="current" fill="#ef4444" name="Current Appliance" />
            <Bar dataKey="recommended" fill="#22c55e" name="Recommended" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (chartType === 'monthly-cost') {
    const data: ChartData[] = [
      { name: 'Jan', current: currentData[0], recommended: recommendedData[0] },
      { name: 'Feb', current: currentData[1], recommended: recommendedData[1] },
      { name: 'Mar', current: currentData[2], recommended: recommendedData[2] },
      { name: 'Apr', current: currentData[3], recommended: recommendedData[3] },
      { name: 'May', current: currentData[4], recommended: recommendedData[4] },
      { name: 'Jun', current: currentData[5], recommended: recommendedData[5] },
      { name: 'Jul', current: currentData[6], recommended: recommendedData[6] },
      { name: 'Aug', current: currentData[7], recommended: recommendedData[7] },
      { name: 'Sep', current: currentData[8], recommended: recommendedData[8] },
      { name: 'Oct', current: currentData[9], recommended: recommendedData[9] },
      { name: 'Nov', current: currentData[10], recommended: recommendedData[10] },
      { name: 'Dec', current: currentData[11], recommended: recommendedData[11] },
    ];

    return (
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold text-gray-800">
          {title ?? 'Monthly cost in ₹ (reference ₹4.50/kWh)'}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis label={{ value: '₹', angle: -90, position: 'insideLeft' }} />
            <Tooltip formatter={(value) => `₹${value}`} />
            <Legend />
            <Bar dataKey="current" fill="#ef4444" name="Current Cost" />
            <Bar dataKey="recommended" fill="#22c55e" name="Recommended Cost" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Cumulative savings
  const data = currentData.map((curr, index) => ({
    name: `Month ${index + 1}`,
    current: curr,
    recommended: recommendedData[index],
  }));

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-gray-800">
        {title ?? 'Cumulative savings over time'}
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis label={{ value: '₹ Total Spent', angle: -90, position: 'insideLeft' }} />
          <Tooltip formatter={(value) => `₹${value}`} />
          <Legend />
          <Line type="monotone" dataKey="current" stroke="#ef4444" name="Current Total" strokeWidth={2} />
          <Line type="monotone" dataKey="recommended" stroke="#22c55e" name="Recommended Total" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
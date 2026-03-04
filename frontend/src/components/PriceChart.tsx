import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PriceChartProps {
  data: Array<{ date: string; eur: number; usd: number }>;
}

const PriceChart: React.FC<PriceChartProps> = ({ data }) => {
  if (!data || data.length === 0) {
    return <p style={{ color: '#666', textAlign: 'center', padding: '24px' }}>Pas de données disponibles</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="eur" stroke="#1a1a2e" name="EUR (€)" dot={false} />
        <Line type="monotone" dataKey="usd" stroke="#e63946" name="USD ($)" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default PriceChart;

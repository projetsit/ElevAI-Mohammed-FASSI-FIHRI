import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const ScoreLineChart = ({ historicalScores, predictions }) => {
  if (!historicalScores || historicalScores.length === 0) {
    return (
      <div className="card">
        <h2 className="card-title">Évolution du Score</h2>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          Aucune donnée disponible
        </div>
      </div>
    );
  }


  const chartData = [
    ...historicalScores.map(item => ({
      date: item.date,
      score: item.score,
      type: 'historique'
    })),
    ...(predictions || []).map(item => ({
      date: item.date,
      prediction: item.predicted_score,
      type: 'prédiction'
    }))
  ];

  return (
    <div className="card">
      <h2 className="card-title">Évolution du Score de Bien-être</h2>
      
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
          <XAxis 
            dataKey="date" 
            tick={{ fill: 'var(--text-primary)', fontSize: 12 }}
            tickFormatter={(value) => {
              const date = new Date(value);
              return `${date.getDate()}/${date.getMonth() + 1}`;
            }}
          />
          <YAxis 
            domain={[0, 100]}
            tick={{ fill: 'var(--text-primary)', fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              color: 'var(--text-primary)'
            }}
            formatter={(value) => value ? `${value.toFixed(1)}/100` : ''}
          />
          <Legend wrapperStyle={{ color: 'var(--text-primary)' }} />
          
          
          <ReferenceLine 
            y={80} 
            stroke="var(--success)" 
            strokeDasharray="3 3"
            label={{ value: 'Bon équilibre', fill: 'var(--success)', fontSize: 12 }}
          />
          
          
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--accent-primary)"
            strokeWidth={2}
            dot={{ fill: 'var(--accent-primary)', r: 4 }}
            activeDot={{ r: 6 }}
            name="Score actuel"
          />
          
          
          {predictions && predictions.length > 0 && (
            <Line
              type="monotone"
              dataKey="prediction"
              stroke="var(--accent-secondary)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: 'var(--accent-secondary)', r: 4 }}
              name="Prédiction (7j)"
            />
          )}
        </LineChart>
      </ResponsiveContainer>

      <div style={{ marginTop: '16px', fontSize: '14px', color: 'var(--text-secondary)' }}>
        <p>
          Les lignes continues montrent vos scores historiques, 
          {predictions && predictions.length > 0 && 
            'les lignes pointillées représentent les prédictions sur 7 jours.'}
        </p>
      </div>
    </div>
  );
};

export default ScoreLineChart;

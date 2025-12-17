import React from 'react';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Legend,
  Tooltip
} from 'recharts';

const RadarCard = ({ data }) => {
  
  const transformData = () => {
    if (!data || data.length === 0) return [];

    
    const lastEntry = data[data.length - 1];
    
    return [
      { 
        dimension: 'Sommeil', 
        valeur: (lastEntry.sommeil_h / 10) * 100, 
        max: 100 
      },
      { 
        dimension: 'Activité', 
        valeur: (lastEntry.pas / 15000) * 100, 
        max: 100 
      },
      { 
        dimension: 'Sport', 
        valeur: (lastEntry.sport_min / 60) * 100, 
        max: 100 
      },
      { 
        dimension: 'Humeur', 
        valeur: (lastEntry.humeur_0_5 / 5) * 100,
        max: 100 
      },
      { 
        dimension: 'Stress', 
        valeur: 100 - (lastEntry.stress_0_5 / 5) * 100, 
        max: 100 
      },
      { 
        dimension: 'FC Repos', 
        valeur: lastEntry.fc_repos >= 60 && lastEntry.fc_repos <= 80 
          ? 100 
          : Math.max(0, 100 - Math.abs(70 - lastEntry.fc_repos) * 2),
        max: 100 
      },
    ];
  };

  const radarData = transformData();

  if (radarData.length === 0) {
    return (
      <div className="card">
        <h2 className="card-title">Radar des Dimensions</h2>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          Aucune donnée disponible
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="card-title">Radar des Dimensions</h2>
      
      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={radarData}>
          <PolarGrid stroke="var(--border-color)" />
          <PolarAngleAxis 
            dataKey="dimension" 
            tick={{ fill: 'var(--text-primary)', fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]}
            tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
          />
          <Radar
            name="Votre score"
            dataKey="valeur"
            stroke="var(--accent-primary)"
            fill="var(--accent-primary)"
            fillOpacity={0.6}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              color: 'var(--text-primary)'
            }}
            formatter={(value) => `${value.toFixed(1)}%`}
          />
          <Legend 
            wrapperStyle={{ color: 'var(--text-primary)' }}
          />
        </RadarChart>
      </ResponsiveContainer>

      <div style={{ marginTop: '16px', fontSize: '14px', color: 'var(--text-secondary)' }}>
        <p>
          Ce graphique représente vos dernières mesures normalisées sur 100.
          Plus la zone colorée est grande, meilleur est votre équilibre global.
        </p>
      </div>
    </div>
  );
};

export default RadarCard;

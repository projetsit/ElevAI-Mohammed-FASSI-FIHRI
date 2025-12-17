import React from 'react';

const ScoreCard = ({ score, category, riskPrediction, explanations }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; 
    if (score >= 60) return '#f59e0b'; 
    return '#ef4444'; 
  };

  const getBadgeClass = (score) => {
    if (score >= 80) return 'badge-success';
    if (score >= 60) return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className="card">
      <h2 className="card-title">Score de Bien-être</h2>
      
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div 
          className="score-display"
          style={{ 
            fontSize: '72px',
            color: getScoreColor(score),
            textShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          {score ? score.toFixed(1) : '—'}
        </div>
        <div style={{ fontSize: '18px', color: 'var(--text-secondary)' }}>
          / 100
        </div>
      </div>

      {category && (
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span className={`badge ${getBadgeClass(score)}`}>
            {category}
          </span>
        </div>
      )}

      {riskPrediction && (
        <div 
          style={{ 
            padding: '16px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: '8px',
            marginBottom: '16px'
          }}
        >
          <h3 style={{ fontSize: '14px', marginBottom: '8px', color: 'var(--text-secondary)' }}>
            Tendance à court terme
          </h3>
          <p style={{ fontSize: '16px', color: 'var(--text-primary)' }}>
            {riskPrediction}
          </p>
        </div>
      )}

      {explanations && Object.keys(explanations).length > 0 && (
        <div>
          <h3 style={{ fontSize: '16px', marginBottom: '12px', color: 'var(--text-primary)' }}>
            Facteurs d'influence
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {Object.entries(explanations).map(([feature, sign]) => (
              <div
                key={feature}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px 12px',
                  backgroundColor: sign === '+' 
                    ? 'rgba(16, 185, 129, 0.1)' 
                    : 'rgba(239, 68, 68, 0.1)',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              >
                <span style={{ 
                  marginRight: '6px',
                  fontSize: '18px',
                  color: sign === '+' ? 'var(--success)' : 'var(--danger)'
                }}>
                  {sign === '+' ? '✓' : '✗'}
                </span>
                <span style={{ color: 'var(--text-primary)' }}>
                  {feature.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreCard;

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserData, analyzeUser, predict7Days } from '../api';
import axios from 'axios';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Area,
  ComposedChart
} from 'recharts';

const API_URL = 'http://localhost:8000';

//Thèmes
const themes = {
  light: {
    bg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    card: 'rgba(255, 255, 255, 0.95)',
    cardBorder: 'rgba(203, 213, 225, 0.5)',
    text: '#0f172a',
    textSec: '#64748b',
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    tertiary: '#06b6d4',
    success: '#10b981',
    danger: '#ef4444',
    chartGrid: '#cbd5e1',
    progressBg: '#e2e8f0',
    glow: 'rgba(59, 130, 246, 0.15)'
  },
  dark: {
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    card: 'rgba(30, 41, 59, 0.7)',
    cardBorder: 'rgba(148, 163, 184, 0.1)',
    text: '#f1f5f9',
    textSec: '#94a3b8',
    primary: '#818cf8',
    secondary: '#c084fc',
    tertiary: '#38bdf8',
    success: '#34d399',
    danger: '#f87171',
    chartGrid: '#334155',
    progressBg: '#334155',
    glow: 'rgba(129, 140, 248, 0.3)'
  }
};


//Calcul du score
const calculateScore = (item) => {
  if (!item) return 0;
  
  let score = 50;
  const sommeil = Number(item.sommeil_h) || 0;
  const pas = Number(item.pas) || 0;
  const sport = Number(item.sport_min) || 0;
  const humeur = Number(item.humeur_0_5) || 2.5;
  const stress = Number(item.stress_0_5) || 2.5;
  
  if (sommeil >= 7 && sommeil <= 9) score += 15;
  else if (sommeil >= 6) score += 8;
  
  if (pas >= 10000) score += 15;
  else if (pas >= 7000) score += 10;
  else if (pas >= 5000) score += 5;
  
  if (sport >= 30) score += 10;
  else if (sport >= 15) score += 5;
  
  score += (humeur - 2.5) * 4;
  score -= (stress - 2.5) * 4;
  
  return Math.max(0, Math.min(100, Math.round(score)));
};

//Composant principal
const Dashboard = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [predictions, setPredictions] = useState(null);
  const [scores, setScores] = useState([]);
  const [showRadarModal, setShowRadarModal] = useState(false);
  const [username, setUsername] = useState('');

  const theme = isDark ? themes.dark : themes.light;

  const toggleTheme = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }
    fetchData();
    fetchUsername();
  }, [userId, navigate]);

  const fetchUsername = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/${userId}`);
      setUsername(response.data.username);
    } catch (error) {
      console.error('Erreur récupération username:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getUserData(userId);
      setUserData(data || []);
      
      if (data && data.length > 0) {
        try {
          setAnalysis(await analyzeUser(userId));
        } catch {}
        
        setScores(data.map(item => ({
          date: new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
          score: calculateScore(item)
        })));
        
        if (data.length >= 3) {
          try {
            const pred = await predict7Days(userId);
            if (pred?.predictions) setPredictions(pred.predictions);
          } catch {}
        }
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    const combined = [...scores];
    if (predictions?.length > 0) {
      predictions.forEach(p => {
        if (p?.date && typeof p.score === 'number') {
          combined.push({
            date: new Date(p.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
            prediction: p.score
          });
        }
      });
    }
    return combined;
  }, [scores, predictions]);

  const radarData = useMemo(() => {
    if (!userData?.length) return [];
    const latest = userData[userData.length - 1];
    return [
      { dimension: 'Sommeil', value: Math.min(100, (Number(latest.sommeil_h) || 0) * 10) },
      { dimension: 'Activité', value: Math.min(100, ((Number(latest.pas) || 0) / 150)) },
      { dimension: 'Sport', value: Math.min(100, ((Number(latest.sport_min) || 0) / 0.6)) },
      { dimension: 'Humeur', value: ((Number(latest.humeur_0_5) || 0) / 5) * 100 },
      { dimension: 'Zen', value: 100 - (((Number(latest.stress_0_5) || 0) / 5) * 100) }
    ];
  }, [userData]);

  const stats = useMemo(() => {
    if (!userData?.length) return null;
    
    const currentScore = calculateScore(userData[userData.length - 1]);
    const avgScore = scores.length > 0 
      ? Math.round(scores.reduce((a, b) => a + b.score, 0) / scores.length)
      : 0;
    
    let trend = 0;
    if (scores.length >= 2) {
      trend = scores[scores.length - 1].score - scores[scores.length - 2].score;
    }
    
    const latest = userData[userData.length - 1];
    return {
      currentScore,
      avgScore,
      totalDays: userData.length,
      trend,
      sommeil: Number(latest.sommeil_h) || 0,
      pas: Number(latest.pas) || 0,
      sport: Number(latest.sport_min) || 0,
      humeur: Number(latest.humeur_0_5) || 0,
      stress: Number(latest.stress_0_5) || 0
    };
  }, [userData, scores]);

  if (loading) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: theme.bg
      }}>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div style={{
      height: '100vh',
      overflow: 'hidden',
      background: theme.bg,
      color: theme.text,
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      position: 'relative'
    }}>
      
      <div className="particles"></div>

      <header style={{
        height: '60px',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        backdropFilter: 'blur(20px)',
        background: theme.card,
        borderBottom: `1px solid ${theme.cardBorder}`,
        position: 'relative',
        zIndex: 10,
        boxShadow: isDark ? `0 4px 20px ${theme.glow}` : '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '15px',
          fontWeight: '600',
          color: theme.text,
          whiteSpace: 'nowrap'
        }}>
          Bonjour, <span style={{ fontWeight: '700' }}>{username}</span>
        </div>

        <div style={{ 
          marginLeft: 'auto',
          display: 'flex', 
          gap: '8px',
          alignItems: 'center'
        }}>
          <button 
            className="btn-primary" 
            onClick={() => navigate('/add-entry')}
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              whiteSpace: 'nowrap'
            }}
          >
            Ajouter une entrée
          </button>
          <button 
            className="btn-secondary" 
            onClick={() => navigate('/history')}
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              whiteSpace: 'nowrap'
            }}
          >
            Historique
          </button>
          <button 
            className="btn-danger" 
            onClick={() => {
              localStorage.clear();
              navigate('/');
            }}
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              whiteSpace: 'nowrap'
            }}
          >
            Déconnexion
          </button>
          
          <button onClick={toggleTheme} className="theme-toggle-navbar">
            <div className="theme-icon">{isDark ? '' : ''}</div>
            <span className="theme-label">{isDark ? 'Night' : 'Day'}</span>
          </button>
        </div>
      </header>

     
      <main style={{
        height: 'calc(100vh - 60px)',
        padding: '16px',
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gridTemplateRows: 'repeat(3, 1fr)',
        gap: '16px',
        overflow: 'hidden'
      }}>
        
        
        <GlassCard theme={theme} style={{ gridColumn: 'span 3', gridRow: 'span 1' }}>
          <CircularGauge
            theme={theme}
            title="SCORE ACTUEL"
            value={stats?.currentScore || 0}
            max={100}
            color={theme.primary}
            size={110}
          />
        </GlassCard>

        <GlassCard theme={theme} style={{ gridColumn: 'span 3', gridRow: 'span 1' }}>
          <CircularGauge
            theme={theme}
            title="MOYENNE"
            value={stats?.avgScore || 0}
            max={100}
            color={theme.secondary}
            size={110}
          />
        </GlassCard>

        <GlassCard theme={theme} style={{ gridColumn: 'span 3', gridRow: 'span 1' }}>
          <div style={{ padding: '4px' }}>
            <ProgressBar theme={theme} label="Sommeil" value={stats?.sommeil || 0} max={10} color={theme.primary} unit="h" />
            <ProgressBar theme={theme} label="Pas" value={stats?.pas || 0} max={15000} color={theme.secondary} />
            <ProgressBar theme={theme} label="Sport" value={stats?.sport || 0} max={60} color={theme.tertiary} unit="min" />
            <ProgressBar theme={theme} label="Humeur" value={stats?.humeur || 0} max={5} color={theme.success} />
          </div>
        </GlassCard>

        <GlassCard theme={theme} style={{ gridColumn: 'span 3', gridRow: 'span 1' }}>
          <div style={{ padding: '4px' }}>
            <StatRow theme={theme} label="Jours" value={stats?.totalDays || 0} />
            <StatRow theme={theme} label="Tendance" value={`${stats?.trend >= 0 ? '+' : ''}${stats?.trend || 0}`} color={stats?.trend >= 0 ? theme.success : theme.danger} />
            <StatRow theme={theme} label="Note" value={`${((stats?.currentScore || 0) / 20).toFixed(1)}/5`} />
            <StatRow theme={theme} label="Stress" value={`${stats?.stress || 0}/5`} color={stats?.stress > 3 ? theme.danger : theme.success} />
          </div>
        </GlassCard>

     
        <GlassCard theme={theme} title="ÉVOLUTION & PRÉDICTIONS" style={{ gridColumn: 'span 6', gridRow: 'span 1' }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 15, left: -15, bottom: 5 }}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={theme.primary} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={theme.primary} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={theme.chartGrid} vertical={false} opacity={0.3} />
              <XAxis dataKey="date" tick={{ fill: theme.textSec, fontSize: 9 }} />
              <YAxis domain={[0, 100]} tick={{ fill: theme.textSec, fontSize: 9 }} />
              <Tooltip contentStyle={{
                background: theme.card,
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: '8px',
                fontSize: '11px',
                backdropFilter: 'blur(10px)'
              }} />
              <Area type="monotone" dataKey="score" fill="url(#grad)" stroke="none" />
              <Line
                type="monotone"
                dataKey="score"
                stroke={theme.primary}
                strokeWidth={3}
                dot={{ r: 3, fill: theme.primary, strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="prediction"
                stroke={theme.secondary}
                strokeWidth={2}
                strokeDasharray="5 3"
                dot={{ r: 2, fill: theme.secondary }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard theme={theme} title="ÉQUILIBRE BIEN-ÊTRE" style={{ gridColumn: 'span 6', gridRow: 'span 1' }}>
          <button className="fullscreen-btn" onClick={() => setShowRadarModal(true)} title="Agrandir le graphe">
            ⛶
          </button>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
              <PolarGrid stroke={theme.chartGrid} opacity={0.6} strokeWidth={2} />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fill: theme.text, fontSize: 13, fontWeight: '700' }}
              />
              <PolarRadiusAxis
                domain={[0, 100]}
                tick={{ fill: theme.textSec, fontSize: 10, fontWeight: '600' }}
                stroke={theme.chartGrid}
                strokeWidth={1.5}
              />
              <Radar
                dataKey="value"
                stroke={theme.primary}
                fill={theme.primary}
                fillOpacity={0.6}
                strokeWidth={4}
              />
            </RadarChart>
          </ResponsiveContainer>
        </GlassCard>

        
        <GlassCard theme={theme} title="PRÉDICTIONS 7 JOURS" style={{ gridColumn: 'span 6', gridRow: 'span 1' }}>
          <div style={{
            height: '100%',
            overflowY: 'auto',
            paddingRight: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {predictions?.length > 0 ? (
              predictions.map((pred, idx) => {
                const score = Number(pred.score) || 0;
                const color = score >= 80 ? theme.success : score >= 60 ? theme.tertiary : theme.danger;
                return (
                  <div
                    key={idx}
                    className="prediction-row"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 10px',
                      background: `${color}15`,
                      borderRadius: '8px',
                      borderLeft: `3px solid ${color}`,
                      transition: 'all 0.3s'
                    }}
                  >
                    <span style={{ color: theme.textSec, fontSize: '11px', minWidth: '65px' }}>
                      {new Date(pred.date).toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit' })}
                    </span>
                    <div style={{
                      flex: 1,
                      position: 'relative',
                      height: '8px',
                      background: theme.progressBg,
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        height: '100%',
                        width: `${score}%`,
                        background: `linear-gradient(90deg, ${color}, ${color}cc)`,
                        borderRadius: '4px',
                        transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}></div>
                    </div>
                    <span style={{
                      fontWeight: '700',
                      fontSize: '13px',
                      color,
                      minWidth: '35px',
                      textAlign: 'right'
                    }}>{score.toFixed(0)}</span>
                  </div>
                );
              })
            ) : (
              <div style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.textSec,
                fontSize: '12px'
              }}>Min. 3 jours requis</div>
            )}
          </div>
        </GlassCard>

        <GlassCard theme={theme} title="CONSEILS PERSONNALISÉS" style={{ gridColumn: 'span 6', gridRow: 'span 1' }}>
          <div style={{
            height: '100%',
            overflowY: 'auto',
            paddingRight: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            {analysis?.recommendations?.length > 0 ? (
              analysis.recommendations.slice(0, 6).map((rec, idx) => (
                <div
                  key={idx}
                  className="recommendation-card"
                  style={{
                    padding: '10px 12px',
                    background: `${theme.primary}10`,
                    borderLeft: `3px solid ${theme.primary}`,
                    borderRadius: '8px',
                    fontSize: '11px',
                    lineHeight: '1.5',
                    transition: 'all 0.3s'
                  }}
                >{rec}</div>
              ))
            ) : (
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}></div>
                <div style={{ color: theme.textSec, fontSize: '12px' }}>Tout va bien !</div>
              </div>
            )}
          </div>
        </GlassCard>
      </main>

     
      {showRadarModal && (
        <div className="modal-overlay" onClick={() => setShowRadarModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowRadarModal(false)}>✕</button>
            <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: '700' }}>
              Équilibre Bien-être
            </h2>
            <ResponsiveContainer width="100%" height="90%">
              <RadarChart data={radarData} margin={{ top: 40, right: 80, bottom: 40, left: 80 }}>
                <PolarGrid stroke={theme.chartGrid} opacity={0.7} strokeWidth={3} />
                <PolarAngleAxis dataKey="dimension" tick={{ fill: theme.text, fontSize: 18, fontWeight: '700' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: theme.textSec, fontSize: 14, fontWeight: '600' }} stroke={theme.chartGrid} strokeWidth={2} />
                <Radar dataKey="value" stroke={theme.primary} fill={theme.primary} fillOpacity={0.7} strokeWidth={6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { overflow: hidden; }

        .particles {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
          pointer-events: none;
        }
        
        .particles::before, .particles::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(80px);
          opacity: ${isDark ? '0.3' : '0.15'};
          animation: float 20s infinite;
        }
        
        .particles::before {
          background: ${theme.primary};
          top: 10%;
          left: 10%;
        }
        
        .particles::after {
          background: ${theme.secondary};
          bottom: 10%;
          right: 10%;
          animation-delay: -10s;
        }
        
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(50px, -50px) scale(1.1); }
          66% { transform: translate(-50px, 50px) scale(0.9); }
        }

        .theme-toggle-navbar {
          width: 140px;
          height: 44px;
          border-radius: 22px;
          background: ${isDark ? '#1e293b' : '#249afbff'};
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: ${isDark ? 'flex-end' : 'flex-start'};
          padding: 3px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          position: relative;
        }

        .theme-toggle-navbar:hover {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        .theme-toggle-navbar:active {
          transform: scale(0.95);
        }

        .theme-toggle-navbar .theme-icon {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
        }

        .theme-toggle-navbar .theme-label {
          position: absolute;
          left: ${isDark ? '10px' : 'auto'};
          right: ${isDark ? 'auto' : '10px'};
          font-size: 11px;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .btn-primary {
          background: ${isDark ? `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` : theme.primary};
          color: #fff;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: ${isDark ? `0 2px 8px ${theme.glow}` : '0 1px 3px rgba(59, 130, 246, 0.3)'};
        }
        
        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: ${isDark ? `0 4px 12px ${theme.glow}` : '0 2px 8px rgba(59, 130, 246, 0.4)'};
        }

        .btn-primary:active {
          transform: translateY(0);
        }

        .btn-secondary {
          background: transparent;
          color: ${theme.primary};
          border: 1.5px solid ${theme.primary};
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-secondary:hover {
          background: ${theme.primary};
          color: #fff;
          transform: translateY(-1px);
        }

        .btn-secondary:active {
          transform: translateY(0);
        }

        .btn-danger {
          background: transparent;
          color: ${theme.danger};
          border: 1.5px solid ${theme.danger};
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-danger:hover {
          background: ${theme.danger};
          color: #fff;
          transform: translateY(-1px);
        }

        .btn-danger:active {
          transform: translateY(0);
        }

        .fullscreen-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          background: ${theme.card};
          border: 1px solid ${theme.cardBorder};
          border-radius: 6px;
          cursor: pointer;
          font-size: 16px;
          color: ${theme.textSec};
          transition: all 0.3s;
          z-index: 10;
        }

        .fullscreen-btn:hover {
          background: ${theme.primary};
          color: #fff;
          transform: scale(1.1);
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(10px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.3s;
        }

        .modal-content {
          width: 90%;
          height: 90%;
          background: ${theme.card};
          border-radius: 20px;
          padding: 30px;
          box-shadow: ${isDark ? `0 20px 60px ${theme.glow}` : '0 20px 60px rgba(0,0,0,0.15)'};
          position: relative;
          animation: scaleIn 0.3s;
        }

        .modal-close {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 40px;
          height: 40px;
          background: ${theme.danger};
          border: none;
          border-radius: 50%;
          color: #fff;
          font-size: 20px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .modal-close:hover {
          transform: scale(1.1) rotate(90deg);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${theme.cardBorder}; border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: ${theme.textSec}; }

        .prediction-row:hover, .recommendation-card:hover {
          transform: translateX(4px);
          box-shadow: ${isDark ? `0 4px 12px ${theme.glow}` : '0 2px 8px rgba(0,0,0,0.08)'};
        }

        .loader {
          width: 50px;
          height: 50px;
          border: 4px solid ${theme.cardBorder};
          border-top-color: ${theme.primary};
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1400px) {
          main { grid-template-columns: repeat(6, 1fr) !important; }
        }
      `}</style>
    </div>
  );
};

// Composants
const GlassCard = ({ theme, title, children, style }) => (
  <div style={{
    background: theme.card,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${theme.cardBorder}`,
    borderRadius: '16px',
    padding: '14px',
    boxShadow: `0 2px 8px ${theme.glow}`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    position: 'relative',
    transition: 'all 0.3s',
    ...style
  }}>
    {title && (
      <h3 style={{
        fontSize: '10px',
        fontWeight: '700',
        color: theme.textSec,
        marginBottom: '12px',
        textTransform: 'uppercase',
        letterSpacing: '1px'
      }}>{title}</h3>
    )}
    <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
  </div>
);

const CircularGauge = ({ theme, title, value, max, color, size }) => {
  const percentage = (value / max) * 100;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div style={{
      textAlign: 'center',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}>
      <div style={{
        fontSize: '9px',
        fontWeight: '700',
        color: theme.textSec,
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>{title}</div>
      
      <svg width={size} height={size} style={{ margin: '0 auto' }}>
        <defs>
          <linearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={`${color}aa`} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={theme.progressBg}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#gradient-${title})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
        <text
          x="50%"
          y="48%"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontSize: '26px', fontWeight: '800', fill: color }}
        >
          {value}
        </text>
        <text
          x="50%"
          y="62%"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontSize: '10px', fill: theme.textSec }}
        >
          / {max}
        </text>
      </svg>
    </div>
  );
};

const ProgressBar = ({ theme, label, value, max, color, unit = '' }) => {
  const percentage = Math.min(100, (value / max) * 100);
  
  return (
    <div style={{ marginBottom: '10px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '4px'
      }}>
        <span style={{ fontSize: '10px', fontWeight: '600', color: theme.text }}>{label}</span>
        <span style={{ fontSize: '10px', fontWeight: '700', color }}>{value}{unit}</span>
      </div>
      <div style={{
        width: '100%',
        height: '6px',
        background: theme.progressBg,
        borderRadius: '3px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${percentage}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${color}, ${color}cc)`,
          borderRadius: '3px',
          transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
        }}></div>
      </div>
    </div>
  );
};

const StatRow = ({ theme, label, value, color }) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: `1px solid ${theme.cardBorder}`
  }}>
    <span style={{ fontSize: '11px', color: theme.textSec }}>{label}</span>
    <span style={{
      fontSize: '13px',
      fontWeight: '700',
      color: color || theme.text
    }}>{value}</span>
  </div>
);

export default Dashboard;
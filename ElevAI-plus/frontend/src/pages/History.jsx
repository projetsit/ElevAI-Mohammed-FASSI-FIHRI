import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserData } from '../api';

const History = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  const theme = isDark ? {
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    card: 'rgba(30, 41, 59, 0.7)',
    cardBorder: 'rgba(148, 163, 184, 0.1)',
    text: '#f1f5f9',
    textSec: '#94a3b8',
    primary: '#818cf8',
    hover: 'rgba(129, 140, 248, 0.1)'
  } : {
    bg: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    card: 'rgba(255, 255, 255, 0.95)',
    cardBorder: 'rgba(203, 213, 225, 0.5)',
    text: '#0f172a',
    textSec: '#64748b',
    primary: '#3b82f6',
    hover: 'rgba(59, 130, 246, 0.1)'
  };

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
  }, [userId, navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getUserData(userId);
      setUserData(data || []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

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
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    }}>
      <header style={{
        height: '60px',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        backdropFilter: 'blur(20px)',
        background: theme.card,
        borderBottom: `1px solid ${theme.cardBorder}`,
        position: 'relative'
      }}>
        <h1 style={{ 
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          fontSize: '20px', 
          fontWeight: '700',
          margin: 0
        }}>
          Historique des données
        </h1>
        
        <div style={{
          marginLeft: 'auto',
          display: 'flex',
          gap: '8px',
          alignItems: 'center'
        }}>
          <button 
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              background: theme.primary,
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Retour
          </button>
          
          <button onClick={toggleTheme} className="theme-toggle-navbar">
            <div className="theme-icon">{isDark ? '' : ''}</div>
            <span className="theme-label">{isDark ? 'Night' : 'Day'}</span>
          </button>
        </div>
      </header>

      <main style={{
        height: 'calc(100vh - 60px)',
        padding: '24px',
        overflowY: 'auto'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          {userData.length > 0 ? (
            <div style={{
              display: 'grid',
              gap: '16px'
            }}>
              {userData.slice().reverse().map((entry, idx) => (
                <div
                  key={idx}
                  style={{
                    background: theme.card,
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${theme.cardBorder}`,
                    borderRadius: '12px',
                    padding: '20px',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = theme.hover}
                  onMouseLeave={(e) => e.currentTarget.style.background = theme.card}
                >
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '16px'
                  }}>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Date</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>
                        {new Date(entry.date).toLocaleDateString('fr-FR', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Sommeil</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.sommeil_h}h</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Pas</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.pas}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Sport</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.sport_min} min</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Calories</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.calories} kcal</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Humeur</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.humeur_0_5}/5</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>Stress</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.stress_0_5}/5</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '12px', color: theme.textSec, marginBottom: '4px' }}>FC Repos</div>
                      <div style={{ fontSize: '16px', fontWeight: '600' }}>{entry.fc_repos} bpm</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: theme.textSec
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}></div>
              <div style={{ fontSize: '18px', fontWeight: '600' }}>Aucune donnée disponible</div>
              <div style={{ fontSize: '14px', marginTop: '8px' }}>Commencez par ajouter vos premières données</div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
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

        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${theme.cardBorder}; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: ${theme.textSec}; }
      `}</style>
    </div>
  );
};

export default History;
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDailyData } from '../api';

const AddEntry = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  const userId = localStorage.getItem('userId');

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    sommeil_h: '',
    pas: '',
    sport_min: '',
    calories: '',
    humeur_0_5: '3',
    stress_0_5: '2',
    fc_repos: ''
  });

  const theme = isDark ? {
    bg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    card: 'rgba(30, 41, 59, 0.6)',
    cardBorder: 'rgba(255, 255, 255, 0.1)',
    panelGrad: 'linear-gradient(160deg, #6366f1 0%, #22d3ee 100%)',
    panelText: '#020617',
    text: '#e5e7eb',
    textSec: '#cbd5e1',
    inputBg: 'rgba(15, 23, 42, 0.5)',
    inputBorder: 'rgba(148, 163, 184, 0.2)',
    inputFocus: '#6366f1',
    placeholder: '#64748b',
    particle1: '#6366f1',
    particle2: '#22d3ee'
  } : {
    bg: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
    card: 'rgba(255, 255, 255, 0.8)',
    cardBorder: 'rgba(0, 0, 0, 0.1)',
    panelGrad: 'linear-gradient(160deg, #6366f1 0%, #22d3ee 100%)',
    panelText: '#020617',
    text: '#0f172a',
    textSec: '#475569',
    inputBg: 'rgba(255, 255, 255, 0.9)',
    inputBorder: 'rgba(100, 116, 139, 0.2)',
    inputFocus: '#6366f1',
    placeholder: '#94a3b8',
    particle1: '#6366f1',
    particle2: '#22d3ee'
  };

  const toggleTheme = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const validateForm = () => {
    if (formData.sommeil_h < 0 || formData.sommeil_h > 24) return false;
    if (formData.pas < 0) return false;
    if (formData.sport_min < 0) return false;
    if (formData.calories < 0) return false;
    if (formData.fc_repos < 30 || formData.fc_repos > 200) return false;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      setError('Formulaire incorrect');
      return;
    }

    setLoading(true);
    try {
     
      const dataToSend = {
        user_id: parseInt(userId),
        date: formData.date, 
        sommeil_h: Number(formData.sommeil_h),
        pas: Number(formData.pas),
        sport_min: Number(formData.sport_min),
        calories: Number(formData.calories),
        humeur_0_5: Number(formData.humeur_0_5),
        stress_0_5: Number(formData.stress_0_5),
        fc_repos: Number(formData.fc_repos)
      };

      console.log('Données envoyées:', dataToSend); 
      await addDailyData(dataToSend);
      
      setSuccess('Données enregistrées avec succès');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error('Erreur API:', err); 
      setError(err.response?.data?.detail || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div style={{
      height: '100vh',
      width: '100vw',
      overflow: 'hidden',
      background: theme.bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    }}>
      
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        opacity: 0.3
      }}>
        <div style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          background: `radial-gradient(circle, ${theme.particle1}, transparent)`,
          borderRadius: '50%',
          top: '10%',
          left: '10%',
          filter: 'blur(100px)',
          animation: 'float 20s infinite'
        }}></div>
        <div style={{
          position: 'absolute',
          width: '350px',
          height: '350px',
          background: `radial-gradient(circle, ${theme.particle2}, transparent)`,
          borderRadius: '50%',
          bottom: '15%',
          right: '15%',
          filter: 'blur(100px)',
          animation: 'float 25s infinite reverse'
        }}></div>
      </div>

      <button className="theme-toggle" onClick={toggleTheme}>
        <div className="theme-icon">{isDark ? '' : ''}</div>
        <span className="theme-label">{isDark ? 'Night' : 'Day'}</span>
      </button>

      <div style={{
        width: '1150px',
        height: '680px',
        background: theme.card,
        backdropFilter: 'blur(20px)',
        borderRadius: '32px',
        padding: '40px',
        color: theme.text,
        display: 'grid',
        gridTemplateColumns: '400px 1fr',
        gap: '40px',
        boxShadow: '0 50px 150px rgba(0,0,0,0.3)',
        border: `1px solid ${theme.cardBorder}`,
        position: 'relative',
        zIndex: 1
      }}>

       
        <div style={{
          background: theme.panelGrad,
          borderRadius: '24px',
          padding: '36px',
          color: theme.panelText,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 20px 60px rgba(99, 102, 241, 0.4)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          
        
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '200px',
            height: '200px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            filter: 'blur(40px)'
          }}></div>

          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{
              fontSize: '32px',
              fontWeight: '800',
              marginBottom: '8px',
              lineHeight: '1.2'
            }}>
              Daily Check‑In
            </h1>
            
            <p style={{
              opacity: 0.85,
              fontSize: '15px',
              fontWeight: '500'
            }}>
              Suivez votre bien être au quotidien
            </p>
          </div>

          <div style={{
            fontSize: '14px',
            lineHeight: '1.7',
            opacity: 0.9,
            fontWeight: '500',
            position: 'relative',
            zIndex: 1
          }}>
            <div style={{
              background: 'rgba(2, 6, 23, 0.15)',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '16px'
            }}>
              Votre coash de bien être
            </div>
            
            <div style={{
              fontSize: '13px',
              opacity: 0.8
            }}>
          
            </div>
          </div>

          <button
            className="btn-back"
            onClick={() => navigate('/dashboard')}
          >
            ← Retour Dashboard
          </button>
        </div>

       
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <form
            onSubmit={handleSubmit}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '20px'
            }}
          >
            
            
            <div className="input-wrapper">
              <label className="input-label">Date</label>
              <input
                className="input-field"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
              />
            </div>

           
            <div className="input-wrapper">
              <label className="input-label">Sommeil (heures)</label>
              <input
                className="input-field"
                type="number"
                name="sommeil_h"
                placeholder="8"
                value={formData.sommeil_h}
                onChange={handleChange}
                required
                step="0.5"
                min="0"
                max="24"
              />
            </div>

           
            <div className="input-wrapper">
              <label className="input-label">Pas quotidiens</label>
              <input
                className="input-field"
                type="number"
                name="pas"
                placeholder="10000"
                value={formData.pas}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            
            <div className="input-wrapper">
              <label className="input-label">Sport (minutes)</label>
              <input
                className="input-field"
                type="number"
                name="sport_min"
                placeholder="30"
                value={formData.sport_min}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

           
            <div className="input-wrapper">
              <label className="input-label">Calories</label>
              <input
                className="input-field"
                type="number"
                name="calories"
                placeholder="2000"
                value={formData.calories}
                onChange={handleChange}
                required
                min="0"
              />
            </div>

            
            <div className="input-wrapper">
              <label className="input-label">Fréquence cardiaque</label>
              <input
                className="input-field"
                type="number"
                name="fc_repos"
                placeholder="65"
                value={formData.fc_repos}
                onChange={handleChange}
                required
                min="30"
                max="200"
              />
            </div>

           
            <div className="input-wrapper" style={{ gridColumn: 'span 2' }}>
              <label className="input-label">
                Humeur : <span style={{ color: '#22d3ee', fontWeight: '700' }}>{formData.humeur_0_5}/5</span>
              </label>
              <input
                className="range-input"
                type="range"
                name="humeur_0_5"
                min="0"
                max="5"
                step="0.5"
                value={formData.humeur_0_5}
                onChange={handleChange}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: theme.textSec,
                marginTop: '4px'
              }}>
                <span>Très mauvaise</span>
                <span>Excellente</span>
              </div>
            </div>

           
            <div className="input-wrapper" style={{ gridColumn: 'span 2' }}>
              <label className="input-label">
                Stress : <span style={{ color: '#f87171', fontWeight: '700' }}>{formData.stress_0_5}/5</span>
              </label>
              <input
                className="range-input"
                type="range"
                name="stress_0_5"
                min="0"
                max="5"
                step="0.5"
                value={formData.stress_0_5}
                onChange={handleChange}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: theme.textSec,
                marginTop: '4px'
              }}>
                <span>Aucun stress</span>
                <span>Très stressé</span>
              </div>
            </div>

            
            <div style={{
              gridColumn: 'span 2',
              display: 'flex',
              gap: '16px',
              marginTop: '16px'
            }}>
              <button
                className="btn-submit"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Sauvegarde...' : 'Enregistrer'}
              </button>
              <button
                className="btn-cancel"
                type="button"
                onClick={() => navigate('/dashboard')}
              >
                Annuler
              </button>
            </div>

            
            {error && (
              <div style={{
                gridColumn: 'span 2',
                background: 'rgba(248, 113, 113, 0.1)',
                border: '1px solid #f87171',
                color: '#f87171',
                padding: '12px 16px',
                borderRadius: '10px',
                fontSize: '14px'
              }}>
                {error}
              </div>
            )}
            
            {success && (
              <div style={{
                gridColumn: 'span 2',
                background: 'rgba(52, 211, 153, 0.1)',
                border: '1px solid #34d399',
                color: '#34d399',
                padding: '12px 16px',
                borderRadius: '10px',
                fontSize: '14px'
              }}>
                {success}
              </div>
            )}
          </form>
        </div>
      </div>

      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        
        * {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }

        @keyframes float {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -30px) scale(1.05);
          }
          66% {
            transform: translate(-30px, 30px) scale(0.95);
          }
        }

        .theme-toggle {
          position: fixed;
          top: 20px;
          right: 20px;
          width: 140px;
          height: 50px;
          border-radius: 25px;
          background: ${isDark ? theme.card : '#249afbff'};
          backdrop-filter: blur(20px);
          border: ${isDark ? `1px solid ${theme.cardBorder}` : 'none'};
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: ${isDark ? 'flex-end' : 'flex-start'};
          padding: 4px;
          z-index: 1000;
          transition: all 0.3s;
        }

        .theme-toggle:hover {
          transform: scale(1.05);
        }

        .theme-icon {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          transition: all 0.3s;
        }

        .theme-label {
          position: absolute;
          left: ${isDark ? '10px' : 'auto'};
          right: ${isDark ? 'auto' : '10px'};
          font-size: 11px;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .btn-back {
          background: rgba(2, 6, 23, 0.9);
          color: #e5e7eb;
          border: none;
          padding: 14px 20px;
          border-radius: 12px;
          cursor: pointer;
          font-size: 15px;
          font-weight: 600;
          transition: all 0.3s;
          position: relative;
          z-index: 1;
        }

        .btn-back:hover {
          background: #020617;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        }

        .input-wrapper {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .input-label {
          font-size: 13px;
          font-weight: 600;
          color: ${theme.textSec};
        }

        .input-field {
          background: ${theme.inputBg};
          border: 1px solid ${theme.inputBorder};
          color: ${theme.text};
          padding: 12px 16px;
          border-radius: 10px;
          font-size: 15px;
          transition: all 0.3s;
          outline: none;
        }

        .input-field:focus {
          border-color: ${theme.inputFocus};
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
          background: ${isDark ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 1)'};
        }

        .input-field::placeholder {
          color: ${theme.placeholder};
        }

        .range-input {
          width: 100%;
          height: 8px;
          background: ${theme.inputBg};
          border-radius: 4px;
          outline: none;
          -webkit-appearance: none;
          border: 1px solid ${theme.inputBorder};
        }

        .range-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, #6366f1, #22d3ee);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
          transition: all 0.3s;
        }

        .range-input::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 6px 20px rgba(99, 102, 241, 0.6);
        }

        .range-input::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, #6366f1, #22d3ee);
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
        }

        .btn-submit {
          flex: 1;
          background: linear-gradient(135deg, #6366f1, #22d3ee);
          color: #020617;
          border: none;
          padding: 14px 24px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 6px 20px rgba(99, 102, 241, 0.3);
        }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(99, 102, 241, 0.5);
        }

        .btn-submit:active:not(:disabled) {
          transform: translateY(0);
        }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-cancel {
          padding: 14px 24px;
          background: transparent;
          color: ${theme.textSec};
          border: 2px solid ${theme.inputBorder};
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .btn-cancel:hover {
          border-color: ${theme.textSec};
          background: ${isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.1)'};
        }

        input[type="date"]::-webkit-calendar-picker-indicator {
          ${isDark ? 'filter: invert(1);' : ''}
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};

export default AddEntry;
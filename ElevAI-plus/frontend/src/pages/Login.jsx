import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUser, login } from '../api';

const Login = () => {
  const navigate = useNavigate();
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });

  const [loginData, setLoginData] = useState({
    username: '',
    password: ''
  });

  const [userData, setUserData] = useState({
    username: '',
    age: '',
    genre: 'M',
    taille_cm: '',
    poids_kg: '',
    objectif: '',
    password: ''
  });

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await login(loginData.username, loginData.password);
      localStorage.setItem('token', response.access_token);
      localStorage.setItem('userId', response.user_id);
      
      navigate('/dashboard');
    } catch (err) {
      console.error('Erreur login:', err);
      setError('Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await createUser(userData);
      setSuccess(`Compte créé avec succès ! Bienvenue ${response.username}`);

      const loginResponse = await login(userData.username, userData.password);
      localStorage.setItem('token', loginResponse.access_token);
      localStorage.setItem('userId', loginResponse.user_id);
      
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      console.error('Erreur création:', err);
      if (err.response?.status === 400) {
        setError('Ce nom d\'utilisateur est déjà pris');
      } else {
        setError('Erreur lors de la création du compte');
      }
    } finally {
      setLoading(false);
    }
  };

  const theme = {
    bg: isDarkMode ? '#0f172a' : '#ffffff',
    inputBg: isDarkMode ? '#1e293b' : '#ffffff',
    text: isDarkMode ? '#f1f5f9' : '#0f172a',
    textSecondary: isDarkMode ? '#94a3b8' : '#64748b',
    textLabel: isDarkMode ? '#cbd5e1' : '#475569',
    border: isDarkMode ? '#334155' : '#e2e8f0',
    errorBg: isDarkMode ? '#7f1d1d' : '#fef2f2',
    errorBorder: isDarkMode ? '#991b1b' : '#fecaca',
    errorText: isDarkMode ? '#fca5a5' : '#dc2626',
    successBg: isDarkMode ? '#064e3b' : '#f0fdf4',
    successBorder: isDarkMode ? '#065f46' : '#bbf7d0',
    successText: isDarkMode ? '#86efac' : '#16a34a'
  };

  return (
    <>
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: theme.bg,
        transition: 'background-color 0.3s ease',
        zIndex: -1,
        pointerEvents: 'none'
      }} />
      
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex',
        position: 'relative'
      }}>
        
        <div style={{
          flex: 1,
          position: 'relative',
          backgroundImage: 'url(https://images.unsplash.com/photo-1631758715576-b810c81ccca2?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTM0fHx6ZW58ZW58MHx8MHx8fDA%3D)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '100vh'
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%)'
          }} />
          
          <div style={{
            position: 'absolute',
            bottom: '60px',
            left: '60px',
            color: 'white',
            zIndex: 1
          }}>
            <h2 style={{ fontSize: '42px', fontWeight: '700', marginBottom: '12px', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
              Transformez votre vie
            </h2>
            <p style={{ fontSize: '18px', opacity: 0.95, textShadow: '0 1px 5px rgba(0,0,0,0.3)' }}>
              Votre coach personnel intelligent
            </p>
          </div>
        </div>

        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
          position: 'relative'
        }}>
          
          <button
            onClick={toggleTheme}
            className="theme-toggle"
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '140px',
              height: '50px',
              borderRadius: '25px',
              border: 'none',
              backgroundColor: isDarkMode ? '#1e293b' : '#249afbff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isDarkMode ? 'flex-end' : 'flex-start',
              padding: '4px',
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          >
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              backgroundColor: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              transition: 'all 0.3s ease'
            }}>
              {isDarkMode ? '' : ''}
            </div>
            <span style={{
              position: 'absolute',
              left: isDarkMode ? '10px' : 'auto',
              right: isDarkMode ? 'auto' : '10px',
              fontSize: '11px',
              fontWeight: '600',
              color: 'white',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {isDarkMode ? 'Night' : 'Day'}
            </span>
          </button>

          <div style={{ maxWidth: '460px', width: '100%' }}>
            
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <h1 style={{
                fontSize: '36px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '8px'
              }}>
                ElevAI
              </h1>
              <p style={{ 
                color: theme.textSecondary, 
                fontSize: '15px', 
                transition: 'color 0.3s ease' 
              }}>
                Coach numérique intelligent de bien-être
              </p>
            </div>

            {error && (
              <div className="alert-error" style={{
                padding: '14px 16px',
                borderRadius: '12px',
                backgroundColor: theme.errorBg,
                border: `1px solid ${theme.errorBorder}`,
                color: theme.errorText,
                marginBottom: '24px',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}>
                {error}
              </div>
            )}
            
            {success && (
              <div className="alert-success" style={{
                padding: '14px 16px',
                borderRadius: '12px',
                backgroundColor: theme.successBg,
                border: `1px solid ${theme.successBorder}`,
                color: theme.successText,
                marginBottom: '24px',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}>
                {success}
              </div>
            )}

            {!isCreatingAccount ? (
              <form onSubmit={handleLogin}>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  marginBottom: '28px',
                  color: theme.text,
                  transition: 'color 0.3s ease'
                }}>
                  Connexion
                </h2>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: theme.textLabel,
                    transition: 'color 0.3s ease'
                  }}>
                    Nom d'utilisateur
                  </label>
                  <input
                    type="text"
                    value={loginData.username}
                    onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      fontSize: '15px',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                      outline: 'none',
                      transition: 'all 0.3s ease'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '28px' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: theme.textLabel,
                    transition: 'color 0.3s ease'
                  }}>
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      fontSize: '15px',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                      outline: 'none',
                      transition: 'all 0.3s ease'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontSize: '15px',
                    fontWeight: '600',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                    color: 'white',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.7 : 1,
                    marginBottom: '12px',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.25)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {loading ? 'Connexion...' : 'Se connecter'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsCreatingAccount(true)}
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontSize: '15px',
                    fontWeight: '600',
                    borderRadius: '10px',
                    border: `1.5px solid ${theme.border}`,
                    backgroundColor: 'transparent',
                    color: theme.textLabel,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  Créer un compte
                </button>
              </form>
            ) : (
              <form onSubmit={handleCreateUser}>
                <h2 style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  marginBottom: '24px',
                  color: theme.text,
                  transition: 'color 0.3s ease'
                }}>
                  Créer un compte
                </h2>

                <input
                  type="text"
                  placeholder="Nom d'utilisateur (unique)"
                  value={userData.username}
                  onChange={(e) => setUserData({ ...userData, username: e.target.value })}
                  required
                  minLength="3"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '15px',
                    borderRadius: '10px',
                    border: `1.5px solid ${theme.border}`,
                    backgroundColor: theme.inputBg,
                    color: theme.text,
                    outline: 'none',
                    marginBottom: '12px',
                    transition: 'all 0.3s ease'
                  }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <input
                    type="number"
                    placeholder="Âge"
                    value={userData.age}
                    onChange={(e) => setUserData({ ...userData, age: e.target.value })}
                    required
                    style={{
                      padding: '12px 16px',
                      fontSize: '15px',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                      outline: 'none',
                      transition: 'all 0.3s ease'
                    }}
                  />

                  <select
                    value={userData.genre}
                    onChange={(e) => setUserData({ ...userData, genre: e.target.value })}
                    required
                    style={{
                      padding: '12px 16px',
                      fontSize: '15px',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                      outline: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <option value="M">Homme</option>
                    <option value="F">Femme</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <input
                    type="number"
                    placeholder="Taille (cm)"
                    value={userData.taille_cm}
                    onChange={(e) => setUserData({ ...userData, taille_cm: e.target.value })}
                    required
                    style={{
                      padding: '12px 16px',
                      fontSize: '15px',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                      outline: 'none',
                      transition: 'all 0.3s ease'
                    }}
                  />

                  <input
                    type="number"
                    step="0.1"
                    placeholder="Poids (kg)"
                    value={userData.poids_kg}
                    onChange={(e) => setUserData({ ...userData, poids_kg: e.target.value })}
                    required
                    style={{
                      padding: '12px 16px',
                      fontSize: '15px',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: theme.inputBg,
                      color: theme.text,
                      outline: 'none',
                      transition: 'all 0.3s ease'
                    }}
                  />
                </div>

                <input
                  type="text"
                  placeholder="Objectif principal"
                  value={userData.objectif}
                  onChange={(e) => setUserData({ ...userData, objectif: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '15px',
                    borderRadius: '10px',
                    border: `1.5px solid ${theme.border}`,
                    backgroundColor: theme.inputBg,
                    color: theme.text,
                    outline: 'none',
                    marginBottom: '12px',
                    transition: 'all 0.3s ease'
                  }}
                />

                <input
                  type="password"
                  placeholder="Mot de passe"
                  value={userData.password}
                  onChange={(e) => setUserData({ ...userData, password: e.target.value })}
                  required
                  minLength="6"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '15px',
                    borderRadius: '10px',
                    border: `1.5px solid ${theme.border}`,
                    backgroundColor: theme.inputBg,
                    color: theme.text,
                    outline: 'none',
                    marginBottom: '20px',
                    transition: 'all 0.3s ease'
                  }}
                />

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      flex: 1,
                      padding: '14px',
                      fontSize: '15px',
                      fontWeight: '600',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: 'white',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      opacity: loading ? 0.7 : 1,
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {loading ? 'Création...' : 'Créer mon compte'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCreatingAccount(false)}
                    style={{
                      padding: '14px 24px',
                      fontSize: '15px',
                      fontWeight: '600',
                      borderRadius: '10px',
                      border: `1.5px solid ${theme.border}`,
                      backgroundColor: 'transparent',
                      color: theme.textLabel,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Retour
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
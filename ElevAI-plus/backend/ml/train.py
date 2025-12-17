import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, r2_score
from datetime import datetime, timedelta
import joblib
import os
from typing import Dict, List, Tuple
import json

class WellnessMLPipeline:
    def __init__(self, model_path="ml/model.pkl", scaler_path="ml/scaler.pkl"):
        self.model_path = model_path
        self.scaler_path = scaler_path
        self.model = None
        self.scaler = None
        self.feature_names = [
            'sommeil_h', 'pas', 'sport_min', 'calories',
            'humeur_0_5', 'stress_0_5', 'fc_repos',
            'sommeil_ma3', 'stress_ma3', 'pas_ma3'
        ]
        
    #Prétraitement
    def preprocess_data(self, df: pd.DataFrame) -> pd.DataFrame:
        df = df.copy()
        
        if 'date' in df.columns:
            df = df.sort_values('date')
        # Gestion des valeurs manquantes
        for col in ['sommeil_h', 'pas', 'sport_min', 'calories', 
                    'humeur_0_5', 'stress_0_5', 'fc_repos']:
            if col in df.columns:
                df[col].fillna(df[col].median(), inplace=True)
        # Moyennes mobiles sur 3 jours
        df['sommeil_ma3'] = df['sommeil_h'].rolling(window=3, min_periods=1).mean()
        df['stress_ma3'] = df['stress_0_5'].rolling(window=3, min_periods=1).mean()
        df['pas_ma3'] = df['pas'].rolling(window=3, min_periods=1).mean()
        
        return df
    
    #Calcule un score de bien-être 0-100 basé sur les données actuelles
    def calculate_wellness_score(self, row) -> float:
        score = 0
        # Sommeil
        if 7 <= row['sommeil_h'] <= 9:
            score += 20
        elif 6 <= row['sommeil_h'] < 7 or 9 < row['sommeil_h'] <= 10:
            score += 15
        else:
            score += max(0, min(row['sommeil_h'] / 8, 1)) * 20
        # Pas 
        if row['pas'] >= 8000:
            score += 20
        elif row['pas'] >= 5000:
            score += 15
        else:
            score += (row['pas'] / 8000) * 20
        # Sport
        if row['sport_min'] >= 30:
            score += 15
        else:
            score += (row['sport_min'] / 30) * 15
        # Humeur
        score += (row['humeur_0_5'] / 5) * 20
        # Stress
        score += (1 - row['stress_0_5'] / 5) * 15
        # FC repos
        if 60 <= row['fc_repos'] <= 80:
            score += 10
        elif 50 <= row['fc_repos'] < 60 or 80 < row['fc_repos'] <= 90:
            score += 7
        else:
            score += 3
    
        return round(min(score, 100), 2)
    #Prépare les features pour le modèle
    def prepare_features(self, df: pd.DataFrame) -> pd.DataFrame:
        df = self.preprocess_data(df)
        df['wellness_score'] = df.apply(self.calculate_wellness_score, axis=1)
        return df
    #Entraîne le modèle de prédiction
    def train(self, df: pd.DataFrame) -> Dict:
        if len(df) < 5:
            return {
                "status": "error",
                "message": "Pas assez de données pour entraîner (minimum 5 jours)"
            }
        # Préparation des données
        df = self.prepare_features(df)
        # Features et target
        X = df[self.feature_names].values
        y = df['wellness_score'].values
        # Split train/test
        if len(df) >= 10:
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
        else:
            X_train, X_test, y_train, y_test = X, X, y, y
        # Normalisation
        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        # Entraînement
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            min_samples_split=2,
            random_state=42
        )
        self.model.fit(X_train_scaled, y_train)
        # Évaluation
        train_score = self.model.score(X_train_scaled, y_train)
        test_score = self.model.score(X_test_scaled, y_test)
        
        
        y_pred = self.model.predict(X_test_scaled)
        
       
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        
        if len(df) >= 5:
            try:
                cv_scores = cross_val_score(self.model, X, y, cv=min(5, len(df)), scoring='r2')
                cv_mean = float(cv_scores.mean())
                cv_std = float(cv_scores.std())
                
                if np.isnan(cv_mean):
                    cv_mean = None
                if np.isnan(cv_std):
                    cv_std = None
            except Exception as e:
                print(f"Erreur cross-validation: {e}")
                cv_mean = None
                cv_std = None
        else:
            cv_mean = None
            cv_std = None
        
        print(f"MÉTRIQUES D'ÉVALUATION")
        print(f"Mean Absolute Error (MAE): {mae:.3f}")
        print(f"R² Score: {r2:.3f}")
        if cv_mean is not None:
            print(f"Cross-Validation R² (5 folds): {cv_mean:.3f} (+/- {cv_std:.3f})")
        else:
            print(f"Cross-Validation R² (5 folds): Non disponible (pas assez de données)")
        print(f"Train Score: {train_score:.3f}")
        print(f"Test Score: {test_score:.3f}")
        # Sauvegarde
        os.makedirs(os.path.dirname(self.model_path) or '.', exist_ok=True)
        joblib.dump(self.model, self.model_path)
        joblib.dump(self.scaler, self.scaler_path)
        
        return {
            "status": "success",
            "train_score": round(train_score, 3),
            "test_score": round(test_score, 3),
            "mae": round(mae, 3),
            "r2_score": round(r2, 3),
            "cv_mean": cv_mean if cv_mean is None else round(cv_mean, 3),
            "cv_std": cv_std if cv_std is None else round(cv_std, 3),
            "n_samples": len(df),
            "features": self.feature_names
        }
    #Prédiction du score
    def predict(self, df: pd.DataFrame) -> np.ndarray:
        if self.model is None or self.scaler is None:
            self.load_model()
        
        df = self.preprocess_data(df)
        X = df[self.feature_names].values
        X_scaled = self.scaler.transform(X)
        
        predictions = self.model.predict(X_scaled)
        predictions = np.clip(predictions, 0, 100)
        
        return predictions
    #Prédiction ML
    def predict_next_7days(self, df: pd.DataFrame) -> List[Dict]:
        if len(df) < 3:
            return []
        # Entraîner le modèle avec toutes les données
        if self.model is None:
            result = self.train(df)
            if result.get("status") == "error":
                return self._simple_prediction(df)
        
        predictions = []
        last_date = pd.to_datetime(df['date'].max())
        # Préparer les données avec features
        df_prepared = self.prepare_features(df)
        recent_window = df_prepared.tail(7)
        
        for i in range(1, 8):
            pred_date = last_date + timedelta(days=i)
            
            future_features = {}
            for col in ['sommeil_h', 'pas', 'sport_min', 'calories', 'humeur_0_5', 'stress_0_5', 'fc_repos']:
                # Moyenne pondérée 
                weights = np.array([0.1, 0.15, 0.2, 0.25, 0.3])
                values = recent_window[col].tail(5).values
                
                if len(values) == 5:
                    weighted_avg = np.average(values, weights=weights)
                else:
                    weighted_avg = recent_window[col].mean()
                
                std_dev = recent_window[col].std()
                variation = np.random.normal(0, std_dev * 0.2)
                
                future_features[col] = weighted_avg + variation
            # Calculer les moyennes mobiles
            future_features['sommeil_ma3'] = future_features['sommeil_h']
            future_features['stress_ma3'] = future_features['stress_0_5']
            future_features['pas_ma3'] = future_features['pas']
            
            pred_df = pd.DataFrame([future_features])
             # Prédire avec le modèle ML
            try:
                predicted_score = self.predict(pred_df)[0]
            except Exception as e:
                print(f"Erreur ML prédiction jour {i}: {e}")
                predicted_score = self.calculate_wellness_score(pd.Series(future_features))
            
            predictions.append({
                'date': pred_date.strftime('%Y-%m-%d'),
                'score': round(float(predicted_score), 2)
            })
            
            new_row = pd.DataFrame([future_features])
            new_row['date'] = pred_date
            new_row['wellness_score'] = predicted_score
            recent_window = pd.concat([recent_window, new_row]).tail(7)
        
        return predictions
    #Prédiction simple
    def _simple_prediction(self, df: pd.DataFrame) -> List[Dict]:
        predictions = []
        last_date = pd.to_datetime(df['date'].max())
        
        recent_scores = []
        for i in range(min(5, len(df))):
            row = df.iloc[-(i+1)]
            score = self.calculate_wellness_score(row)
            recent_scores.append(score)
        
        avg_score = sum(recent_scores) / len(recent_scores)
        
        if len(recent_scores) >= 3:
            trend = (recent_scores[0] - recent_scores[-1]) / len(recent_scores)
        else:
            trend = 0
        
        for i in range(1, 8):
            pred_date = last_date + timedelta(days=i)
            score = avg_score + (trend * i)
            
            import random
            score += random.uniform(-3, 3)
            score = max(0, min(100, score))
            
            predictions.append({
                'date': pred_date.strftime('%Y-%m-%d'),
                'score': round(float(score), 2)
            })
        
        return predictions
    #Détection d'anomalies
    def detect_anomalies(self, df: pd.DataFrame, threshold=2.0) -> Dict:
        if len(df) < 5:
            return {
                "is_anomaly": False,
                "date": datetime.now().strftime('%Y-%m-%d'),
                "anomalies": []
            }
        
        df = self.prepare_features(df)
        
        stats = {}
        for col in ['sommeil_h', 'pas', 'sport_min', 'calories',
                    'humeur_0_5', 'stress_0_5', 'fc_repos']:
            stats[col] = {
                'mean': df[col].mean(),
                'std': df[col].std()
            }
        
        last_row = df.iloc[-1]
        anomalies = []
        
        for col, stat in stats.items():
            value = last_row[col]
            z_score = abs((value - stat['mean']) / (stat['std'] + 1e-6))
            
            if z_score > threshold:
                anomalies.append({
                    'feature': col,
                    'value': float(value),
                    'z_score': float(z_score),
                    'bounds': [
                        float(stat['mean'] - threshold * stat['std']),
                        float(stat['mean'] + threshold * stat['std'])
                    ]
                })
        
        return {
            'is_anomaly': len(anomalies) > 0,
            'date': last_row['date'].strftime('%Y-%m-%d') if hasattr(last_row['date'], 'strftime') else str(last_row['date']),
            'anomalies': anomalies
        }
    #Charge le modèle et le scaler
    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
        if os.path.exists(self.scaler_path):
            self.scaler = joblib.load(self.scaler_path)
    #Analyse complète de l'utilisateur
    def analyze_user(self, df: pd.DataFrame) -> Dict:
        if len(df) == 0:
            return {"error": "Pas de données"}
        
        df = self.prepare_features(df)
        
        current_score = df['wellness_score'].iloc[-1]
        
        if len(df) >= 7:
            recent_avg = df['wellness_score'].tail(7).mean()
            previous_avg = df['wellness_score'].head(7).mean()
            
            if recent_avg > previous_avg + 0.5:
                trend = "En amélioration"
            elif recent_avg < previous_avg - 0.5:
                trend = "En baisse"
            else:
                trend = "Stable"
        else:
            trend = "Données insuffisantes"
        
        latest = df.iloc[-1]
        metrics = {
            'sommeil': round(min(latest['sommeil_h'] / 8, 1) * 10, 1),
            'pas': round(min(latest['pas'] / 8000, 1) * 10, 1),
            'sport': round(min(latest['sport_min'] / 30, 1) * 10, 1),
            'humeur': round((latest['humeur_0_5'] / 5) * 10, 1),
            'stress': round((1 - latest['stress_0_5'] / 5) * 10, 1),
            'fc_repos': round(10 if 60 <= latest['fc_repos'] <= 80 else 7, 1)
        }
        
        recommendations = []
        if metrics['sommeil'] < 7:
            recommendations.append("Améliorer la qualité du sommeil (viser 7-9h)")
        if metrics['pas'] < 7:
            recommendations.append("Augmenter le nombre de pas (viser 8000+)")
        if metrics['sport'] < 7:
            recommendations.append("Augmenter l'activité physique (30+ min/jour)")
        if metrics['stress'] < 6:
            recommendations.append("Réduire le stress (méditation, relaxation)")
        if metrics['humeur'] < 6:
            recommendations.append("Améliorer l'humeur (activités plaisantes)")
        
        if not recommendations:
            recommendations.append("Continuez sur cette voie !")
        
        return {
            'current_score': round(current_score, 2),
            'trend': trend,
            'metrics': metrics,
            'recommendations': recommendations
        }
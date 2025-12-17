from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import get_db
import models
from ml.train import WellnessMLPipeline
import pandas as pd
from datetime import datetime

router = APIRouter()
#Analyse complète ML de l'utilisateur
@router.post("/analyze/{user_id}") 
def analyze_user(user_id: int, db: Session = Depends(get_db)):
    data = db.query(models.DailyData).filter(
        models.DailyData.user_id == user_id
    ).order_by(models.DailyData.date).all()
    
    if not data:
        raise HTTPException(status_code=404, detail="Pas de données")
    
    df = pd.DataFrame([{
        'date': d.date,
        'sommeil_h': d.sommeil_h,
        'pas': d.pas,
        'sport_min': d.sport_min,
        'calories': d.calories,
        'humeur_0_5': d.humeur_0_5,
        'stress_0_5': d.stress_0_5,
        'fc_repos': d.fc_repos
    } for d in data])
    
    pipeline = WellnessMLPipeline()
    
    try:
        if len(df) >= 5:
            train_result = pipeline.train(df)
            
           
            analysis = pipeline.analyze_user(df)
            
            if train_result.get("status") == "success":
                analysis["model_metrics"] = {
                    "mae": train_result.get("mae"),
                    "r2_score": train_result.get("r2_score"),
                    "cv_mean": train_result.get("cv_mean"),
                    "cv_std": train_result.get("cv_std"),
                    "train_score": train_result.get("train_score"),
                    "test_score": train_result.get("test_score")
                }
            
            return analysis
        else:
            analysis = pipeline.analyze_user(df)
            return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
#Prédiction 7 jours
@router.get("/predict/{user_id}")  
def predict_7days(user_id: int, db: Session = Depends(get_db)):
    try:
        data = db.query(models.DailyData).filter(
            models.DailyData.user_id == user_id
        ).order_by(models.DailyData.date).all()
        
        if len(data) < 3:
            raise HTTPException(
                status_code=400, 
                detail="Minimum 3 jours requis pour les prédictions"
            )
        
        df = pd.DataFrame([{
            'date': d.date,
            'sommeil_h': d.sommeil_h,
            'pas': d.pas,
            'sport_min': d.sport_min,
            'calories': d.calories,
            'humeur_0_5': d.humeur_0_5,
            'stress_0_5': d.stress_0_5,
            'fc_repos': d.fc_repos
        } for d in data])
        
        pipeline = WellnessMLPipeline()
        predictions = pipeline.predict_next_7days(df)
        
        return {"predictions": predictions}
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"ERREUR PRÉDICTION: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500, 
            detail=f"Erreur lors de la prédiction: {str(e)}"
        )
#Détection d'anomalies
@router.get("/detect-anomalies/{user_id}")
def detect_anomalies(user_id: int, db: Session = Depends(get_db)):
    data = db.query(models.DailyData).filter(
        models.DailyData.user_id == user_id
    ).order_by(models.DailyData.date).all()
    
    if len(data) < 2:
        return {
            "is_anomaly": False,
            "date": datetime.now().strftime('%Y-%m-%d'),
            "anomalies": []
        }
    
    df = pd.DataFrame([{
        'date': d.date,
        'sommeil_h': d.sommeil_h,
        'pas': d.pas,
        'sport_min': d.sport_min,
        'calories': d.calories,
        'humeur_0_5': d.humeur_0_5,
        'stress_0_5': d.stress_0_5,
        'fc_repos': d.fc_repos
    } for d in data])
    
    pipeline = WellnessMLPipeline()
    
    try:
        anomalies = pipeline.detect_anomalies(df)
        return anomalies
    except Exception as e:
        return {
            "is_anomaly": False,
            "date": datetime.now().strftime('%Y-%m-%d'),
            "anomalies": []
        }
#Re-entraînement du modèle
@router.post("/retrain")
def retrain_model(db: Session = Depends(get_db)):
    all_data = db.query(models.DailyData).order_by(
        models.DailyData.user_id, 
        models.DailyData.date
    ).all()
    
    if len(all_data) < 10:
        raise HTTPException(
            status_code=400,
            detail="Pas assez de données"
        )
    
    df = pd.DataFrame([{
        'date': d.date,
        'sommeil_h': d.sommeil_h,
        'pas': d.pas,
        'sport_min': d.sport_min,
        'calories': d.calories,
        'humeur_0_5': d.humeur_0_5,
        'stress_0_5': d.stress_0_5,
        'fc_repos': d.fc_repos
    } for d in all_data])
    
    pipeline = WellnessMLPipeline()
    
    try:
        result = pipeline.train(df)
        
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
#Recommandations personnalisées
@router.get("/recommend/{user_id}")
def get_recommendations(user_id: int, db: Session = Depends(get_db)):
    analysis = analyze_user(user_id, db)
    
    return {
        "recommendations": analysis.get("recommendations", []),
        "current_score": analysis.get("current_score", 0)
    }

#Métriques d'évaluation
@router.get("/metrics/{user_id}")
def get_model_metrics(user_id: int, db: Session = Depends(get_db)):
   
    data = db.query(models.DailyData).filter(
        models.DailyData.user_id == user_id
    ).order_by(models.DailyData.date).all()
    
    if len(data) < 5:
        raise HTTPException(
            status_code=400,
            detail="Minimum 5 jours requis pour calculer les métriques"
        )
    
    df = pd.DataFrame([{
        'date': d.date,
        'sommeil_h': d.sommeil_h,
        'pas': d.pas,
        'sport_min': d.sport_min,
        'calories': d.calories,
        'humeur_0_5': d.humeur_0_5,
        'stress_0_5': d.stress_0_5,
        'fc_repos': d.fc_repos
    } for d in data])
    
    pipeline = WellnessMLPipeline()
    
    try:
        result = pipeline.train(df)
        
        if result.get("status") == "success":
            return {
                "mae": result.get("mae"),
                "r2_score": result.get("r2_score"),
                "cv_mean": result.get("cv_mean"),
                "cv_std": result.get("cv_std"),
                "train_score": result.get("train_score"),
                "test_score": result.get("test_score"),
                "n_samples": result.get("n_samples")
            }
        else:
            raise HTTPException(status_code=500, detail=result.get("message"))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
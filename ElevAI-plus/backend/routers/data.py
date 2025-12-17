from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
import database
import models

router = APIRouter()

class DailyDataCreate(BaseModel):
    user_id: int
    date: str
    sommeil_h: float = Field(ge=0, le=24)
    pas: int = Field(ge=0)
    sport_min: int = Field(ge=0)
    calories: int = Field(ge=0)
    humeur_0_5: float = Field(ge=0, le=5)  
    stress_0_5: float = Field(ge=0, le=5)  
    fc_repos: int = Field(ge=30, le=200)

class DailyDataResponse(BaseModel):
    id: int
    user_id: int
    date: str
    sommeil_h: float
    pas: int
    sport_min: int
    calories: int
    humeur_0_5: float  
    stress_0_5: float  
    fc_repos: int
    
    class Config:
        from_attributes = True


@router.get("/data", response_model=List[DailyDataResponse])
def get_user_data_by_query(
    user_id: int = Query(..., description="ID de l'utilisateur"),
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    db: Session = Depends(database.get_db)
):
   
    
    # Vérifier que l'utilisateur existe
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    query = db.query(models.DailyData).filter(models.DailyData.user_id == user_id)
    
    # Appliquer les filtres de date si fournis
    if from_date:
        try:
            from_date_obj = datetime.strptime(from_date, "%Y-%m-%d").date()
            query = query.filter(models.DailyData.date >= from_date_obj)
        except ValueError:
            raise HTTPException(status_code=400, detail="Format de date 'from' invalide")
    
    if to_date:
        try:
            to_date_obj = datetime.strptime(to_date, "%Y-%m-%d").date()
            query = query.filter(models.DailyData.date <= to_date_obj)
        except ValueError:
            raise HTTPException(status_code=400, detail="Format de date 'to' invalide")
    
    results = query.order_by(models.DailyData.date).all()
    
    # Convertir les dates en strings pour la réponse
    response_data = []
    for item in results:
        response_data.append({
            "id": item.id,
            "user_id": item.user_id,
            "date": item.date.strftime("%Y-%m-%d"),
            "sommeil_h": item.sommeil_h,
            "pas": item.pas,
            "sport_min": item.sport_min,
            "calories": item.calories,
            "humeur_0_5": item.humeur_0_5,
            "stress_0_5": item.stress_0_5,
            "fc_repos": item.fc_repos
        })
    
    return response_data

#Récupérer des données
@router.get("/data/{user_id}", response_model=List[DailyDataResponse])
def get_user_data_by_path(
    user_id: int,
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    db: Session = Depends(database.get_db)
):
    
    # Vérifier que l'utilisateur existe
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    query = db.query(models.DailyData).filter(models.DailyData.user_id == user_id)
    
    # Appliquer les filtres de date si fournis
    if from_date:
        try:
            from_date_obj = datetime.strptime(from_date, "%Y-%m-%d").date()
            query = query.filter(models.DailyData.date >= from_date_obj)
        except ValueError:
            raise HTTPException(status_code=400, detail="Format de date 'from' invalide")
    
    if to_date:
        try:
            to_date_obj = datetime.strptime(to_date, "%Y-%m-%d").date()
            query = query.filter(models.DailyData.date <= to_date_obj)
        except ValueError:
            raise HTTPException(status_code=400, detail="Format de date 'to' invalide")
    
    results = query.order_by(models.DailyData.date).all()
    
    # Convertir les dates en strings pour la réponse
    response_data = []
    for item in results:
        response_data.append({
            "id": item.id,
            "user_id": item.user_id,
            "date": item.date.strftime("%Y-%m-%d"),
            "sommeil_h": item.sommeil_h,
            "pas": item.pas,
            "sport_min": item.sport_min,
            "calories": item.calories,
            "humeur_0_5": item.humeur_0_5,
            "stress_0_5": item.stress_0_5,
            "fc_repos": item.fc_repos
        })
    
    return response_data

#Ajouter des données
@router.post("/data", response_model=DailyDataResponse, status_code=201)
def create_daily_data(data: DailyDataCreate, db: Session = Depends(database.get_db)):
  
    # Vérifier que l'utilisateur existe
    user = db.query(models.User).filter(models.User.id == data.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    # Convertir la date string en objet date
    try:
        date_obj = datetime.strptime(data.date, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Format de date invalide attendu: YYYY-MM-DD")
    
    # Vérifier si une entrée existe déjà pour cette date
    existing = db.query(models.DailyData).filter(
        models.DailyData.user_id == data.user_id,
        models.DailyData.date == date_obj
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Une entrée existe déjà pour cette date")
    
    db_data = models.DailyData(
        user_id=data.user_id,
        date=date_obj,
        sommeil_h=data.sommeil_h,
        pas=data.pas,
        sport_min=data.sport_min,
        calories=data.calories,
        humeur_0_5=data.humeur_0_5,
        stress_0_5=data.stress_0_5,
        fc_repos=data.fc_repos
    )
    
    db.add(db_data)
    db.commit()
    db.refresh(db_data)
    
    # Convertir date en string pour la réponse
    response_data = {
        "id": db_data.id,
        "user_id": db_data.user_id,
        "date": db_data.date.strftime("%Y-%m-%d"),
        "sommeil_h": db_data.sommeil_h,
        "pas": db_data.pas,
        "sport_min": db_data.sport_min,
        "calories": db_data.calories,
        "humeur_0_5": db_data.humeur_0_5,
        "stress_0_5": db_data.stress_0_5,
        "fc_repos": db_data.fc_repos
    }
    
    return response_data
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False, index=True) 
    age = Column(Integer, nullable=False)
    genre = Column(String, nullable=False)
    taille_cm = Column(Integer, nullable=False)
    poids_kg = Column(Float, nullable=False)
    objectif = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)  
    created_at = Column(DateTime, server_default=func.now())

class DailyData(Base):
    __tablename__ = "daily_data"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    sommeil_h = Column(Float, nullable=False)
    pas = Column(Integer, nullable=False)
    sport_min = Column(Integer, nullable=False)
    calories = Column(Integer, nullable=False)
    humeur_0_5 = Column(Float, nullable=False)
    stress_0_5 = Column(Float, nullable=False)
    fc_repos = Column(Integer, nullable=False)
    created_at = Column(DateTime, server_default=func.now())

class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    score = Column(Float, nullable=False)
    category = Column(String, nullable=False)
    risk_prediction = Column(String, nullable=True)
    explanations = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)
    analyzed_at = Column(DateTime, server_default=func.now())
# ElevAI - Coach de Bien-etre

Application de suivi quotidien du bien-etre avec recommandations par machine learning.
Lien vers le depôt Github : https://github.com/projetsit/ElevAI-Mohammed-FASSI-FIHRI.git


## Architecture
Frontend (React)  
Backend (FastAPI)  
Base de donnees (SQLite)
Machine Learning (Random Forest)


## Installation et lancement de l'application
## Lancer l'application

Avant de lancer l'application il faut installer un ensemble de dépendances : 
On se place d'abord sur le dossier backend : cd backend

Puis on utilise la commande suivante :
pip install -r requirements.txt

Et puis on lance docker sur notre machine et on utilise la commande suivante dans la racine du projet :
docker-compose up --build


Pour arrêter l'application : 
docker-compose down -v

Ouvrir http://localhost:3000 pour accéder à l'application

## API Endpoints 
### Creer un compte

POST http://localhost:8000/users
{
  "username": "test",
  "age": 32,
  "genre": "M",
  "taille_cm": 178,
  "poids_kg": 82,
  "objectif": "Perte de poids",
  "password": "test123"
}

Commande : curl -X POST http://localhost:8000/users -H "Content-Type: application/json" -d "{\"username\":\"test\",\"age\":32,\"genre\":\"M\",\"taille_cm\":178,\"poids_kg\":82,\"objectif\":\"Perte de poids\",\"password\":\"test123\"}"


### Se connecter

POST http://localhost:8000/token
Body: {"username": "test", "password": "test123"}

Commande : curl -X POST http://localhost:8000/token -H "Content-Type: application/x-www-form-urlencoded" -d "username=test&password=test123"


### Ajouter des donnees

POST http://localhost:8000/data
Header: X-Username:test
Body: {
  "user_id": 1,
  "date": "2025-12-15",
  "sommeil_h": 7,
  "pas": 8000,
  "sport_min": 30,
  "calories": 2000,
  "humeur_0_5": 4,
  "stress_0_5": 2,
  "poids_kg": 60,
  "fc_repos": 60
}

Commande : curl -X POST http://localhost:8000/data -H "Content-Type: application/json" -H "X-Username: test" -d "{\"user_id\":1,\"date\":\"2025-12-15\",\"sommeil_h\":7,\"pas\":8000,\"sport_min\":30,\"calories\":2000,\"humeur_0_5\":4,\"stress_0_5\":2,\"poids_kg\":60,\"fc_repos\":60}"

### Voir ses donnees

GET http://localhost:8000/data
Header: X-Username: test
 Commande : curl -X GET http://localhost:8000/data/1 -H "X-Username: test"


### Voir son score

GET http://localhost:8000/analysis/{user_id}
Header: X-Username: test

Commande : curl -X POST http://localhost:8000/ml/analyze/1 -H "X-Username: test"

### Voir les métriques d'évaluation 
GET http://localhost:8000/ml/metrics/{user_id}

Commande : curl -X GET http://localhost:8000/ml/metrics/1 -H "X-Username: test"

### Page de connexion
-Formulaire de connexion
-Bouton creer un compte
-Toggle mode sombre/clair

### Dashboard
- Score global
- Graphique evolution
- Recommandations

### Ajout de donnee
- 7 champs a remplir
- Boutons enregistrer/annuler

## Tests
Il faut que l'application soit lancée afin de lancer les tests
Pour lancer les tests il faut se placer dans le dossier tests puis lancer cette commande :
npx playwright test


## Technologies
- Backend : Python, FastAPI, SQLite, scikit-learn
- Frontend : React, Recharts
- Tests : Playwright
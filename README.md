# Mini Chat Dockerisé

## Auteurs
- Di Lorenzo Mika  
- Lacour‑Versier Théault  

## Présentation du projet
Ce projet consiste à créer une application web simple de chat en temps réel conteneurisée avec Docker.

L'objectif est de démontrer :
- la création d’une application web simple
- la communication avec une base de données
- l’utilisation de Docker pour déployer une application

L’application permet aux utilisateurs d’envoyer des messages dans un chat en temps réel.  
Les messages sont sauvegardés dans une base de données PostgreSQL afin de conserver l’historique.

---

# Architecture du projet

Le projet est composé de trois services :

### Serveur Web
Un serveur **Nginx** qui sert l’interface utilisateur (HTML / JavaScript).

### API
Une application **Node.js** utilisant **Express** et **Socket.IO** pour gérer la communication en temps réel entre les utilisateurs.

### Base de données
Une base **PostgreSQL** qui stocke les messages envoyés dans le chat.

---

# Structure du projet

```
Harmoni/
├── docker-compose.yml
├── docker-compose-develop.yml
├── README.md
├── server/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── index.js
└── web/
    └── index.html
```

---

# Image Docker

L’API du projet est disponible publiquement sur Docker Hub :

```
theaultlv/mini-chat-api
```

Elle peut être téléchargée avec :

```bash
docker pull theaultlv/mini-chat-api
```

---

# Lancer le projet avec Docker Compose

Depuis le dossier du projet :

```bash
docker compose up --build
```

Puis ouvrir dans un navigateur :

```
http://localhost:8080
```

---

# Lancer le projet sans Docker Compose

## 1. Lancer la base de données

```bash
docker run -d --name chat-db \
-e POSTGRES_USER=chat \
-e POSTGRES_PASSWORD=chat \
-e POSTGRES_DB=chat \
postgres:16-alpine
```

## 2. Lancer l’API

```bash
docker run -d --name chat-api \
-e DB_HOST=chat-db \
-e DB_PORT=5432 \
-e DB_USER=chat \
-e DB_PASSWORD=chat \
-e DB_NAME=chat \
-p 3000:3000 \
--link chat-db \
theaultlv/mini-chat-api
```

## 3. Lancer le serveur web

Depuis le dossier du projet :

```bash
docker run -d --name chat-web \
-p 8080:80 \
-v $(pwd)/web:/usr/share/nginx/html:ro \
nginx:alpine
```

---

# Accès à l'application

Une fois les conteneurs lancés, l’application est accessible à l’adresse :

```
http://localhost:8080
```

Les utilisateurs peuvent envoyer des messages dans le chat.  
Les messages sont transmis en temps réel et enregistrés dans la base de données.

---

# Technologies utilisées

- Docker
- Docker Compose
- Node.js
- Express
- Socket.IO
- PostgreSQL
- Nginx
- HTML / JavaScript
# 🎯 QuizBlitz — Quiz multijoueur en temps réel

Un quiz en direct, ultra-simple. Partagez le lien, déposez une image, tout le monde joue.

## 🚀 Déployer en 2 minutes (gratuit)

### Option 1 — Render.com (recommandé, le plus simple)

1. Créez un compte sur [render.com](https://render.com) (gratuit)
2. Cliquez **"New" → "Web Service"**
3. Choisissez **"Deploy from a public Git repository"** ou uploadez le code
4. Configurez :
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
   - **Plan** : Free
5. Cliquez **Deploy**
6. Render vous donne un lien (ex: `https://quizblitz-xxxx.onrender.com`)
7. Partagez ce lien — c'est tout !

### Option 2 — Railway.app

1. Créez un compte sur [railway.app](https://railway.app)
2. Cliquez **"New Project" → "Deploy from GitHub"** ou glissez le dossier
3. Railway détecte Node.js automatiquement
4. Cliquez **Deploy** — vous obtenez un lien public

### Option 3 — En local (pour tester)

```bash
# Dans le dossier quizblitz/
npm install
npm start
```

Ouvrez `http://localhost:3000` — partagez votre IP locale pour jouer en réseau local.

---

## 🎮 Comment jouer

1. **Ouvrir le lien** — tout le monde ouvre la même URL
2. **Entrer un pseudo** — chaque joueur entre son nom
3. **Déposer une image** — n'importe qui clique/glisse une image de question
4. **Répondre** — tout le monde tape sa réponse
5. **Valider** — quand quelqu'un a bon, cliquez ✓ sur sa réponse
6. **Points** — le gagnant reçoit 10 points, on passe à la question suivante

C'est tout. Pas de compte, pas de configuration.

---

## 📁 Structure

```
quizblitz/
├── server.js          ← Serveur Node.js + Socket.io
├── package.json       ← Dépendances
├── public/
│   └── index.html     ← Interface complète (HTML + CSS + JS)
└── README.md
```

3 fichiers. Zéro base de données. Tout tient en mémoire.

---

## ⚡ Stack technique

- **Serveur** : Node.js + Express + Socket.io
- **Frontend** : HTML/CSS/JS vanilla (un seul fichier)
- **Temps réel** : WebSockets via Socket.io
- **Base de données** : aucune (en mémoire)
- **Hébergement** : n'importe quel hébergeur Node.js

---

## 💡 Notes

- Les données sont en mémoire → elles disparaissent si le serveur redémarre
- Les images sont compressées côté client avant envoi (max ~800px)
- Fonctionne sur mobile, tablette, PC
- Pas de limite de joueurs (tant que le serveur tient)
- Reconnexion automatique si la connexion est perdue

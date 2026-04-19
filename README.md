# Boost Exports — Dashboard Client

Dashboard React pour clients Boost Exports. Fetch live depuis n8n `boostdashboard-data` endpoint, connecté à `Fiche_Prospect` + `publications` + `calendrier_editorial`.

## 🚀 Déploiement rapide Mounir

### Étape 1 — Installation locale (~5 min)
```powershell
cd C:\Users\pc\Desktop\AGENTIC\Team\dashboard-react-project
npm install
npm run dev
```

Ouvre automatiquement http://localhost:5173. Teste avec :
- http://localhost:5173/?prospect_id=BE-001
- http://localhost:5173/BE-001

Si l'endpoint n8n n'est pas encore créé, tu verras une bannière d'erreur + les placeholders (pas de crash).

### Étape 2 — Build production (~1 min)
```powershell
npm run build
```
Génère `dist/` avec les assets static.

### Étape 3 — Push sur GitHub
```powershell
cd C:\Users\pc\Desktop\AGENTIC\Team\dashboard-react-project
git init
git add .
git commit -m "Dashboard client Boost Exports v2"
git branch -M main
git remote add origin https://github.com/mounir-ben/boost-exports-dashboard.git
git push -u origin main
```

(Créer d'abord le repo vide sur GitHub)

### Étape 4 — Cloudflare Pages
1. Cloudflare → **Workers & Pages** → **Create Application** → **Pages** → **Connect to Git**
2. Sélectionner le repo `boost-exports-dashboard`
3. Build settings :
   - Framework preset : `Vite`
   - Build command : `npm run build`
   - Build output directory : `dist`
4. Deploy

### Étape 5 — Custom domain
1. Dans Cloudflare Pages → `Custom domains` → `Setup custom domain`
2. Entrer `dashboard.boostexports.online`
3. Cloudflare créera automatiquement le CNAME dans le DNS de boostexports.online (tu es déjà sur Cloudflare pour ce domaine)

### Étape 6 — Test live
- https://dashboard.boostexports.online/?prospect_id=BE-001
- https://dashboard.boostexports.online/BE-001 (grâce au `_redirects`)

## 📁 Structure

```
dashboard-react-project/
├── src/
│   ├── main.jsx            # Entry point
│   ├── DashboardClient.jsx # Composant principal (fetch live)
│   └── index.css           # Tailwind
├── public/
│   └── _redirects          # Cloudflare Pages : route /:id vers /?prospect_id=:id
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
└── README.md
```

## 🔌 Endpoint n8n attendu

Le dashboard fetch :
```
GET https://simpliify.app.n8n.cloud/webhook/boostdashboard-data?prospect_id=BE-001
```

Doit retourner un JSON au format `mockData` (voir section 14 du `SKILL-boostdirmark-pattern.md`).

**Si le workflow n8n n'est pas encore créé** : voir [BRIQUE-1-workflow-boostdashboard-data.md](../BRIQUE-1-workflow-boostdashboard-data.md) pour le code SDK et les instructions de création manuelle dans l'UI n8n.

## 🎨 Personnalisation par client (futur)

Pour V3 : brand_colors + brand_logo_url lus depuis Fiche_Prospect, injectés dans le CSS.

## 🐛 Debug

- **CORS error** : vérifier que le webhook n8n a `allowedOrigins: '*'` dans ses options.
- **Données vides** : vérifier que la ligne `prospect_id` existe dans `Fiche_Prospect`.
- **Cache Cloudflare** : purger le cache depuis le dashboard Cloudflare après chaque déploiement.

---

*v2 — 19/04/2026 — Claude pour Mounir Ben / Boost Exports*

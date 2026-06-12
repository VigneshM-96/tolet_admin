# Exity – Admin Console

> Developed by Exity as part of its intelligent business automation ecosystem.

---

## 📌 About the Project

Exity Admin Console is an AI-powered management platform designed to streamline operations, automate workflows, and provide intelligent insights for modern business environments.

The platform provides:  
- 🧠 AI-Driven Tools – Smart insights and automated decision support
- 💬 Interactive Assistants – Chat-based features for guidance & automation
- 🌐 Multi-Language Support – Ready for global-scale usage
- ⚙️ Modular Architecture – Easily expandable for different business verticals

---

## 🛠 Tech Stack

- **Frontend:** React + TypeScript + Vite  
- **Styling:** TailwindCSS + Custom Themes  
- **State Management:** Redux Toolkit + Context API  
- **Internationalization (i18n):** Multi-language (Korean-first)   
- **Routing:** React Router v6  
- **Middleware:** Request/response pipelines for chatbot + APIs  

```plaintext
src/
├── assets/           # 🖼️ Static assets (images, fonts, icons)
├── common/           # 🤝 Shared helpers, constants, and utilities
├── components/       # 🧩 Reusable UI components (e.g., Button, Card, Modal)
├── contexts/         # 🌐 React Context providers (e.g., AuthContext, ThemeContext)
├── guard/            # 🛡️ Route guards for access control
├── hooks/            # 🪝 Custom React hooks (e.g., useDebounce, useLocalStorage)
├── layouts/          # 📰 Main application layouts (e.g., GameLayout, DashboardLayout)
├── lib/              # 📚 External library configurations or adapters
├── middleware/       # 🔗 Middleware logic (e.g., for Redux or API calls)
├── pages/            # 📄 Top-level page components for each route
├── provider/         # 📦 App-level providers (e.g., Redux store, theme)
├── redux/            # 🔁 Redux Toolkit state management (slices, store)
├── routes/           # 🗺️ Application route configuration
├── services/         # 📡 API service layers (e.g., authService, tarotAPI)
├── themes/           # 🎨 Theme definitions (e.g., dark, light)
├── types/            # 📝 Global TypeScript types and interfaces
├── utils/            # 🛠️ General utility functions
│
├── index.css         # 🎨 Global stylesheets
├── main.tsx          # 🚀 Main application entry point
├── page-skeleton-loader.tsx # 💀 Loading skeleton components
└── vite-env.d.ts     # ⚙️ Vite environment type definitions
```
## 🚀 Getting Started

### 1️⃣ Clone Repository
```bash
git clone https://github.com/devshajjad/bitstep-admin.git
cd bitstep-admin
```
### 2️⃣ Install Dependencies
```
npm install
```
### 3️⃣ Setup Environment
```
VITE_PUBLIC_BASE_API_URL=https://api.yourdomain.com
```
### 4️⃣ Run Development
```
npm run dev
```
5️⃣ Build for Production
```
npm run build
```

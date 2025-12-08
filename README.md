# 🎬 Movie Explorer

A small web application for discovering movies, viewing details, and managing personal favorites with notes and ratings.
Built with **Next.js**, **[TanStack Query](https://tanstack.com/query/latest/docs)**, **[TanStack Store](https://tanstack.com/store/latest/docs)**, and **[shadcn/ui](https://ui.shadcn.com/)**.

This project was developed as a take-home exercise (~3 hours) to demonstrate technical decision-making, state management patterns, and component-driven development.

---

## 🚀 Setup & Run Instructions

### Prerequisites
- **Node.js** v18+
- **pnpm**, **npm**, or **yarn**

### 1️⃣ Install dependencies
```bash
pnpm install
```

### 2️⃣ Configure environment variables
Create a `.env` file in the project root with your TMDB (or similar) API key:

```bash
TMDB_API_KEY=your_api_key_here
TMDB_ACCESS_TOKEN=your_access_token_here
```

### 3️⃣ Run the development server
```bash
pnpm dev
```
The app should now be available at
👉 [http://localhost:3000](http://localhost:3000)

### 🔧 Build for production
```bash
pnpm build && pnpm start
```

---

## 🌐 Hosted App
Access the deployed version here:
👉 [https://movie-explorer-zeta-sand.vercel.app/](https://movie-explorer-zeta-sand.vercel.app/)

---

## 🧩 Features

- **Search** by movie title
- **View details** (poster, overview, release year, runtime)
- **Favorite management** — add/remove favorites, rate 1–5, and leave notes
- **Persistence** — favorites stored in **LocalStorage**
- **Server proxy** for fetching movie data securely (API key hidden on the server)
- **Responsive UI**, built using **shadcn/ui** and **Tailwind CSS**

---

## ⚙️ Technical Decisions & Tradeoffs

### **TanStack Query**
- **Choice:** Manages asynchronous data fetching, caching, and invalidation for movie search and details.
- **Reasoning:** Avoids manual `useEffect` + `useState` boilerplate; keeps data fresh automatically.
- **Tradeoff:** Slightly higher bundle size and conceptual overhead compared to lightweight fetch wrappers.

---

### **TanStack Store**
- **Choice:** Chosen for local UI state and favorites list (instead of Redux or Zustand).
- **Reasoning:** Lightweight, simple state container with React-first API; strong TypeScript integration.
- **Tradeoff:** Smaller community and fewer ecosystem tools than Redux or Zustand, but very easy to set up and use.

---

### **shadcn/ui**
- **Choice:** Used for UI components (buttons, modals, rating controls) built on top of Radix primitives.
- **Reasoning:** Combines accessibility, composability, and freedom in styling with Tailwind CSS.
- **Tradeoff:** Requires some initial boilerplate setup and manual customization, but delivers full design control.

---

### **Persistence**
- **Choice:** Used **LocalStorage** for favorites persistence (baseline requirement).
- **Optional:** Could extend to **API route + lightweight DB** (e.g., SQLite with Prisma) for server-side persistence.
- **Tradeoff:** LocalStorage is limited to a single device; server persistence would enable account sharing.

---

### **API Proxy**
- **Choice:** Next.js API route acts as a proxy to TMDB, injecting the API key server-side.
- **Reasoning:** Prevents exposing sensitive keys in the browser.
- **Tradeoff:** Adds one extra network hop but ensures secure API access.

---

## 🧠 Known Limitations & Future Improvements

### Known Limitations
- No authentication — favorites are local only.
- Limited mobile polish (basic responsive layout).
- Minimal error boundary beyond TanStack Query’s defaults.
- No form validation for notes/rating inputs.

### If Given More Time
- Add **persistent backend storage** (SQLite/Postgres + Prisma).
- Include **search** and **pagination/infinite scroll** for favorites.
- Implement **offline caching** and **optimistic updates** in TanStack Query.
- Introduce **tests** (React Testing Library + Playwright).
- Add **filtering/sorting** for movie and favorite searching.

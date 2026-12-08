# MediSlot

MediSlot is a clinic appointment booking application with a Vite + React frontend and a separate Express REST API backed by MongoDB.

## Project structure

```text
medislot/
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── controllers/
│   ├── events/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Run the frontend

```bash
cd frontend && npm i && npm run dev
```

## Run the backend

```bash
cd backend && npm i && node server.js 
```

Before starting the backend, copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
To create a doctor login, register an account and change its `User.role` to `doctor` directly in MongoDB; registration always creates patients.
Create a matching `Doctor` profile separately with its name, specialization, consultation fee, and availability.

## Richardson Maturity Model

MediSlot reaches Level 2: it uses resource-oriented URLs and appropriate HTTP methods and status codes.
It does not reach Level 3 because responses do not include hypermedia links (HATEOAS).

## Lazy Loading Performance

| Build | Main JS bundle (index-*.js) |
|---|---|
| Before lazy loading (static import of DoctorPanel) | ___ kB |
| After lazy loading (React.lazy) | ___ kB |

1. In `frontend/`, temporarily use `import DoctorPanel from "./pages/DoctorPanel"` in `App.jsx`, run `npm run build`, and note the size of the main `index-*.js` file.
2. Switch back to `React.lazy`, run `npm run build` again, note the new main bundle size, and confirm a separate `DoctorPanel-*.js` chunk exists in `dist/assets`.
3. Screenshots: (a) terminal output of the second build showing the DoctorPanel chunk, (b) Chrome DevTools → Network → throttling "Slow 3G", disable cache, log in as a doctor, open `/doctor`, and show that the DoctorPanel chunk is requested only at that moment.

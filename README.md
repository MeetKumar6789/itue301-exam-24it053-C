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
│   ├── seed.js
│   ├── server.js
│   ├── controllers/
│   ├── events/
│   ├── listeners/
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

Before starting the backend, copy `.env.example` to `.env` and set `JWT_SECRET`. The example MongoDB URI connects to a separate local `medislot` database; change it if your MongoDB server uses a different address.
To create a doctor login, register an account and change its `User.role` to `doctor` directly in MongoDB; registration always creates patients.
Create a matching `Doctor` profile separately with its name, specialization, consultation fee, and availability.

## MongoDB seed data

With MongoDB running and the backend `.env` configured, seed three doctor profiles (including one unavailable doctor) with:

```bash
cd backend && npm run seed
```

The seed script updates matching doctor names, so it can be run again without creating duplicates.

## Doctor cache response-time evidence

The following local measurements were collected from six HTTP requests to `GET /api/v1/doctors`, forcing a cache invalidation between each MISS and HIT pair:

| Cache result | Request 1 | Request 2 | Request 3 | Average |
|---|---:|---:|---:|---:|
| MISS (MongoDB) | 5.96 ms | 5.13 ms | 5.18 ms | 5.42 ms |
| HIT (node-cache) | 3.24 ms | 1.64 ms | 2.03 ms | 2.30 ms |

These local Node-fetch measurements show cached requests were faster in this run; timings vary by machine, so capture Postman timings separately if required for submission.

## Asynchronous reminder evidence

The appointment request returned before the simulated two-second reminder completed:

```text
[REMINDER] start [2026-12-08T09:56:12.912Z] appointment=MS1796723772901645154 doctor=Dr. Asha Menon date=2026-12-09 time=12:30
[POST] [/api/v1/appointments] [201] [19.53 ms]
[REMINDER] done [2026-12-08T09:56:14.915Z] appointment=MS1796723772901645154 doctor=Dr. Asha Menon date=2026-12-09 time=12:30
```

## Scaling analysis

With three instances, `node-cache` is per-process, so cached values and invalidation can disagree; use shared Redis caching with cross-instance invalidation.
An in-process `EventEmitter` reaches only its own instance and loses work on restart; publish reminders to a durable shared queue with workers.
Two instances can both pass the slot `findOne` check before either saves; enforce uniqueness atomically with a slot-reservation record/index and release it on cancellation.
Keep API instances stateless by storing shared cache, queued work, and booking reservations outside process memory.

## Database error example

Registering an email address that already exists returns HTTP 409 with `{ "success": false, "message": "Email already registered" }`. Mongoose validation errors return HTTP 400 with a list of field-level messages in `errors`.

## Richardson Maturity Model

MediSlot reaches Level 2: it uses resource-oriented URLs and appropriate HTTP methods and status codes.
It does not reach Level 3 because responses do not include hypermedia links (HATEOAS).

1. In `frontend/`, temporarily use `import DoctorPanel from "./pages/DoctorPanel"` in `App.jsx`, run `npm run build`, and note the size of the main `index-*.js` file.
2. Switch back to `React.lazy`, run `npm run build` again, note the new main bundle size, and confirm a separate `DoctorPanel-*.js` chunk exists in `dist/assets`.
3. Screenshots: (a) terminal output of the second build showing the DoctorPanel chunk, (b) Chrome DevTools → Network → throttling "Slow 3G", disable cache, log in as a doctor, open `/doctor`, and show that the DoctorPanel chunk is requested only at that moment.

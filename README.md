# Events Dashboard

Phase 1 sets up the project structure only.

## What is included

- Separate `backend` and `frontend` folders
- JavaScript-based `package.json` files
- A basic folder structure for each app
- Placeholder files so the structure is visible in Git

## What is intentionally not included yet

- Docker
- Supabase
- Backend API implementation
- Frontend application implementation

## Project Structure

```text
events_dashboard/
├── backend/
│   ├── package.json
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── index.js
├── frontend/
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── main.js
└── .gitignore
```

## Next Phase Ideas

- Choose the frontend stack
- Add the backend runtime and API design
- Introduce Supabase when the data model is ready

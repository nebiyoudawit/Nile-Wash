# Nile Wash

Laundry shop management: orders, pickups, payments, the cash drawer, pricing, expenses and financial reports. English and Amharic.

- **Frontend** (this folder): React 19, Vite, Tailwind CSS.
- **Backend** (`server/`): Express 5, Prisma, PostgreSQL, JWT login.

## Run it locally

You need Node 22 and a running PostgreSQL.

**1. Backend**

```bash
cd server
npm install
cp .env.example .env        # then fill in DATABASE_URL and JWT_SECRET
npm run db:generate         # build the Prisma client
npm run db:migrate          # create the tables
npm run db:seed             # starting items, services, accounts and the two logins (run once)
npm run dev                 # http://localhost:4000
```

**2. Frontend**

```bash
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:4000/api
npm run dev                 # http://localhost:5173
```

The seed creates an owner login and a front desk login (see `server/prisma/seed.js`). Change both passwords from the user menu after the first login.

## Checks

```bash
npm run lint                # frontend and server code style
npm run build               # production build into dist/
cd server && npm test       # API rules: logins, roles and input checks (no database needed)
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/pages` | One folder per screen: `employee/` for the front desk, `Admin/` for the owner |
| `src/components` | Shared pieces: layouts, modals, charts, print preview |
| `src/data/api.js` | Every call the frontend makes to the server |
| `src/i18n/am.js` | The Amharic wording |
| `server/src/routes` | Which address needs which login and role |
| `server/src/controllers` | What each address does |
| `server/prisma/schema.prisma` | The database tables |

## Settings

| File | Name | Meaning |
| --- | --- | --- |
| `.env` | `VITE_API_URL` | Where the frontend finds the API. Leave unset in production to use `/api` on the same address |
| `server/.env` | `PORT` | Port the API listens on |
| `server/.env` | `CLIENT_ORIGIN` | The frontend's address, allowed to call the API |
| `server/.env` | `DATABASE_URL` | PostgreSQL connection |
| `server/.env` | `JWT_SECRET` | Long random text that signs logins. Keep it secret |
| `server/.env` | `TRUST_PROXY` | Set to `1` only when the API runs behind nginx or another proxy |

# FWE_Project

## Setup Project

### Backend

Setup project for backend. Use Nodemon for developing

```bash
cd backend
pnpm i
pnpm run dev
```

Setup environment variables. Create an .env file

```typescript
DATABASE_URI= <MONGODB_URI>
DATABASE_NAME=playpals
JWT_SECRET=<SECRET>

```

### Frontend

Setup project for frontend

```bash
cd frontend
pnpm i
pnpm run dev
```

Setup .env file

```bash
VITE_MAPBOX_ACCESS_TOKEN:<MAPBOX_KEY>
```

create a key.ts

```typescript
export const MAPBOX_ACCESS_TOKEN = <PUBLIC_MAPBOX_TOKEN>
```

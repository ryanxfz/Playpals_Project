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
```

### Frontend

Setup project for frontend

```bash
cd frontend
pnpm i
pnpm run dev
```

Setup key file

```bash
cd utils
```

create a key.ts

```typescript
export const MAPBOX_ACCESS_TOKEN = <PUBLIC_MAPBOX_TOKEN>
```

# FWE_Project - PlayPals

A web application for finding and hosting local sports activities, connecting sports enthusiasts, and building communities.

Gruppe: TRAP

- Thierry Joel Jonathan Ong
- Patrick Chiu
- Ryan Zebua
- Bryan Austin Suhartaa

## ✨ Features

Activity Management

- Find Games: Discover nearby sports activities using an interactive map
- Host Games: Create and manage your own sports activities
- Join Games: Join activities hosted by others in your area
- Activity Details: View comprehensive information about each activity

User Experience

- Interactive Map: See activities and sports venues on a map with customizable radius
- Real-time Chat: Communicate with other participants in activity-specific chat rooms
- Profile Management: Track activities you've joined or hosted
- Activity Status: Activities automatically update to "completed" when the date passes

Social Features

- Player Management: Host can manage participants, with ability to remove players
- Direct Navigation: Get directions to activity locations via Google Maps integration
- Sport Filtering: Find activities by sport type and location

## 🔄 Frontend Routes

| Route           | Component         | Description                                        |
| --------------- | ----------------- | -------------------------------------------------- |
| `/`             | `<Landing />`     | Landing page with application overview             |
| `/find-game`    | `<FindGame />`    | Interactive map to discover nearby activities      |
| `/host-game`    | `<HostGame />`    | Interface for creating and managing activities     |
| `/profile`      | `<Profile />`     | User profile with hosted and joined activities     |
| `/host-details` | `<HostDetails />` | Detailed view for hosts to manage their activities |
| `/chat`         | `<Chat />`        | Activity-specific chat rooms                       |

## 🚀 Setup and Installation

Prerequisites

- Node.js (v18 or later)
- MongoDB
- pnpm package manager
- MapBox API Key
- JWT Key

### Backend setup

1. Navigate to the backend directory

```bash
cd backend
pnpm i
pnpm run dev
```

2. Configure environment variables

```typescript
# Create .env file with:
DATABASE_URI=<MONGODB_URI>
DATABASE_NAME=playpals
JWT_SECRET=<SECRET>
```

### Frontend setup

1. Navigate to frontend directory

```bash
cd frontend
pnpm i
pnpm run dev
```

2. Configure environment variables

```bash
# Create .env file with:
VITE_MAPBOX_ACCESS_TOKEN=<MAPBOX_KEY>
```

### 💡 Getting Started

After installation, create an account to start finding or hosting activities in your area. The interactive map makes it easy to discover sports venues and join activities that match your interests. As a host, you have full control over your activities, including player management and communication.

## 🛠️ Technologies Used

Backend

- Node.js with Express
- TypeScript
- MongoDB with Mongoose
- Socket.IO for real-time communication
- JWT for authentication
- OpenAPI/Swagger for API documentation

Frontend

- React 19 with TypeScript
- Vite for fast development
- React Router for navigation
- React Hook Form for form management
- TanStack Query for data fetching
- Tailwind CSS with Shadcn UI components
- MapBox for interactive maps

Development Tools

- pnpm for package management
- Jest for backend testing
- Vitest and React testing library for frontend testing
- ESLint and Prettier for code formatting

## 🔌 API Architecture

The backend provides comprehensive RESTful endpoints for:

- User authentication and management
- Activity creation, retrieval, and management
- Sport type and venue management
- User-activity relationships (joining/leaving)
- Chat message persistence

Socket.IO enables real-time features:

- Live chat messaging
- Activity updates
- User presence indicators

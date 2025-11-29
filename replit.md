# Servicos Gerenciamento - Sistema de Gerenciamento de Serviços Automotivos

## Overview
This is a service management system for automotive services with two components:
1. **Backend API** - Node.js, Express, SQLite (runs on port 3001)
2. **React Native App** - Expo-based mobile/web app (runs on port 5000)

## Project Architecture

### Backend API (Root - port 3001)
- **Entry Point**: `index.js`
- **Static Frontend**: HTML files in `public/` directory (legacy web app)
- **REST API**: Express.js with SQLite database
- **Database**: `database.sqlite`

### React Native App (app/ - port 5000)
- **Framework**: Expo + React Native
- **Navigation**: expo-router (file-based routing)
- **Styling**: NativeWind (TailwindCSS for React Native)
- **State Management**: TanStack Query (React Query)
- **Design**: Dark theme (#0f172a) with blue accents (#3b82f6)

### Directory Structure
```
├── app/                  # React Native App (Expo)
│   ├── src/
│   │   ├── app/         # expo-router screens
│   │   │   ├── (auth)/  # Authentication screens
│   │   │   └── (tabs)/  # Tab-based main screens
│   │   ├── components/  # Reusable components
│   │   ├── contexts/    # React contexts (Auth)
│   │   ├── services/    # API client
│   │   └── styles/      # Global styles
│   ├── package.json
│   └── tailwind.config.js
├── public/               # Legacy HTML frontend
├── src/
│   ├── config/          # Database and configuration
│   ├── middleware/      # Authentication middleware
│   └── routes/          # API route handlers
├── api/                  # Alternative MySQL API (not active)
├── database.sqlite      # SQLite database
└── index.js            # Backend API server
```

### Alternative MySQL API (api/ folder)
The `api/` directory contains an alternative MySQL-based API implementation. Not currently active.

## Features

- User authentication and authorization
- Service management (CRUD operations)
- Expense tracking
- Appointment scheduling
- Financial reporting and period closing
- Withdrawal tracking
- Mobile-responsive interface
- Admin and user roles

## Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: SQLite3
- **Frontend**: Vanilla JavaScript with Tailwind CSS
- **Security**: bcryptjs for password hashing, helmet for security headers
- **Session Management**: express-session

## Database

The application uses SQLite with the following main tables:
- `users` - User accounts and authentication
- `services` - Service records
- `expenses` - Expense tracking
- `appointments` - Service appointments
- `closed_periods` - Financial period closures
- `withdrawals` - Withdrawal records
- `system_settings` - Application settings

## Default Credentials

- **Username**: admin
- **Password**: admin123

## Development Notes

### Replit Configuration
- The application is configured to run on port 5000 (Replit's standard webview port)
- Server binds to `0.0.0.0` to allow external access
- Database is automatically initialized on startup

### Deployment
- Deployment target: VM (always-on instance for stateful SQLite application)
- Run command: `node index.js`
- Database persists on the VM's persistent storage
- VM deployment is required because SQLite needs a persistent filesystem

## API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `POST /api/register` - User registration

### Services
- `GET /api/services` - List all services
- `POST /api/services` - Create new service
- `PUT /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service

### Expenses
- `GET /api/expenses` - List expenses
- `POST /api/expenses` - Create expense
- `DELETE /api/expenses/:id` - Delete expense

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/periods` - Get closed periods
- `POST /api/periods/close` - Close current period

### Additional Routes
- Appointments, settings, service history, admin management, withdrawals

## React Native App Screens

### Authentication
- **Login** (`/login`) - User authentication with glassmorphism design

### Main Tabs
- **Dashboard** - Overview with stats (services, revenue, expenses, profit)
- **Services** - List and manage services (add, delete)
- **Expenses** - Track and manage expenses (add, delete)
- **History** - View closed periods
- **Profile** - User profile and settings

## Recent Changes (Nov 27, 2025)

- Added React Native app with Expo in `app/` directory
- Implemented dark theme design matching original HTML app
- Created tab-based navigation with expo-router
- Set up API integration with TanStack Query
- Backend API moved to port 3001, React Native on port 5000
- Both workflows configured for automatic startup

## Running the Application

Both apps start automatically via configured workflows:
- **Backend API**: `node index.js` (port 3001)
- **React Native App**: `cd app && npm run web` (port 5000)

## Access Points

### React Native App (Primary - Port 5000)
- **Login**: `/` (auto-redirects based on auth state)
- **Dashboard**: `/(tabs)/`
- **Services**: `/(tabs)/services`
- **Expenses**: `/(tabs)/expenses`
- **History**: `/(tabs)/history`
- **Profile**: `/(tabs)/profile`

### Legacy HTML App (Port 3001)
- **Main Login**: `http://localhost:3001/`
- **Mobile View**: `http://localhost:3001/mobile`
- **Admin Desktop**: `http://localhost:3001/admin`
- **Admin Mobile**: `http://localhost:3001/mobile-admin`

## Building Mobile APK

To build a standalone APK for Android:
```bash
cd app
npx eas build --platform android --profile preview
```

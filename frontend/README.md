# Canteen Management System - Frontend

A modern React-based frontend for the Canteen Management System, built with Vite for fast development and optimized production builds.

## 🚀 Features

- **Modern React**: Built with React 19.2.4 and Vite 8.0.4
- **Secure Authentication**: HTTP-only cookie-based authentication with automatic token refresh
- **Role-Based UI**: Different interfaces for Admin, Coordinator, Manager, and Public users
- **Responsive Design**: Mobile-friendly interface with custom CSS
- **Real-time Updates**: Live notifications and data updates
- **QR Code Integration**: Built-in QR code scanning for voucher redemption
- **Charts & Analytics**: Interactive charts using Chart.js for reporting
- **File Upload**: Image upload functionality for menu items

## 🛠️ Technology Stack

- **React 19.2.4**: Modern React with concurrent features
- **Vite 8.0.4**: Fast build tool and development server
- **React Router DOM 7.14.0**: Client-side routing
- **Axios 1.15.0**: HTTP client with automatic token refresh
- **Chart.js 4.5.1**: Chart generation library
- **React-ChartJS-2 5.3.1**: React wrapper for Chart.js
- **Lucide React 1.8.0**: Modern icon library
- **HTML5-QRCode 2.3.8**: QR code scanning
- **React Hot Toast 2.6.0**: Toast notifications
- **CSS Modules**: Scoped styling

## 🏗️ Project Structure

```
frontend/
├── public/                 # Static assets
│   ├── vite.svg
│   └── favicon.ico
├── src/
│   ├── assets/            # Images, fonts, etc.
│   ├── components/        # Reusable UI components
│   ├── context/           # React Context providers
│   │   └── AuthContext.jsx # Authentication state management
│   ├── layouts/           # Layout components
│   │   ├── DashboardLayout.jsx
│   │   └── ...
│   ├── pages/             # Page components by role
│   │   ├── admin/         # Admin-specific pages
│   │   ├── coordinator/   # Coordinator pages
│   │   ├── manager/       # Manager pages
│   │   ├── public/        # Public pages
│   │   └── reports/       # Report pages
│   ├── utils/             # Utility functions
│   │   └── api.js         # API client with auth
│   ├── App.css            # Global styles
│   ├── App.jsx            # Main app component
│   ├── index.css          # Base styles
│   └── main.jsx           # App entry point
├── index.html             # HTML template
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite configuration
└── eslint.config.js       # ESLint configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running (see main README)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   # Copy environment file
   cp .env.example .env

   # Edit .env with your backend URL
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔐 Authentication

The frontend uses secure HTTP-only cookies for authentication:

- **Login**: Credentials sent to `/api/auth/login`
- **Token Refresh**: Automatic refresh using `/api/auth/refresh`
- **Logout**: Token revocation via `/api/auth/logout`
- **Protected Routes**: Role-based route protection

## 🎨 UI Components

### Layouts
- **DashboardLayout**: Main layout for authenticated users
- **Role-specific navigation**: Different menus per user role

### Pages by Role

#### Admin
- **AdminDashboard**: User management and approvals
- **User registration** with OTP verification

#### Coordinator
- **Dashboard**: Voucher creation and management
- **Department oversight**

#### Manager
- **MenuDashboard**: Menu item management
- **Pricing and inventory control**

#### Public
- **RegisterAdmin**: Initial admin registration
- **ScanVoucher**: QR code voucher scanning
- **ViewBill**: Transaction receipt viewing

#### Reports
- **ReportsDashboard**: Analytics and reporting interface

## 📱 Responsive Design

- **Mobile-first approach** with responsive breakpoints
- **Touch-friendly** interface for mobile devices
- **Adaptive layouts** for different screen sizes

## 🔧 Development

### Code Style
- **ESLint**: Code linting and formatting
- **CSS Modules**: Scoped component styling
- **Component-based architecture**: Reusable, maintainable components

### API Integration
- **Axios interceptors**: Automatic token refresh
- **Error handling**: Comprehensive error management
- **Loading states**: User feedback during API calls

## 📦 Build & Deployment

### Development Build
```bash
npm run dev
# Serves on http://localhost:5173
```

### Production Build
```bash
npm run build
# Output in dist/ directory
```

### Docker Integration
The frontend is containerized and served via Nginx in production.

## 🤝 Contributing

1. Follow the existing code style
2. Use CSS Modules for component styling
3. Implement proper error handling
4. Test on multiple devices/browsers
5. Update documentation as needed

## 📄 License

This project is part of the Canteen Management System.

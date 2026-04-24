# 📋 **Canteen Management System - Complete Project Documentation**

## 🏗️ **Architecture Overview**

This is a **full-stack web application** for managing canteen operations with role-based access control. The system consists of a **Spring Boot backend** serving REST APIs and a **React frontend** providing the user interface, all containerized with Docker for easy deployment.

---

## 🛠️ **Technology Stack**

### **Backend (Spring Boot)**
- **Framework**: Spring Boot 4.0.5
- **Java Version**: Java 21 (LTS)
- **Database**: MySQL 8.0 with JPA/Hibernate
- **Security**: Spring Security + JWT Authentication
- **Build Tool**: Maven
- **Database Migration**: Flyway
- **Email Service**: Spring Mail (SMTP)
- **Documentation**: OpenAPI/Swagger UI
- **Additional Libraries**:
  - **ZXing**: QR Code generation
  - **OpenPDF**: PDF report generation
  - **Apache POI**: Excel report generation
  - **JJWT**: JSON Web Token handling

### **Frontend (React)**
- **Framework**: React 19.2.4
- **Build Tool**: Vite 8.0.4
- **Routing**: React Router DOM 7.14.0
- **HTTP Client**: Axios 1.15.0
- **Charts**: Chart.js 4.5.1 + React-ChartJS-2 5.3.1
- **Icons**: Lucide React 1.8.0
- **QR Code Scanner**: HTML5-QRCode 2.3.8
- **Notifications**: React Hot Toast 2.6.0
- **Styling**: CSS Modules + Custom CSS

### **Infrastructure & Deployment**
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx (for frontend serving)
- **Database**: MySQL 8.0 in Docker
- **Reverse Proxy**: Nginx configuration
- **Environment Management**: Environment variables
- **Health Checks**: Spring Boot Actuator

---

## 👥 **User Roles & Permissions**

### **1. Admin**
- **Responsibilities**: System administration, user management
- **Access**: Full system access, user registration approval
- **Interface**: Focused admin dashboard (no menu/reports access)

### **2. Coordinator**
- **Responsibilities**: Department management, voucher creation
- **Access**: Voucher management, department oversight
- **Interface**: Full dashboard with voucher operations

### **3. Manager**
- **Responsibilities**: Menu management, inventory control
- **Access**: Menu item management, pricing control
- **Interface**: Menu dashboard for item management

### **4. Public Users**
- **Responsibilities**: Voucher scanning, bill viewing
- **Access**: QR code scanning, transaction viewing
- **Interface**: Public pages (scan voucher, view bill)

---

## 🗄️ **Database Schema**

### **Core Tables**
- **`departments`**: Department management
- **`users`**: User accounts with role-based access
- **`refresh_tokens`**: Secure refresh token storage with user association and expiry
- **`vouchers`**: Digital vouchers with amounts and validity
- **`transactions`**: Transaction records
- **`transaction_items`**: Individual items in transactions

### **Key Relationships**
- Users belong to departments
- Vouchers are created by users and assigned to departments
- Transactions link vouchers to purchases
- Transaction items detail what was purchased

---

## 🔄 **System Workflow**

### **1. User Registration & Authentication**
```
Admin Registration → OTP Verification → Role Assignment → Login → JWT Cookies Set → Automatic Token Refresh
```

**Authentication Flow:**
1. User submits login credentials
2. Server validates credentials and generates access + refresh tokens
3. Access token stored in HTTP-only cookie (15-minute expiry)
4. Refresh token stored in database (7-day expiry)
5. Frontend automatically refreshes expired access tokens using refresh endpoint
6. Logout revokes refresh token and clears cookies

### **2. Voucher Management**
```
Coordinator Creates Voucher → Assigns to Department → Sets Validity Period → Generates QR Code
```

### **3. Transaction Process**
```
User Scans QR Code → Validates Voucher → Records Transaction → Updates Voucher Status → Generates Receipt
```

### **4. Reporting & Analytics**
```
System Tracks All Transactions → Generates Reports → Exports to PDF/Excel → Dashboard Analytics
```

---

## 🚀 **How It Works**

### **Backend Architecture**
1. **REST API Layer**: Controllers handle HTTP requests with cookie-based authentication
2. **Service Layer**: Business logic implementation including token management
3. **Repository Layer**: Data access with JPA including refresh token persistence
4. **Security Layer**: HTTP-only cookies + JWT authentication & authorization
5. **Configuration Layer**: Environment-based configuration with security settings

### **Frontend Architecture**
1. **Component-Based**: Modular React components
2. **Context API**: Global state management for authentication
3. **Protected Routes**: Role-based route protection
4. **API Integration**: Axios for backend communication
5. **Responsive Design**: Mobile-friendly interface

### **Deployment Architecture**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx (Port   │    │ Spring Boot     │    │   MySQL 8.0     │
│   80) Frontend  │◄──►│ (Port 8080) API │◄──►│   Database      │
│   Static Files  │    │   Business Logic│    │   Persistent    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

---

## 🔐 **Security Features**

- **HTTP-Only Cookies**: Secure JWT storage in HTTP-only cookies (not localStorage)
- **Refresh Token Mechanism**: Dual-token system (15-minute access, 7-day refresh tokens)
- **Database-Backed Tokens**: Refresh tokens stored securely in database with revocation support
- **Multi-Session Support**: Users can maintain multiple concurrent sessions
- **Automatic Token Refresh**: Frontend automatically refreshes expired access tokens
- **Role-Based Access Control**: Different permissions per role
- **Consolidated CORS**: Unified configuration in `SecurityConfig.java` for all environments
- **Hybrid Password Support**: BCrypt hashing with `LenientPasswordEncoder` for legacy/dev support
- **Input Validation**: Spring Validation framework
- **SQL Injection Prevention**: JPA parameterized queries

---

## 📊 **Key Features**

### **Core Functionality**
- ✅ Multi-role user management
- ✅ Digital voucher system with QR codes
- ✅ Real-time transaction processing
- ✅ Department-based organization
- ✅ Automated email notifications
- ✅ Comprehensive reporting (PDF/Excel)
- ✅ File upload management
- ✅ Health monitoring endpoints

### **Advanced Features**
- ✅ QR code generation & scanning
- ✅ Automated database migrations
- ✅ Containerized deployment
- ✅ Environment-based configuration
- ✅ API documentation (Swagger)
- ✅ Responsive web interface
- ✅ Real-time notifications

---

## 🏃‍♂️ **Running the Application**

### **Development Mode**
```bash
# Backend
cd CanteenSystem && ./mvnw spring-boot:run

# Frontend
cd frontend && npm run dev
```

### **Production Deployment**
```bash
# Configure environment
cp .env.example .env

# Deploy with Docker
./deploy.sh prod
```

### **Access Points**
- **Frontend**: http://localhost
- **Backend API**: http://localhost:8080/api
- **API Docs**: http://localhost:8080/swagger-ui.html
- **Health Check**: http://localhost:8080/actuator/health

---

## 📈 **System Benefits**

- **Scalable**: Microservices-ready architecture
- **Secure**: Enterprise-grade security practices
- **Maintainable**: Clean code structure with proper separation
- **Deployable**: Docker containerization for easy deployment
- **User-Friendly**: Intuitive interface for all user types
- **Analytics-Ready**: Comprehensive reporting capabilities

---

## 🏗️ **Project Structure**

```
CanteenSystem/
├── src/main/java/com/example/CanteenSystem/
│   ├── CanteenSystemApplication.java
│   ├── config/           # Configuration classes
│   │   ├── CookieJwtFilter.java    # HTTP-only cookie JWT filter
│   │   ├── JwtUtil.java            # JWT token utilities
│   │   ├── SecurityConfig.java     # Security configuration
│   │   ├── LenientPasswordEncoder.java # Hybrid password encoder
│   │   └── ...
│   ├── controller/       # REST API controllers
│   │   ├── AuthController.java     # Authentication endpoints
│   │   └── ...
│   ├── dto/             # Data Transfer Objects
│   ├── entity/          # JPA entities
│   │   ├── RefreshToken.java       # Refresh token entity
│   │   └── ...
│   ├── exception/       # Custom exceptions
│   ├── model/           # Business models
│   ├── repository/      # Data access layer
│   │   ├── RefreshTokenRepository.java
│   │   └── ...
│   ├── security/        # Security configurations
│   ├── service/         # Business logic services
│   │   ├── RefreshTokenService.java
│   │   └── ...
├── src/main/resources/
│   ├── application.properties
│   ├── application-prod.properties
│   ├── db/migration/    # Flyway migrations
│   │   ├── V5__add_refresh_tokens.sql
│   │   └── ...
│   └── static/          # Static resources
└── src/test/            # Unit tests

frontend/
├── src/
│   ├── components/      # Reusable components
│   ├── pages/          # Page components
│   ├── context/
│   │   └── AuthContext.jsx # Authentication context
│   ├── utils/
│   │   └── api.js      # API client with token refresh
│   └── assets/         # Static assets
├── public/             # Public assets
└── package.json        # Dependencies
```

---

## 🔧 **Configuration Guide**

### **Environment Variables**
```bash
# Database
DB_ROOT_PASSWORD=your_mysql_root_password
DB_NAME=canteen
DB_USERNAME=canteen_user
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your_256_bit_base64_encoded_secret
JWT_EXPIRATION=86400000

# Email
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password

# CORS
CORS_ALLOWED_ORIGINS=http://localhost,https://yourdomain.com

# Frontend
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## 📚 **API Endpoints**

### **Authentication**
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/verify-otp` - OTP verification

### **User Management**
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/{id}` - Update user

### **Voucher Management**
- `GET /api/vouchers` - Get vouchers
- `POST /api/vouchers` - Create voucher
- `PUT /api/vouchers/{id}` - Update voucher

---

## 📋 **Recent Updates**

### **🔐 Project Stabilization & Security Refinement (April 2026)**
- **Consolidated CORS**: Removed redundant `CorsConfig.java` and unified all CORS mapping within `SecurityConfig.java`.
- **Hybrid Password Matching**: Implemented `LenientPasswordEncoder` to support both BCrypt and plain-text passwords (for development/legacy support).
- **Local Development Authentication**: Adjusted cookie `Secure` flag to `false` in `AuthController.java` to enable authentication over `http://localhost`.
- **Extended API Support**: Added `PATCH` method support to the global CORS configuration.
- **System Integrity**: Cleaned up JVM crash logs and verified build stability across the entire project.

### **🏗️ Authentication System Upgrade**
- **HTTP-Only Cookies**: Migrated from localStorage to secure HTTP-only cookies for JWT storage.
- **Refresh Token Mechanism**: Implemented dual-token system with 15-minute access tokens and 7-day refresh tokens.
- **Database Integration**: Added `refresh_tokens` table for secure token storage and management.
- **Multi-Session Support**: Users can maintain multiple concurrent sessions.
- **Automatic Token Refresh**: Frontend automatically refreshes expired tokens using interceptors.

---

*This documentation provides a comprehensive overview of the Canteen Management System. For detailed API documentation, refer to the Swagger UI at `/swagger-ui.html` when the application is running.*
# Canteen Management System

A comprehensive canteen management system built with Spring Boot (backend) and React (frontend).

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### Deployment

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd canteen-system
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Deploy**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh prod
   ```

4. **Access the Application**
   - Frontend: http://localhost
   - Backend API: http://localhost:8080/api

## 🔧 Configuration

### Environment Variables (.env)

```bash
# Database
DB_ROOT_PASSWORD=your_mysql_root_password
DB_NAME=canteen
DB_USERNAME=canteen_user
DB_PASSWORD=your_db_password

# JWT
JWT_ACCESS_TOKEN_EXPIRATION=900000
JWT_REFRESH_TOKEN_EXPIRATION=604800000
JWT_SECRET=your_256_bit_base64_encoded_secret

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

### Production Configuration

1. Copy the production configuration template:
   ```bash
   cp CanteenSystem/config/application-prod.properties CanteenSystem/src/main/resources/application-prod.properties
   ```

2. Update the environment variables in the copied file with your production values.

### Environment Variables (Backend)

The backend application uses the following environment variables (defined in `application-prod.properties`):

- `DB_HOST`: Database host (default: localhost)
- `DB_PORT`: Database port (default: 3306)
- `DB_NAME`: Database name (default: Canteen)
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `JWT_SECRET`: JWT signing secret (must be strong and unique)
- `JWT_ACCESS_TOKEN_EXPIRATION`: Access token expiration in milliseconds (default: 900000 = 15 minutes)
- `JWT_REFRESH_TOKEN_EXPIRATION`: Refresh token expiration in milliseconds (default: 604800000 = 7 days)
- `MAIL_HOST`: SMTP host (default: smtp.gmail.com)
- `MAIL_PORT`: SMTP port (default: 587)
- `MAIL_USERNAME`: Email username
- `MAIL_PASSWORD`: Email password
- `CORS_ALLOWED_ORIGINS`: Comma-separated list of allowed origins
- `UPLOAD_DIR`: File upload directory (default: /app/uploads)
- `SERVER_PORT`: Server port (default: 8080)

### JWT Secret Generation

Generate a secure JWT secret (256 bits):
```bash
openssl rand -base64 32
```

## 🏗️ Architecture

### Backend (Spring Boot)
- **Port**: 8080
- **Database**: MySQL 8.0
- **Security**: HTTP-only cookies + JWT + Spring Security + Refresh Tokens
- **Migrations**: Flyway
- **Email**: SMTP (Gmail)

### Frontend (React + Vite)
- **Port**: 80 (nginx)
- **Build**: Production optimized
- **Routing**: React Router

### Database (MySQL)
- **Port**: 3306
- **Schema**: Auto-migrated via Flyway

## 🔐 Security Features

### Production-Grade Authentication
- **HTTP-Only Cookies**: JWT tokens stored securely in HTTP-only cookies (not localStorage)
- **Refresh Token Mechanism**: Dual-token system with short-lived access tokens (15 minutes) and long-lived refresh tokens (7 days)
- **Database-Backed Tokens**: Refresh tokens stored in database with user association and revocation support
- **Multi-Session Support**: Users can maintain multiple concurrent sessions
- **Automatic Token Refresh**: Frontend automatically refreshes expired access tokens without user intervention
- **Secure Logout**: Proper token revocation and cookie clearing

### Additional Security
- **Role-Based Access Control**: Granular permissions for Admin, Coordinator, Manager, and Public roles
- **CORS with Credentials**: Secure cross-origin requests with credential support
- **BCrypt Password Hashing**: Industry-standard password encryption
- **Input Validation**: Comprehensive server-side validation
- **SQL Injection Prevention**: Parameterized queries via JPA

**Admin User:**
- Username: `admin`
- Password: `admin@123`
- Email: `sai600858@gmail.com`

## 📊 API Endpoints

### Public Endpoints
- `POST /api/auth/login` - User login (sets HTTP-only cookies)
- `POST /api/auth/refresh` - Refresh access token using refresh token
- `POST /api/auth/logout` - Logout and revoke refresh token
- `GET /api/vouchers/scan/{code}` - Scan voucher
- `GET /api/menu/active` - Get active menu items
- `GET /api/reports/export/bill/{id}` - Download bill (PDF)

### Protected Endpoints
- `GET /api/admin/users/pending` - Get pending user approvals
- `PUT /api/admin/users/{id}/approve` - Approve user
- `GET /api/menu` - Get all menu items
- `POST /api/menu` - Create menu item
- `GET /api/reports/transactions` - Get transaction reports

## 🐳 Docker Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up --build -d
```

## 🔍 Health Checks

- **MySQL**: `docker-compose exec mysql mysqladmin ping`
- **Backend**: `curl http://localhost:8080/actuator/health`
- **Frontend**: `curl http://localhost/health`

## 🚨 Security Considerations

1. **Change default admin password** after first login
2. **Use strong JWT secret** (256+ bits)
3. **Configure HTTPS** in production
4. **Restrict CORS origins** to your domain only
5. **Use environment-specific configurations**
6. **Regular security updates** for dependencies

## 📁 Project Structure

```
canteen-system/
├── CanteenSystem/          # Spring Boot backend
│   ├── src/main/
│   │   ├── java/
│   │   ├── resources/
│   │   └── config/         # Production configs
│   ├── Dockerfile
│   └── pom.xml
├── frontend/               # React frontend
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── deploy.sh
├── .env.example
└── README.md
```

## 🐛 Troubleshooting

### Common Issues

1. **Port conflicts**: Change ports in docker-compose.yml
2. **Database connection**: Check MySQL container logs
3. **JWT errors**: Verify JWT_SECRET is set correctly
4. **Email issues**: Check SMTP credentials and Gmail app password
5. **CORS errors**: Update CORS_ALLOWED_ORIGINS in .env

### Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mysql
```

## 📈 Performance Optimization

1. **Enable Gzip compression** (configured in nginx)
2. **Implement caching** for static assets
3. **Use CDN** for static files in production
4. **Database indexing** for frequently queried fields
5. **Connection pooling** (configured via HikariCP)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
# Personal Finance Tracker 💰

A full-stack personal finance management application built with **React.js** (frontend) and **Spring Boot** (backend). Track income, expenses, budgets, and generate financial reports.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Recharts |
| Backend | Spring Boot 3.2 + Spring Security + Spring Data JPA |
| Database | MySQL / H2 (development) |
| Auth | JWT (HS256, 24h access token) |
| Build | Maven (backend) + npm (frontend) |
| Version Control | Git |
| PDF Export | OpenPDF (LGPL — no AGPL licensing issues) |
| CSV Export | OpenCSV |

## Features

- ✅ **Authentication** — Signup, login, JWT token management
- ✅ **Dashboard** — Pie charts, bar charts, line charts (Recharts)
- ✅ **Transaction Management** — Add, edit, delete income/expenses with categories
- ✅ **Budget Analytics** — Monthly limits with color-coded progress bars & over-budget alerts
- ✅ **Data Export** — PDF and CSV reports generated server-side

## Security Decisions

### Password Hashing
All passwords are hashed using **BCryptPasswordEncoder**. Plaintext passwords are **never** stored. You can verify this by checking:
```sql
SELECT email, password FROM users;
-- password column should show $2a$... BCrypt hashes
```

### JWT Secret
- The JWT secret is sourced from the `JWT_SECRET` environment variable
- **Never hardcode secrets in production**
- HS256 requires a minimum **256-bit (32-byte)** base64-encoded key
- A development-only fallback is provided — **change it in production**

### Token Storage Decision
This application stores JWT tokens in **localStorage**.

| Approach | Pros | Cons |
|---|---|---|
| **localStorage** (current) | Simple implementation, works across tabs, no CSRF handling needed | Vulnerable to XSS — any injected script can read the token |
| **httpOnly cookie** (alternative) | Immune to XSS (JavaScript cannot read the cookie) | Requires CSRF protection (SameSite + CSRF tokens), more complex CORS |

**Recommendation for production**: Switch to httpOnly cookies with SameSite=Strict and a CSRF token. This requires backend changes to set the cookie on login and read it from the Cookie header instead of Authorization.

### IDOR Protection
Every service method uses `findByIdAndUserId(id, userId)` — User A **cannot** access User B's data. Attempting to access another user's resource returns 404 (not 403, to avoid leaking existence).

### Refresh Tokens
Refresh token rotation is deferred to **Phase 2**. Currently using a 24-hour access token. Implementing refresh tokens requires token blacklisting, rotation, and secure storage — a separate effort.

## Prerequisites

- **Java 17+** (Spring Boot 3.x requires Java 17)
- **Node.js 18+** and npm
- **Maven 3.8+**
- **MySQL 8.0+** (optional — H2 is used for development)

## Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd Personal-Finance-Tracker
```

### 2. Start the Backend
```bash
cd backend

# Set JWT secret (required for production, optional for dev)
# Linux/Mac:
export JWT_SECRET="your-base64-encoded-256-bit-key"
# Windows PowerShell:
$env:JWT_SECRET="your-base64-encoded-256-bit-key"

# Run with Maven
./mvnw spring-boot:run
# Or on Windows:
mvnw.cmd spring-boot:run
```

The backend starts on **http://localhost:8080**. H2 console available at `/h2-console`.

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173** with auto-proxy to the backend.

### 4. Using MySQL (Production)
Update `backend/src/main/resources/application.properties` — uncomment the MySQL section and set environment variables:
```bash
export DB_USERNAME="your_mysql_user"
export DB_PASSWORD="your_mysql_password"
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login & get JWT |
| GET | `/api/transactions` | ✅ | List transactions (paginated) |
| POST | `/api/transactions` | ✅ | Add transaction |
| PUT | `/api/transactions/{id}` | ✅ | Update transaction |
| DELETE | `/api/transactions/{id}` | ✅ | Delete transaction |
| GET | `/api/transactions/summary` | ✅ | Dashboard summary |
| GET | `/api/budgets` | ✅ | List budgets |
| POST | `/api/budgets` | ✅ | Set budget |
| PUT | `/api/budgets/{id}` | ✅ | Update budget |
| DELETE | `/api/budgets/{id}` | ✅ | Delete budget |
| GET | `/api/budgets/status` | ✅ | Budget vs actual spending |
| GET | `/api/export/csv` | ✅ | Download CSV report |
| GET | `/api/export/pdf` | ✅ | Download PDF report |

## Project Structure

```
Personal-Finance-Tracker/
├── .gitignore
├── README.md
├── backend/                     # Spring Boot backend
│   ├── pom.xml
│   └── src/main/java/com/finance/tracker/
│       ├── config/              # Security, JWT, CORS
│       ├── controller/          # REST controllers
│       ├── dto/                 # Request/Response DTOs
│       ├── exception/           # Global error handling
│       ├── model/               # JPA entities
│       ├── repository/          # Spring Data repositories
│       └── service/             # Business logic
└── frontend/                    # React + Vite frontend
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── components/          # Reusable UI components
        ├── contexts/            # Auth context (JWT management)
        ├── pages/               # Page components
        └── services/            # API client (Axios)
```

## Testing Checklist

- [ ] Register a new user → verify BCrypt hash in DB (`SELECT password FROM users`)
- [ ] Login → verify JWT token returned
- [ ] Add income/expense → verify CRUD operations
- [ ] Set budget → verify unique constraint (same category+month = error)
- [ ] **Cross-user access test**: Login as User A, try to access User B's transaction → expect 404
- [ ] Export CSV/PDF → verify file downloads
- [ ] Mobile responsive → test on different screen sizes

## License

MIT

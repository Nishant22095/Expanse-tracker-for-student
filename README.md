# 💰 SpendSmart — Student Expense Tracker
**Full-Stack: Spring Boot (Java) + HTML/CSS/JS**

---

## 🏗️ Project Structure

```
expense-tracker/
├── backend/                        ← Spring Boot Java Backend
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/spendsmart/
│       │   ├── ExpenseTrackerApplication.java
│       │   ├── config/
│       │   │   ├── SecurityConfig.java   ← JWT + CORS security
│       │   │   └── DataSeeder.java       ← Demo data seeder
│       │   ├── controller/
│       │   │   ├── AuthController.java   ← /api/auth/**
│       │   │   └── TransactionController.java  ← /api/transactions/**
│       │   ├── model/
│       │   │   ├── User.java
│       │   │   ├── Transaction.java
│       │   │   └── BudgetGoal.java
│       │   ├── repository/             ← JPA Repositories
│       │   ├── service/
│       │   │   ├── AuthService.java
│       │   │   └── TransactionService.java
│       │   ├── security/
│       │   │   ├── JwtUtils.java
│       │   │   ├── JwtAuthFilter.java
│       │   │   └── UserDetailsServiceImpl.java
│       │   └── dto/                    ← Request/Response DTOs
│       └── resources/
│           └── application.properties  ← H2 DB + JWT config
│
└── frontend/                       ← HTML/CSS/JS Frontend
    ├── index.html                  ← Login / Register
    ├── dashboard.html              ← Main App
    ├── css/
    │   ├── style.css
    │   ├── auth.css
    │   └── dashboard.css
    └── js/
        ├── api.js                  ← HTTP layer (fetch to Spring Boot)
        ├── auth.js                 ← Auth page logic
        └── dashboard.js            ← Dashboard logic
```

---

## 🚀 Running the App

### Step 1 — Start the Backend

**Prerequisites:** Java 17+, Maven 3.6+

```bash
cd expense-tracker/backend
mvn spring-boot:run
```

The backend starts at **http://localhost:8080**

> H2 Console: http://localhost:8080/h2-console  
> (JDBC URL: `jdbc:h2:mem:spendsmartdb`, User: `sa`, Password: empty)

---

### Step 2 — Serve the Frontend

**Option A — Python (easiest):**
```bash
cd expense-tracker/frontend
python3 -m http.server 5500
```
Open **http://localhost:5500**

**Option B — VS Code Live Server:**  
Right-click `index.html` → "Open with Live Server"

**Option C — Node http-server:**
```bash
npm install -g http-server
cd expense-tracker/frontend
http-server -p 5500 --cors
```

---

### Step 3 — Login

| Field    | Value          |
|----------|----------------|
| Email    | demo@uni.edu   |
| Password | demo123        |

---

## 🗺️ API Endpoints

| Method | Endpoint                        | Auth | Description              |
|--------|---------------------------------|------|--------------------------|
| POST   | /api/auth/register              | No   | Register new user        |
| POST   | /api/auth/login                 | No   | Login & get JWT token    |
| GET    | /api/auth/me                    | Yes  | Get current user profile |
| GET    | /api/transactions?period=all    | Yes  | Get all transactions     |
| POST   | /api/transactions               | Yes  | Add transaction          |
| DELETE | /api/transactions/{id}          | Yes  | Delete transaction       |
| GET    | /api/transactions/summary       | Yes  | Get balance & summary    |
| GET    | /api/transactions/budgets       | Yes  | Get budget goals         |
| POST   | /api/transactions/budgets       | Yes  | Create/update budget     |
| DELETE | /api/transactions/budgets/{id}  | Yes  | Delete budget goal       |

---

## 🔄 Methodology Flow

```
1. User Registration/Login
   POST /api/auth/register  → Creates User in DB, returns JWT
   POST /api/auth/login     → Validates credentials, returns JWT

2. Add Income & Expenses
   POST /api/transactions   → Saves Transaction to DB (type: INCOME|EXPENSE)

3. Store Data in Database
   H2 (dev) / MySQL (prod) → Users, Transactions, BudgetGoals tables

4. Calculate Balance
   GET /api/transactions/summary → Server computes SUM(INCOME) - SUM(EXPENSE)

5. Display Expense Summary
   Frontend renders: Balance hero, donut chart, bar chart,
   category breakdown, monthly trend, budget goals
```

---

## 🗄️ Switching to MySQL (Production)

In `application.properties`, comment out H2 and uncomment:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/spendsmartdb
spring.datasource.username=root
spring.datasource.password=yourpassword
spring.jpa.database-platform=org.hibernate.dialect.MySQL8Dialect
spring.jpa.hibernate.ddl-auto=update
```

Create the database first:
```sql
CREATE DATABASE spendsmartdb;
```

---

## ✨ Features

- JWT-based authentication (stateless, secure)
- Full CRUD for transactions
- Real-time balance calculation on server
- Expense by category breakdown
- Monthly income vs expense trend (6 months)
- 7-day spending bar chart
- Budget goal tracking with progress bars
- Period filters: All / Month / Week
- Transaction search, filter, sort & pagination
- Fully responsive (mobile → desktop)
- Demo data auto-seeded on startup

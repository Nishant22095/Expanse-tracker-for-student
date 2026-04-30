# 💰 Expense Tracker for students
**Full-Stack: Spring Boot (Java) + HTML/CSS/JS**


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

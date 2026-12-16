Names: GISA Miguel   ID:27332

# Loan Management System (LMS)

A full-stack web application that lets a lending business take loan applications, approve or reject them,
and track repayments. Built as an individual full-stack project.

| Layer | Technology |
|---|---|
| Front end | React 18 (functional components, hooks, JSX), React Router, Vite, plain CSS (responsive, dark-mode aware) |
| Back end | Java 17, Spring Boot 3.3 (REST controllers, JSON, Bean Validation) |
| Persistence | Spring Data JPA / Hibernate, JPA entities + repository interfaces |
| Database | PostgreSQL |
| Communication | `fetch` + JSON over REST, bearer-token authentication |

## 1. Purpose and users

**Problem:** small lenders track applications and repayments on paper or spreadsheets, which causes errors in
interest calculation, lost records and no clear view of who still owes what.

**Users and what they can do**

| Role | Capabilities |
|---|---|
| Visitor | Submit a loan application from the homepage |
| Client | Log in, see own loans, balance and repayment history, make payments, apply for a new loan |
| Loan officer | Register loans, edit pending loans, edit client details, record payments, view everything |
| Managing director | Approve or reject pending loans, view everything |
| Admin | Everything above, plus deleting loans (only if they have no payments) |

**Business rules** (enforced on the server, not just in the UI)
- Default interest rate is 10% per year (configurable per loan by staff). Interest can be **Flat** or **Reducing balance**.
- A client can have only one open (Pending or Active) loan at a time.
- A client's login account is created **only when a loan is approved**; the one-time temporary password is shown to staff.
- Rejected loans never get an account.
- Payments cannot exceed the remaining balance; when the balance reaches 0 the loan becomes **Completed**.
- Only pending loans can be edited. Loans with payments cannot be deleted.

## 2. Project structure

```
lms/
├── backend/    Spring Boot API (Maven)
│   └── src/main/java/com/lms/
│       ├── entity/       JPA entities: AppUser, Client, Loan, Payment (+ enums)
│       ├── repository/   Spring Data JPA repositories
│       ├── service/      business rules (LoanService, ClientService)
│       ├── controller/   REST controllers
│       ├── dto/          request/response objects with validation annotations
│       ├── security/     token store, auth interceptor, role checks
│       ├── exception/    global JSON error handling
│       └── util/         LoanCalculator (interest maths)
├── frontend/   React app (Vite)
├── database/   schema.sql
└── README.md
```

## 3. Running the project

**Prerequisites:** JDK 17+, Maven 3.9+, Node.js 18+, PostgreSQL 14+.

### 3.1 Database
```bash
psql -U postgres -c "CREATE DATABASE lms_db;"
```
Tables are created automatically on first start. To create them yourself instead, run
`psql -U postgres -d lms_db -f database/schema.sql` and start the back end with `DDL_AUTO=validate`.

### 3.2 Back end
Defaults are in `backend/src/main/resources/application.properties`
(`localhost:5432/lms_db`, user `postgres`, password `postgres`). Override with environment variables:

```bash
export DB_URL=jdbc:postgresql://localhost:5432/lms_db
export DB_USERNAME=postgres
export DB_PASSWORD=your_password
cd backend
mvn spring-boot:run          # API on http://localhost:8080
```

### 3.3 Front end
```bash
cd frontend
npm install
npm run dev                  # app on http://localhost:5173
```
If the API runs elsewhere, copy `.env.example` to `.env` and set `VITE_API_URL`
(and set `CORS_ORIGINS` on the back end to the front end's URL).

### 3.4 Demo accounts (created on first start)

| Username | Password | Role |
|---|---|---|
| admin | admin123 | Admin |
| officer | officer123 | Loan officer |
| md | md123456 | Managing director |
| miguel | miguel123 | Client |

Set `SEED_DEMO_DATA=false` to disable them, and **never keep these passwords in a real deployment**.

## 4. REST API

All endpoints except the first two require `Authorization: Bearer <token>` (from `/api/auth/login`).

| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | public | Log in, returns token |
| POST | `/api/loans/apply` | public | Homepage application (creates a PENDING loan) |
| POST | `/api/auth/logout`, `/api/auth/change-password` | any user | Session / password |
| GET | `/api/auth/me` | any user | Current user |
| POST | `/api/loans` | admin, officer | **Create** a loan for a client |
| GET | `/api/loans` | staff | **Read** all loans |
| GET | `/api/loans/{id}` | staff, owner | **Read** one loan |
| GET | `/api/loans/mine` | client | Read own loans |
| POST | `/api/loans/mine` | client | Apply for a new loan |
| PUT | `/api/loans/{id}` | admin, officer | **Update** a pending loan |
| PUT | `/api/loans/{id}/approve` | MD, admin | Approve (creates client login if needed) |
| PUT | `/api/loans/{id}/reject` | MD, admin | Reject |
| DELETE | `/api/loans/{id}` | admin | **Delete** (only when no payments) |
| GET | `/api/loans/{id}/payments` | staff, owner | Repayment history |
| POST | `/api/payments` | client (own), staff | Record a payment |
| GET / PUT | `/api/clients`, `/api/clients/{id}` | staff / admin, officer | List and update clients |
| GET | `/api/dashboard` | staff | Totals |

Errors are returned as JSON: `{ "status": 400, "message": "Validation failed", "fieldErrors": { "phone": "..." } }`.

## 5. Interest calculation

- **Flat:** `interest = principal × rate × months / 12`; equal installments of `(principal + interest) / months`.
- **Reducing balance:** standard amortisation `M = P·r·(1+r)^n / ((1+r)^n − 1)` with `r = rate / 12`.
- Example: 1,000,000 at 10% for 12 months, flat → total 1,100,000, installment 91,666.67.

## 6. Testing

```bash
cd backend
mvn test
```
- `LoanCalculatorTest` – interest maths, including invalid input.
- `LmsApplicationTests` – the application context starts (uses in-memory H2, no PostgreSQL needed).

**Manual test checklist (use for the demo and screenshots)**
1. Homepage: submit the form empty → validation messages appear. Submit valid data → success message, row appears in the database.
2. Submit a second application with the same National ID → rejected (one open loan rule).
3. Log in as `md` → Approve the loan → a one-time username/password is shown.
4. Log in as that client → see the loan, make a partial payment, then a payment larger than the balance (error).
5. Log in as `officer` → register a loan, edit a pending loan; confirm the Approve button is not available.
6. Log in as `admin` → delete a loan without payments; try deleting one with payments (blocked).
7. Try opening `/staff` as a client (redirected) and call an admin endpoint with a client token (HTTP 403).
8. Stop the back end and submit a form → "Cannot reach the server" message.

## 7. Documentation: screenshots

See docs/SCREENSHOTS.md for the full walkthrough.

## 8. Known limitations / next steps

- Sessions are kept in server memory (lost on restart; single instance only). For production use JWT or Spring Security with a shared store, HTTPS, and login rate limiting.
- No SMS/email notifications yet; the temporary password is shown to staff on approval.
- Currency label is set in `frontend/src/format.js`.

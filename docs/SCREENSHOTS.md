# Loan Management System – Screenshots

This document walks through the working application. Each screenshot shows a requirement from the project guide in action: React front end, Spring Boot REST API, Spring Data JPA persistence in PostgreSQL, validation, error handling and role-based access.

All images are in the `screenshots/` folder next to this file.

---

## 1. Public homepage and loan application

### 1.1 Homepage
![Homepage](screenshots/01-homepage.png)

The public landing page built with React. It explains the service, shows a repayment estimate calculator and links to the application form and client login.

### 1.2 Application form
![Application form](screenshots/02-application-form.png)

The loan application form (client details, amount, term, interest type). Visitors can apply without an account.

### 1.3 Input validation
![Validation errors](screenshots/03-validation-errors.png)

Submitting an empty form shows a message under each invalid field. The same rules are enforced again on the server with Bean Validation.

### 1.4 Successful application
![Application success](screenshots/04-application-success.png)

A valid application is sent to the REST API (`POST /api/loans/apply`). The confirmation shows the loan number, total repayable and monthly installment calculated by the back end.

---

## 2. Database persistence (PostgreSQL)

### 2.1 Stored loan
![Loan stored in database](screenshots/05-db-loan-pending.png)

The `loans` table joined with `clients`, showing the new application saved with status `PENDING`. This proves the data is genuinely stored, not just displayed.

### 2.2 Stored client
![Client stored in database](screenshots/05b-db-clients.png)

The `clients` table containing the applicant's details created by the same request.

---

## 3. Business rules enforced by the server

### 3.1 One open loan per client
![One open loan rule](screenshots/06-one-open-loan-rule.png)

Applying again with the same National ID is rejected because the client already has a pending or active loan (HTTP 409 returned by the API and shown in the interface).

---

## 4. Loan officer

### 4.1 Staff overview
![Staff overview](screenshots/07-staff-overview.png)

Dashboard totals for the logged-in loan officer: pending, active, completed and rejected loans, clients, total disbursed and outstanding balance (`GET /api/dashboard`).

### 4.2 Role-based actions
![Officer loan list](screenshots/08-officer-loans.png)

The loans table for the officer. Edit is available for pending loans, but Approve and Reject are hidden because only the managing director and admin can decide loans.

### 4.3 Update a loan
![Edit loan](screenshots/09-edit-loan.png)

Editing a pending loan (amount, term, interest type and rate). The server recalculates the total and installment (`PUT /api/loans/{id}`).

---

## 5. Managing director approval

### 5.1 Approve and create the client login
![Approval credentials](screenshots/10-approval-credentials.png)

When the managing director approves a loan, the status becomes `ACTIVE` and a login account is created for the client. The one-time username and temporary password are shown to staff.

### 5.2 Database after approval
![Database after approval](screenshots/11-db-after-approval.png)

The new client account in `app_users` (password stored as a BCrypt hash) and the loan now marked `ACTIVE`.

---

## 6. Client dashboard and repayments

### 6.1 Client dashboard
![Client dashboard](screenshots/12-client-dashboard.png)

The approved client logs in and sees only their own loans, the amount left to pay and the monthly installment.

### 6.2 Payment validation
![Payment too large](screenshots/13-payment-too-large.png)

A payment larger than the remaining balance is rejected with a clear message.

### 6.3 Successful payment
![Payment success](screenshots/14-payment-success.png)

A valid payment is recorded (`POST /api/payments`), the balance falls and the payment appears in the history.

### 6.4 Payment stored in the database
![Payments in database](screenshots/15-db-payments.png)

The `payments` table contains the new row and the loan's `balance` is reduced accordingly.

---

## Summary of requirements demonstrated

| Requirement from the guide | Shown in |
|---|---|
| React interface with navigation | 1.1, 4.1, 6.1 |
| React form with validation | 1.2, 1.3, 4.3 |
| REST API communication | 1.4, 4.3, 6.3 |
| JPA entities and repository (data stored) | 2.1, 2.2, 5.2, 6.4 |
| Create, Read, Update | 1.4 (create), 4.1 (read), 4.3 (update) |
| Success, validation and error feedback | 1.3, 1.4, 3.1, 6.2, 6.3 |
| Role-based access | 4.2, 5.1 |

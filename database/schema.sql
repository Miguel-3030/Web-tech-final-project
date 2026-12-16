-- Loan Management System - PostgreSQL schema
-- Optional: the app creates these tables automatically (spring.jpa.hibernate.ddl-auto=update).
-- Run this script instead if you prefer to create the schema yourself (then set DDL_AUTO=validate).
--
--   createdb -U postgres lms_db
--   psql -U postgres -d lms_db -f database/schema.sql

CREATE TABLE IF NOT EXISTS app_users (
    id            BIGSERIAL PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    role          VARCHAR(30)  NOT NULL CHECK (role IN ('ADMIN','LOAN_OFFICER','MANAGING_DIRECTOR','CLIENT')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS clients (
    id          BIGSERIAL PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    national_id VARCHAR(30)  NOT NULL UNIQUE,
    phone       VARCHAR(20)  NOT NULL,
    email       VARCHAR(100),
    address     VARCHAR(200),
    user_id     BIGINT UNIQUE REFERENCES app_users(id),
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loans (
    id                  BIGSERIAL PRIMARY KEY,
    client_id           BIGINT        NOT NULL REFERENCES clients(id),
    principal           NUMERIC(15,2) NOT NULL CHECK (principal > 0),
    interest_rate       NUMERIC(5,2)  NOT NULL CHECK (interest_rate >= 0),
    interest_type       VARCHAR(20)   NOT NULL CHECK (interest_type IN ('FLAT','REDUCING_BALANCE')),
    term_months         INTEGER       NOT NULL CHECK (term_months > 0),
    total_payable       NUMERIC(15,2) NOT NULL,
    monthly_installment NUMERIC(15,2) NOT NULL,
    balance             NUMERIC(15,2) NOT NULL CHECK (balance >= 0),
    status              VARCHAR(20)   NOT NULL CHECK (status IN ('PENDING','ACTIVE','REJECTED','COMPLETED')),
    applied_at          TIMESTAMP     NOT NULL DEFAULT NOW(),
    decided_at          TIMESTAMP,
    decided_by          VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_loans_client ON loans(client_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);

CREATE TABLE IF NOT EXISTS payments (
    id          BIGSERIAL PRIMARY KEY,
    loan_id     BIGINT        NOT NULL REFERENCES loans(id),
    amount      NUMERIC(15,2) NOT NULL CHECK (amount > 0),
    paid_at     TIMESTAMP     NOT NULL DEFAULT NOW(),
    recorded_by VARCHAR(100)
);
CREATE INDEX IF NOT EXISTS idx_payments_loan ON payments(loan_id);

-- Demo accounts (admin, officer, md, miguel) are created automatically by the application
-- on first start, with BCrypt-hashed passwords (see README for the credentials).

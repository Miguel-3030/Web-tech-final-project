package com.lms.entity;

/** PENDING -> ACTIVE (approved) or REJECTED; ACTIVE -> COMPLETED once balance reaches 0. */
public enum LoanStatus { PENDING, ACTIVE, REJECTED, COMPLETED }

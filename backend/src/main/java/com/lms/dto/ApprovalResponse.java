package com.lms.dto;

/**
 * Result of approving a loan. If a login account was created for the client, its username and one-time
 * temporary password are returned so staff can hand them over (SMS delivery can be plugged in later).
 */
public record ApprovalResponse(LoanResponse loan, String newAccountUsername, String temporaryPassword) {}

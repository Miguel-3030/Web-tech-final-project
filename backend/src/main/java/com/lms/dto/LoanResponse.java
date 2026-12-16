package com.lms.dto;

import com.lms.entity.InterestType;
import com.lms.entity.Loan;
import com.lms.entity.LoanStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record LoanResponse(
        Long id, Long clientId, String clientName, String nationalId, String phone,
        BigDecimal principal, BigDecimal interestRate, InterestType interestType, Integer termMonths,
        BigDecimal interestAmount, BigDecimal totalPayable, BigDecimal monthlyInstallment,
        BigDecimal amountPaid, BigDecimal balance, LoanStatus status,
        LocalDateTime appliedAt, LocalDateTime decidedAt, String decidedBy) {

    public static LoanResponse from(Loan l) {
        BigDecimal interest = l.getTotalPayable().subtract(l.getPrincipal());
        BigDecimal paid = l.getTotalPayable().subtract(l.getBalance());
        return new LoanResponse(l.getId(), l.getClient().getId(), l.getClient().getFullName(),
                l.getClient().getNationalId(), l.getClient().getPhone(),
                l.getPrincipal(), l.getInterestRate(), l.getInterestType(), l.getTermMonths(),
                interest, l.getTotalPayable(), l.getMonthlyInstallment(), paid, l.getBalance(),
                l.getStatus(), l.getAppliedAt(), l.getDecidedAt(), l.getDecidedBy());
    }
}

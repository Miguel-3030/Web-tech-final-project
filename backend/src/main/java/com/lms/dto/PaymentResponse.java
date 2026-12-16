package com.lms.dto;

import com.lms.entity.Payment;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(Long id, Long loanId, BigDecimal amount, LocalDateTime paidAt, String recordedBy) {
    public static PaymentResponse from(Payment p) {
        return new PaymentResponse(p.getId(), p.getLoan().getId(), p.getAmount(), p.getPaidAt(), p.getRecordedBy());
    }
}

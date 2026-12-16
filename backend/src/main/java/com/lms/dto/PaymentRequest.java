package com.lms.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record PaymentRequest(
        @NotNull(message = "Loan is required") Long loanId,
        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Payment must be greater than 0") BigDecimal amount) {}

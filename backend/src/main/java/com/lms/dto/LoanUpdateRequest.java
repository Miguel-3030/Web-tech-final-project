package com.lms.dto;

import com.lms.entity.InterestType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record LoanUpdateRequest(
        @NotNull(message = "Loan amount is required")
        @DecimalMin(value = "1000", message = "Minimum loan amount is 1,000")
        @DecimalMax(value = "100000000", message = "Maximum loan amount is 100,000,000") BigDecimal principal,

        @NotNull(message = "Term is required")
        @Min(value = 1, message = "Term must be at least 1 month")
        @Max(value = 60, message = "Term cannot exceed 60 months") Integer termMonths,

        @NotNull(message = "Interest type is required") InterestType interestType,

        @NotNull(message = "Interest rate is required")
        @DecimalMin(value = "0", message = "Rate cannot be negative")
        @DecimalMax(value = "100", message = "Rate cannot exceed 100%") BigDecimal interestRate) {}

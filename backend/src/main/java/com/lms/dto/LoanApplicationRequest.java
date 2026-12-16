package com.lms.dto;

import com.lms.entity.InterestType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

/** Used by the public application form and by staff registering a loan for a client. */
public record LoanApplicationRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 3, max = 100, message = "Full name must be 3-100 characters") String fullName,

        @NotBlank(message = "National ID is required")
        @Pattern(regexp = "^[A-Za-z0-9]{6,20}$", message = "National ID must be 6-20 letters/digits") String nationalId,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^\\+?[0-9]{9,15}$", message = "Phone must be 9-15 digits (optional leading +)") String phone,

        @Email(message = "Email format is invalid") String email,

        @Size(max = 200, message = "Address is too long") String address,

        @NotNull(message = "Loan amount is required")
        @DecimalMin(value = "1000", message = "Minimum loan amount is 1,000")
        @DecimalMax(value = "100000000", message = "Maximum loan amount is 100,000,000") BigDecimal principal,

        @NotNull(message = "Term is required")
        @Min(value = 1, message = "Term must be at least 1 month")
        @Max(value = 60, message = "Term cannot exceed 60 months") Integer termMonths,

        @NotNull(message = "Interest type is required") InterestType interestType,

        /** Optional. Only honoured when staff register the loan; the public form always gets the default. */
        @DecimalMin(value = "0", message = "Rate cannot be negative")
        @DecimalMax(value = "100", message = "Rate cannot exceed 100%") BigDecimal interestRate) {}

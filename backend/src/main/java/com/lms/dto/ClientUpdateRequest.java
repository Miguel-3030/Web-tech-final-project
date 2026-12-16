package com.lms.dto;

import jakarta.validation.constraints.*;

public record ClientUpdateRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 3, max = 100, message = "Full name must be 3-100 characters") String fullName,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^\\+?[0-9]{9,15}$", message = "Phone must be 9-15 digits (optional leading +)") String phone,

        @Email(message = "Email format is invalid") String email,

        @Size(max = 200, message = "Address is too long") String address) {}

package com.lms.dto;

import com.lms.entity.Client;
import java.time.LocalDateTime;

public record ClientResponse(Long id, String fullName, String nationalId, String phone, String email,
                             String address, boolean hasAccount, LocalDateTime createdAt) {
    public static ClientResponse from(Client c) {
        return new ClientResponse(c.getId(), c.getFullName(), c.getNationalId(), c.getPhone(), c.getEmail(),
                c.getAddress(), c.getUser() != null, c.getCreatedAt());
    }
}

package com.lms.security;

import com.lms.entity.Role;
import java.time.Instant;

public record Session(Long userId, String username, String fullName, Role role, Instant expiresAt) {
    public boolean isStaff() { return role != Role.CLIENT; }
}

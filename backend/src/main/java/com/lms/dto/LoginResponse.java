package com.lms.dto;

import com.lms.entity.Role;

public record LoginResponse(String token, String username, String fullName, Role role) {}

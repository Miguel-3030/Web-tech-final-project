package com.lms.controller;

import com.lms.dto.ChangePasswordRequest;
import com.lms.dto.LoginRequest;
import com.lms.dto.LoginResponse;
import com.lms.entity.AppUser;
import com.lms.exception.ApiException;
import com.lms.repository.AppUserRepository;
import com.lms.security.AuthInterceptor;
import com.lms.security.Authz;
import com.lms.security.Session;
import com.lms.security.TokenStore;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final TokenStore tokens;

    public AuthController(AppUserRepository users, PasswordEncoder encoder, TokenStore tokens) {
        this.users = users;
        this.encoder = encoder;
        this.tokens = tokens;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest req) {
        AppUser user = users.findByUsername(req.username().trim()).orElse(null);
        // Same message for unknown user and wrong password, so usernames cannot be guessed.
        if (user == null || !user.isActive() || !encoder.matches(req.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Invalid username or password");
        }
        return new LoginResponse(tokens.create(user), user.getUsername(), user.getFullName(), user.getRole());
    }

    @GetMapping("/me")
    public LoginResponse me(HttpServletRequest request) {
        Session s = Authz.session(request);
        return new LoginResponse(null, s.username(), s.fullName(), s.role());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        Authz.session(request);
        tokens.remove((String) request.getAttribute(AuthInterceptor.TOKEN_ATTR));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/change-password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest req,
                                              HttpServletRequest request) {
        Session s = Authz.session(request);
        AppUser user = users.findById(s.userId()).orElseThrow(() -> ApiException.unauthorized("Account not found"));
        if (!encoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        user.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(user);
        tokens.removeAllForUser(user.getId()); // force re-login everywhere
        return Map.of("message", "Password changed. Please log in again.");
    }
}

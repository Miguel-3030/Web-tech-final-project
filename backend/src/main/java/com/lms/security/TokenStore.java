package com.lms.security;

import com.lms.entity.AppUser;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple in-memory bearer-token store. Tokens are random 256-bit values and expire after 8 hours.
 * Note: sessions are lost on restart and are not shared across multiple server instances;
 * for a multi-server deployment replace this with JWT or Spring Security + a shared store.
 */
@Component
public class TokenStore {

    private static final Duration TTL = Duration.ofHours(8);
    private final SecureRandom random = new SecureRandom();
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    public String create(AppUser user) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        sessions.put(token, new Session(user.getId(), user.getUsername(), user.getFullName(),
                user.getRole(), Instant.now().plus(TTL)));
        return token;
    }

    public Optional<Session> find(String token) {
        Session s = sessions.get(token);
        if (s == null) return Optional.empty();
        if (s.expiresAt().isBefore(Instant.now())) {
            sessions.remove(token);
            return Optional.empty();
        }
        return Optional.of(s);
    }

    public void remove(String token) { sessions.remove(token); }

    /** Drops every session of a user (used after a password change). */
    public void removeAllForUser(Long userId) {
        sessions.entrySet().removeIf(e -> e.getValue().userId().equals(userId));
    }
}

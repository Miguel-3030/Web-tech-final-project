package com.lms.security;

import com.lms.exception.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/** Requires a valid "Authorization: Bearer <token>" header on every /api request except the public ones. */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    public static final String SESSION_ATTR = "lms.session";
    public static final String TOKEN_ATTR = "lms.token";

    private final TokenStore tokenStore;

    public AuthInterceptor(TokenStore tokenStore) {
        this.tokenStore = tokenStore;
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true; // CORS pre-flight

        String path = req.getRequestURI();
        String method = req.getMethod();
        boolean isPublic = ("POST".equals(method) && path.equals("/api/auth/login"))
                || ("POST".equals(method) && path.equals("/api/loans/apply"));
        if (isPublic) return true;

        String header = req.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            throw ApiException.unauthorized("Please log in first");
        }
        String token = header.substring(7).trim();
        Session session = tokenStore.find(token)
                .orElseThrow(() -> ApiException.unauthorized("Session expired, please log in again"));
        req.setAttribute(SESSION_ATTR, session);
        req.setAttribute(TOKEN_ATTR, token);
        return true;
    }
}

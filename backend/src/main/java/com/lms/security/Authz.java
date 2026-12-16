package com.lms.security;

import com.lms.entity.Role;
import com.lms.exception.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Arrays;

/** Small helper that controllers use to read the session and enforce roles. */
public final class Authz {
    private Authz() {}

    public static Session session(HttpServletRequest req) {
        Object s = req.getAttribute(AuthInterceptor.SESSION_ATTR);
        if (s == null) throw ApiException.unauthorized("Please log in first");
        return (Session) s;
    }

    public static Session require(HttpServletRequest req, Role... allowed) {
        Session s = session(req);
        if (Arrays.stream(allowed).noneMatch(r -> r == s.role())) {
            throw ApiException.forbidden("You are not allowed to do this");
        }
        return s;
    }

    public static Session requireStaff(HttpServletRequest req) {
        Session s = session(req);
        if (!s.isStaff()) throw ApiException.forbidden("Staff only");
        return s;
    }
}

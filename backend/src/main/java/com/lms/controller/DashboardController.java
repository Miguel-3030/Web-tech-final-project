package com.lms.controller;

import com.lms.dto.DashboardResponse;
import com.lms.security.Authz;
import com.lms.service.LoanService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final LoanService service;

    public DashboardController(LoanService service) {
        this.service = service;
    }

    @GetMapping
    public DashboardResponse stats(HttpServletRequest request) {
        Authz.requireStaff(request);
        return service.dashboard();
    }
}

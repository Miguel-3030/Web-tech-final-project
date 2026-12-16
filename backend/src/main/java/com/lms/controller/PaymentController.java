package com.lms.controller;

import com.lms.dto.PaymentRequest;
import com.lms.dto.PaymentResponse;
import com.lms.security.Authz;
import com.lms.service.LoanService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final LoanService service;

    public PaymentController(LoanService service) {
        this.service = service;
    }

    /** Clients pay on their own loan; staff can record a payment on any active loan. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentResponse pay(@Valid @RequestBody PaymentRequest req, HttpServletRequest request) {
        return service.pay(req, Authz.session(request));
    }
}

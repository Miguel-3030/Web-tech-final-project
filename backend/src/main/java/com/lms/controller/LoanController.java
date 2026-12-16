package com.lms.controller;

import com.lms.dto.*;
import com.lms.entity.Role;
import com.lms.security.Authz;
import com.lms.security.Session;
import com.lms.service.LoanService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/loans")
public class LoanController {

    private final LoanService service;

    public LoanController(LoanService service) {
        this.service = service;
    }

    /** PUBLIC: loan application from the homepage. Creates a PENDING loan. */
    @PostMapping("/apply")
    @ResponseStatus(HttpStatus.CREATED)
    public LoanResponse apply(@Valid @RequestBody LoanApplicationRequest req) {
        return service.apply(req, false);
    }

    /** CREATE (staff): loan officer / admin registers a loan. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LoanResponse register(@Valid @RequestBody LoanApplicationRequest req, HttpServletRequest request) {
        Authz.require(request, Role.ADMIN, Role.LOAN_OFFICER);
        return service.apply(req, true);
    }

    /** READ (staff): all loans. */
    @GetMapping
    public List<LoanResponse> all(HttpServletRequest request) {
        Authz.requireStaff(request);
        return service.listAll();
    }

    /** READ (client): own loans. */
    @GetMapping("/mine")
    public List<LoanResponse> mine(HttpServletRequest request) {
        Session s = Authz.require(request, Role.CLIENT);
        return service.listMine(s);
    }

    /** CREATE (client): apply for a new loan from the dashboard. */
    @PostMapping("/mine")
    @ResponseStatus(HttpStatus.CREATED)
    public LoanResponse applyMine(@Valid @RequestBody ClientLoanRequest req, HttpServletRequest request) {
        Session s = Authz.require(request, Role.CLIENT);
        return service.applyAsClient(s, req);
    }

    @GetMapping("/{id}")
    public LoanResponse one(@PathVariable Long id, HttpServletRequest request) {
        return service.get(id, Authz.session(request));
    }

    @GetMapping("/{id}/payments")
    public List<PaymentResponse> payments(@PathVariable Long id, HttpServletRequest request) {
        return service.paymentsOf(id, Authz.session(request));
    }

    /** UPDATE: edit a pending loan. */
    @PutMapping("/{id}")
    public LoanResponse update(@PathVariable Long id, @Valid @RequestBody LoanUpdateRequest req,
                               HttpServletRequest request) {
        Authz.require(request, Role.ADMIN, Role.LOAN_OFFICER);
        return service.update(id, req);
    }

    @PutMapping("/{id}/approve")
    public ApprovalResponse approve(@PathVariable Long id, HttpServletRequest request) {
        Session s = Authz.require(request, Role.MANAGING_DIRECTOR, Role.ADMIN);
        return service.approve(id, s);
    }

    @PutMapping("/{id}/reject")
    public LoanResponse reject(@PathVariable Long id, HttpServletRequest request) {
        Session s = Authz.require(request, Role.MANAGING_DIRECTOR, Role.ADMIN);
        return service.reject(id, s);
    }

    /** DELETE: admin only, and only when no payments exist. */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, HttpServletRequest request) {
        Authz.require(request, Role.ADMIN);
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

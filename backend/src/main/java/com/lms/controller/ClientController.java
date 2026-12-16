package com.lms.controller;

import com.lms.dto.ClientResponse;
import com.lms.dto.ClientUpdateRequest;
import com.lms.entity.Role;
import com.lms.security.Authz;
import com.lms.service.ClientService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientService service;

    public ClientController(ClientService service) {
        this.service = service;
    }

    @GetMapping
    public List<ClientResponse> all(HttpServletRequest request) {
        Authz.requireStaff(request);
        return service.listAll();
    }

    @PutMapping("/{id}")
    public ClientResponse update(@PathVariable Long id, @Valid @RequestBody ClientUpdateRequest req,
                                 HttpServletRequest request) {
        Authz.require(request, Role.ADMIN, Role.LOAN_OFFICER);
        return service.update(id, req);
    }
}

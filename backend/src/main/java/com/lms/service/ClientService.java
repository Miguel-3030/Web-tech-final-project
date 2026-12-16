package com.lms.service;

import com.lms.dto.ClientResponse;
import com.lms.dto.ClientUpdateRequest;
import com.lms.entity.Client;
import com.lms.exception.ApiException;
import com.lms.repository.ClientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ClientService {

    private final ClientRepository clients;

    public ClientService(ClientRepository clients) {
        this.clients = clients;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> listAll() {
        return clients.findAll().stream().map(ClientResponse::from).toList();
    }

    public ClientResponse update(Long id, ClientUpdateRequest req) {
        Client c = clients.findById(id).orElseThrow(() -> ApiException.notFound("Client not found"));
        c.setFullName(req.fullName().trim());
        c.setPhone(req.phone().trim());
        c.setEmail(req.email() == null || req.email().isBlank() ? null : req.email().trim());
        c.setAddress(req.address() == null || req.address().isBlank() ? null : req.address().trim());
        return ClientResponse.from(clients.save(c));
    }
}

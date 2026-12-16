package com.lms.repository;

import com.lms.entity.AppUser;
import com.lms.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ClientRepository extends JpaRepository<Client, Long> {
    Optional<Client> findByNationalId(String nationalId);
    Optional<Client> findByUser(AppUser user);
}

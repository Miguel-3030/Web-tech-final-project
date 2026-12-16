package com.lms.repository;

import com.lms.entity.Client;
import com.lms.entity.Loan;
import com.lms.entity.LoanStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    @Query("select l from Loan l join fetch l.client order by l.appliedAt desc")
    List<Loan> findAllWithClient();

    @Query("select l from Loan l join fetch l.client where l.client = :client order by l.appliedAt desc")
    List<Loan> findByClientWithClient(Client client);

    /** Used for the "one open loan per client" rule. */
    boolean existsByClientAndStatusIn(Client client, Collection<LoanStatus> statuses);

    /** Row lock so two simultaneous payments cannot both read the same balance. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Loan l join fetch l.client where l.id = :id")
    Optional<Loan> findByIdForUpdate(Long id);

    @Query("select l from Loan l join fetch l.client where l.id = :id")
    Optional<Loan> findByIdWithClient(Long id);

    long countByStatus(LoanStatus status);

    @Query("select coalesce(sum(l.principal), 0) from Loan l where l.status in :statuses")
    BigDecimal sumPrincipalByStatusIn(Collection<LoanStatus> statuses);

    @Query("select coalesce(sum(l.balance), 0) from Loan l where l.status = :status")
    BigDecimal sumBalanceByStatus(LoanStatus status);
}

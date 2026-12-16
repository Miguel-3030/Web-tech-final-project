package com.lms.repository;

import com.lms.entity.Loan;
import com.lms.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByLoanOrderByPaidAtDesc(Loan loan);
    boolean existsByLoan(Loan loan);
}

package com.lms.service;

import com.lms.dto.*;
import com.lms.entity.*;
import com.lms.exception.ApiException;
import com.lms.repository.*;
import com.lms.security.Session;
import com.lms.util.LoanCalculator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class LoanService {

    /** A client may only have one loan that is waiting for a decision or still being repaid. */
    private static final Set<LoanStatus> OPEN_STATUSES = EnumSet.of(LoanStatus.PENDING, LoanStatus.ACTIVE);
    private static final String PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

    private final LoanRepository loans;
    private final ClientRepository clients;
    private final PaymentRepository payments;
    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final BigDecimal defaultRate;
    private final SecureRandom random = new SecureRandom();

    public LoanService(LoanRepository loans, ClientRepository clients, PaymentRepository payments,
                       AppUserRepository users, PasswordEncoder encoder,
                       @Value("${app.default-interest-rate}") BigDecimal defaultRate) {
        this.loans = loans;
        this.clients = clients;
        this.payments = payments;
        this.users = users;
        this.encoder = encoder;
        this.defaultRate = defaultRate;
    }

    // ---------- CREATE ----------

    /** Public form (staff=false) or staff registering a loan (staff=true, custom rate allowed). */
    public LoanResponse apply(LoanApplicationRequest req, boolean staff) {
        Client client = clients.findByNationalId(req.nationalId().trim()).orElseGet(() -> {
            Client c = new Client();
            c.setNationalId(req.nationalId().trim());
            return c;
        });
        boolean isNew = client.getId() == null;
        if (!isNew && client.getUser() != null && !staff) {
            // Existing clients with an account must log in to apply (prevents spoofing their profile).
            throw ApiException.badRequest("You already have an account. Please log in to apply for a new loan.");
        }
        if (isNew || staff) {
            client.setFullName(req.fullName().trim());
            client.setPhone(req.phone().trim());
            client.setEmail(blankToNull(req.email()));
            client.setAddress(blankToNull(req.address()));
        }
        client = clients.save(client);
        BigDecimal rate = (staff && req.interestRate() != null) ? req.interestRate() : defaultRate;
        return LoanResponse.from(createLoan(client, req.principal(), rate, req.termMonths(), req.interestType()));
    }

    /** A logged-in client applies for another loan from their dashboard. */
    public LoanResponse applyAsClient(Session session, ClientLoanRequest req) {
        Client client = clientOf(session);
        return LoanResponse.from(createLoan(client, req.principal(), defaultRate, req.termMonths(), req.interestType()));
    }

    private Loan createLoan(Client client, BigDecimal principal, BigDecimal rate, int term, InterestType type) {
        if (loans.existsByClientAndStatusIn(client, OPEN_STATUSES)) {
            throw ApiException.conflict("This client already has an open loan. "
                    + "A new loan can be requested once the current one is completed or rejected.");
        }
        LoanCalculator.Result calc = LoanCalculator.calculate(principal, rate, term, type);
        Loan loan = new Loan();
        loan.setClient(client);
        loan.setPrincipal(principal);
        loan.setInterestRate(rate);
        loan.setInterestType(type);
        loan.setTermMonths(term);
        loan.setTotalPayable(calc.totalPayable());
        loan.setMonthlyInstallment(calc.monthlyInstallment());
        loan.setBalance(calc.totalPayable());
        loan.setStatus(LoanStatus.PENDING);
        return loans.save(loan);
    }

    // ---------- READ ----------

    @Transactional(readOnly = true)
    public List<LoanResponse> listAll() {
        return loans.findAllWithClient().stream().map(LoanResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> listMine(Session session) {
        return loans.findByClientWithClient(clientOf(session)).stream().map(LoanResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public LoanResponse get(Long id, Session session) {
        return LoanResponse.from(findAccessible(id, session));
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> paymentsOf(Long id, Session session) {
        Loan loan = findAccessible(id, session);
        return payments.findByLoanOrderByPaidAtDesc(loan).stream().map(PaymentResponse::from).toList();
    }

    // ---------- UPDATE ----------

    public LoanResponse update(Long id, LoanUpdateRequest req) {
        Loan loan = loans.findByIdWithClient(id).orElseThrow(() -> ApiException.notFound("Loan not found"));
        if (loan.getStatus() != LoanStatus.PENDING) {
            throw ApiException.conflict("Only pending loans can be edited");
        }
        LoanCalculator.Result calc = LoanCalculator.calculate(req.principal(), req.interestRate(),
                req.termMonths(), req.interestType());
        loan.setPrincipal(req.principal());
        loan.setInterestRate(req.interestRate());
        loan.setTermMonths(req.termMonths());
        loan.setInterestType(req.interestType());
        loan.setTotalPayable(calc.totalPayable());
        loan.setMonthlyInstallment(calc.monthlyInstallment());
        loan.setBalance(calc.totalPayable());
        return LoanResponse.from(loans.save(loan));
    }

    public ApprovalResponse approve(Long id, Session session) {
        Loan loan = loans.findByIdWithClient(id).orElseThrow(() -> ApiException.notFound("Loan not found"));
        requirePending(loan);
        loan.setStatus(LoanStatus.ACTIVE);
        loan.setDecidedAt(LocalDateTime.now());
        loan.setDecidedBy(session.username());

        // The client's login is only created once a loan is approved.
        String username = null;
        String tempPassword = null;
        Client client = loan.getClient();
        if (client.getUser() == null) {
            username = generateUsername(client);
            tempPassword = randomPassword(10);
            AppUser user = users.save(new AppUser(username, encoder.encode(tempPassword),
                    client.getFullName(), Role.CLIENT));
            client.setUser(user);
            clients.save(client);
        }
        loans.save(loan);
        return new ApprovalResponse(LoanResponse.from(loan), username, tempPassword);
    }

    public LoanResponse reject(Long id, Session session) {
        Loan loan = loans.findByIdWithClient(id).orElseThrow(() -> ApiException.notFound("Loan not found"));
        requirePending(loan);
        loan.setStatus(LoanStatus.REJECTED);
        loan.setDecidedAt(LocalDateTime.now());
        loan.setDecidedBy(session.username());
        return LoanResponse.from(loans.save(loan));
    }

    // ---------- DELETE ----------

    public void delete(Long id) {
        Loan loan = loans.findById(id).orElseThrow(() -> ApiException.notFound("Loan not found"));
        if (payments.existsByLoan(loan)) {
            throw ApiException.conflict("A loan with recorded payments cannot be deleted");
        }
        loans.delete(loan);
    }

    // ---------- PAYMENTS ----------

    public PaymentResponse pay(PaymentRequest req, Session session) {
        Loan loan = loans.findByIdForUpdate(req.loanId())
                .orElseThrow(() -> ApiException.notFound("Loan not found"));
        if (!session.isStaff()) {
            Client mine = clientOf(session);
            if (!loan.getClient().getId().equals(mine.getId())) {
                throw ApiException.forbidden("This is not your loan");
            }
        }
        if (loan.getStatus() != LoanStatus.ACTIVE) {
            throw ApiException.conflict("Payments can only be made on active loans");
        }
        BigDecimal amount = req.amount().setScale(2, java.math.RoundingMode.HALF_UP);
        if (amount.signum() <= 0) throw ApiException.badRequest("Payment must be greater than 0");
        if (amount.compareTo(loan.getBalance()) > 0) {
            throw ApiException.badRequest("Payment exceeds the remaining balance of " + loan.getBalance());
        }
        loan.setBalance(loan.getBalance().subtract(amount));
        if (loan.getBalance().signum() == 0) loan.setStatus(LoanStatus.COMPLETED);
        loans.save(loan);

        Payment p = new Payment();
        p.setLoan(loan);
        p.setAmount(amount);
        p.setRecordedBy(session.username());
        return PaymentResponse.from(payments.save(p));
    }

    // ---------- DASHBOARD ----------

    @Transactional(readOnly = true)
    public DashboardResponse dashboard() {
        return new DashboardResponse(
                loans.countByStatus(LoanStatus.PENDING),
                loans.countByStatus(LoanStatus.ACTIVE),
                loans.countByStatus(LoanStatus.COMPLETED),
                loans.countByStatus(LoanStatus.REJECTED),
                clients.count(),
                loans.sumPrincipalByStatusIn(EnumSet.of(LoanStatus.ACTIVE, LoanStatus.COMPLETED)),
                loans.sumBalanceByStatus(LoanStatus.ACTIVE));
    }

    // ---------- helpers ----------

    private Loan findAccessible(Long id, Session session) {
        Loan loan = loans.findByIdWithClient(id).orElseThrow(() -> ApiException.notFound("Loan not found"));
        if (!session.isStaff()) {
            Client mine = clientOf(session);
            if (!loan.getClient().getId().equals(mine.getId())) {
                // Same message as "not found" so clients cannot probe other people's loan ids.
                throw ApiException.notFound("Loan not found");
            }
        }
        return loan;
    }

    private Client clientOf(Session session) {
        AppUser user = users.findById(session.userId())
                .orElseThrow(() -> ApiException.unauthorized("Account no longer exists"));
        return clients.findByUser(user).orElseThrow(() -> ApiException.forbidden("No client profile for this account"));
    }

    private void requirePending(Loan loan) {
        if (loan.getStatus() != LoanStatus.PENDING) {
            throw ApiException.conflict("This loan has already been " + loan.getStatus().name().toLowerCase());
        }
    }

    private String generateUsername(Client client) {
        String base = client.getFullName().toLowerCase().replaceAll("[^a-z]", "");
        if (base.isEmpty()) base = "client";
        if (base.length() > 12) base = base.substring(0, 12);
        String candidate = base + client.getId();
        int n = 1;
        while (users.existsByUsername(candidate)) candidate = base + client.getId() + "_" + n++;
        return candidate;
    }

    private String randomPassword(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) sb.append(PASSWORD_CHARS.charAt(random.nextInt(PASSWORD_CHARS.length())));
        return sb.toString();
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}

package com.lms.util;

import com.lms.entity.InterestType;
import java.math.BigDecimal;
import java.math.RoundingMode;

/** Pure interest maths, kept free of Spring so it is easy to unit test. */
public final class LoanCalculator {

    private LoanCalculator() {}

    public record Result(BigDecimal totalPayable, BigDecimal monthlyInstallment) {}

    private static final BigDecimal TWELVE = BigDecimal.valueOf(12);
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    /**
     * @param principal   amount borrowed
     * @param annualRate  annual rate in percent (e.g. 10 for 10%)
     * @param termMonths  number of monthly installments
     */
    public static Result calculate(BigDecimal principal, BigDecimal annualRate, int termMonths, InterestType type) {
        if (principal.signum() <= 0) throw new IllegalArgumentException("Principal must be positive");
        if (annualRate.signum() < 0) throw new IllegalArgumentException("Rate cannot be negative");
        if (termMonths <= 0) throw new IllegalArgumentException("Term must be positive");

        BigDecimal n = BigDecimal.valueOf(termMonths);

        if (type == InterestType.FLAT) {
            // interest = P * rate * years ; installments are equal
            BigDecimal interest = principal.multiply(annualRate).multiply(n)
                    .divide(HUNDRED.multiply(TWELVE), 10, RoundingMode.HALF_UP);
            BigDecimal total = principal.add(interest).setScale(2, RoundingMode.HALF_UP);
            BigDecimal monthly = total.divide(n, 2, RoundingMode.HALF_UP);
            return new Result(total, monthly);
        }

        // REDUCING_BALANCE: standard amortisation formula  M = P*r*(1+r)^n / ((1+r)^n - 1)
        if (annualRate.signum() == 0) {
            BigDecimal monthly = principal.divide(n, 2, RoundingMode.HALF_UP);
            return new Result(principal.setScale(2, RoundingMode.HALF_UP), monthly);
        }
        BigDecimal r = annualRate.divide(HUNDRED.multiply(TWELVE), 12, RoundingMode.HALF_UP);
        BigDecimal factor = BigDecimal.ONE.add(r).pow(termMonths);
        BigDecimal monthly = principal.multiply(r).multiply(factor)
                .divide(factor.subtract(BigDecimal.ONE), 2, RoundingMode.HALF_UP);
        BigDecimal total = monthly.multiply(n).setScale(2, RoundingMode.HALF_UP);
        return new Result(total, monthly);
    }
}

package com.lms;

import com.lms.entity.InterestType;
import com.lms.util.LoanCalculator;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class LoanCalculatorTest {

    @Test
    void flatInterestOneYear() {
        var r = LoanCalculator.calculate(new BigDecimal("1000000"), new BigDecimal("10"), 12, InterestType.FLAT);
        assertEquals(new BigDecimal("1100000.00"), r.totalPayable());
        assertEquals(new BigDecimal("91666.67"), r.monthlyInstallment());
    }

    @Test
    void flatInterestSixMonthsIsHalfOfAnnual() {
        var r = LoanCalculator.calculate(new BigDecimal("1000000"), new BigDecimal("10"), 6, InterestType.FLAT);
        assertEquals(new BigDecimal("1050000.00"), r.totalPayable());
    }

    @Test
    void reducingBalanceCostsLessThanFlat() {
        var flat = LoanCalculator.calculate(new BigDecimal("1000000"), new BigDecimal("10"), 12, InterestType.FLAT);
        var red = LoanCalculator.calculate(new BigDecimal("1000000"), new BigDecimal("10"), 12, InterestType.REDUCING_BALANCE);
        assertTrue(red.totalPayable().compareTo(flat.totalPayable()) < 0);
        assertTrue(red.totalPayable().compareTo(new BigDecimal("1000000")) > 0);
    }

    @Test
    void zeroRateReducingBalanceIsPrincipalOnly() {
        var r = LoanCalculator.calculate(new BigDecimal("1200"), BigDecimal.ZERO, 12, InterestType.REDUCING_BALANCE);
        assertEquals(new BigDecimal("1200.00"), r.totalPayable());
        assertEquals(new BigDecimal("100.00"), r.monthlyInstallment());
    }

    @Test
    void invalidInputIsRejected() {
        assertThrows(IllegalArgumentException.class,
                () -> LoanCalculator.calculate(BigDecimal.ZERO, BigDecimal.TEN, 12, InterestType.FLAT));
        assertThrows(IllegalArgumentException.class,
                () -> LoanCalculator.calculate(BigDecimal.TEN, BigDecimal.TEN, 0, InterestType.FLAT));
    }
}

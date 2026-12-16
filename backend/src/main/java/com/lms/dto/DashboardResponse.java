package com.lms.dto;

import java.math.BigDecimal;

public record DashboardResponse(long pendingLoans, long activeLoans, long completedLoans, long rejectedLoans,
                                long totalClients, BigDecimal totalDisbursed, BigDecimal outstandingBalance) {}

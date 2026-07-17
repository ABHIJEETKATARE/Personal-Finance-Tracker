package com.finance.tracker.service;

import com.finance.tracker.dto.DashboardSummaryDTO;
import com.finance.tracker.dto.TransactionDTO;
import com.finance.tracker.exception.ResourceNotFoundException;
import com.finance.tracker.model.Transaction;
import com.finance.tracker.model.TransactionType;
import com.finance.tracker.model.User;
import com.finance.tracker.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;

    /**
     * Get paginated transactions — scoped to userId (IDOR-safe).
     */
    public Page<TransactionDTO> getAllTransactions(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("date").descending());
        return transactionRepository.findAllByUserId(userId, pageable)
                .map(this::toDTO);
    }

    /**
     * Get single transaction — findByIdAndUserId (IDOR-safe).
     * User A cannot read User B's transaction.
     */
    public TransactionDTO getTransaction(Long id, Long userId) {
        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));
        return toDTO(transaction);
    }

    public TransactionDTO createTransaction(TransactionDTO dto, User user) {
        Transaction transaction = Transaction.builder()
                .type(dto.getType())
                .amount(dto.getAmount())
                .category(dto.getCategory())
                .description(dto.getDescription())
                .date(dto.getDate())
                .user(user)
                .build();

        Transaction saved = transactionRepository.save(transaction);
        return toDTO(saved);
    }

    /**
     * Update — findByIdAndUserId ensures IDOR protection.
     */
    public TransactionDTO updateTransaction(Long id, TransactionDTO dto, Long userId) {
        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));

        transaction.setType(dto.getType());
        transaction.setAmount(dto.getAmount());
        transaction.setCategory(dto.getCategory());
        transaction.setDescription(dto.getDescription());
        transaction.setDate(dto.getDate());

        Transaction saved = transactionRepository.save(transaction);
        return toDTO(saved);
    }

    /**
     * Delete — findByIdAndUserId ensures IDOR protection.
     */
    @Transactional
    public void deleteTransaction(Long id, Long userId) {
        Transaction transaction = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));
        transactionRepository.delete(transaction);
    }

    /**
     * Dashboard summary for a given month/year.
     */
    public DashboardSummaryDTO getDashboardSummary(Long userId, int month, int year) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        List<Transaction> monthlyTransactions = transactionRepository
                .findByUserIdAndDateBetweenOrderByDateDesc(userId, startDate, endDate);

        // Calculate totals
        BigDecimal totalIncome = monthlyTransactions.stream()
                .filter(t -> t.getType() == TransactionType.INCOME)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpense = monthlyTransactions.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Category breakdown (expenses only — for pie chart)
        List<DashboardSummaryDTO.CategoryBreakdown> categoryBreakdown = monthlyTransactions.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(
                        Transaction::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ))
                .entrySet().stream()
                .map(e -> DashboardSummaryDTO.CategoryBreakdown.builder()
                        .category(e.getKey())
                        .total(e.getValue())
                        .build())
                .collect(Collectors.toList());

        // Monthly trends for the whole year (for line chart)
        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);
        List<Transaction> yearlyTransactions = transactionRepository
                .findByUserIdAndDateBetweenOrderByDateDesc(userId, yearStart, yearEnd);

        Map<Integer, Map<TransactionType, BigDecimal>> monthlyGrouped = yearlyTransactions.stream()
                .collect(Collectors.groupingBy(
                        t -> t.getDate().getMonthValue(),
                        Collectors.groupingBy(
                                Transaction::getType,
                                Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                        )
                ));

        List<DashboardSummaryDTO.MonthlyTrendItem> monthlyTrends = new java.util.ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            Map<TransactionType, BigDecimal> monthData = monthlyGrouped.getOrDefault(m, Map.of());
            monthlyTrends.add(DashboardSummaryDTO.MonthlyTrendItem.builder()
                    .month(m)
                    .income(monthData.getOrDefault(TransactionType.INCOME, BigDecimal.ZERO))
                    .expense(monthData.getOrDefault(TransactionType.EXPENSE, BigDecimal.ZERO))
                    .build());
        }

        return DashboardSummaryDTO.builder()
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .balance(totalIncome.subtract(totalExpense))
                .expenseByCategory(categoryBreakdown)
                .monthlyTrends(monthlyTrends)
                .build();
    }

    /**
     * Get transactions for export (by date range).
     */
    public List<Transaction> getTransactionsForExport(Long userId, int month, int year) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        return transactionRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, startDate, endDate);
    }

    private TransactionDTO toDTO(Transaction transaction) {
        return TransactionDTO.builder()
                .id(transaction.getId())
                .type(transaction.getType())
                .amount(transaction.getAmount())
                .category(transaction.getCategory())
                .description(transaction.getDescription())
                .date(transaction.getDate())
                .build();
    }
}

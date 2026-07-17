package com.finance.tracker.service;

import com.finance.tracker.dto.BudgetDTO;
import com.finance.tracker.dto.BudgetStatusDTO;
import com.finance.tracker.exception.ResourceNotFoundException;
import com.finance.tracker.model.Budget;
import com.finance.tracker.model.Transaction;
import com.finance.tracker.model.TransactionType;
import com.finance.tracker.model.User;
import com.finance.tracker.repository.BudgetRepository;
import com.finance.tracker.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    public List<BudgetDTO> getAllBudgets(Long userId, Integer month, Integer year) {
        List<Budget> budgets;
        if (month != null && year != null) {
            budgets = budgetRepository.findAllByUserIdAndMonthAndYear(userId, month, year);
        } else {
            budgets = budgetRepository.findAllByUserId(userId);
        }
        return budgets.stream().map(this::toDTO).collect(Collectors.toList());
    }

    public BudgetDTO createBudget(BudgetDTO dto, User user) {
        // Check unique constraint: (user_id, category, month, year)
        budgetRepository.findByUserIdAndCategoryAndMonthAndYear(
                user.getId(), dto.getCategory(), dto.getMonth(), dto.getYear()
        ).ifPresent(existing -> {
            throw new IllegalArgumentException(
                    "Budget already exists for category '" + dto.getCategory()
                            + "' in " + dto.getMonth() + "/" + dto.getYear()
            );
        });

        Budget budget = Budget.builder()
                .category(dto.getCategory())
                .monthlyLimit(dto.getMonthlyLimit())
                .month(dto.getMonth())
                .year(dto.getYear())
                .user(user)
                .build();

        Budget saved = budgetRepository.save(budget);
        return toDTO(saved);
    }

    /**
     * Update — findByIdAndUserId ensures IDOR protection.
     */
    public BudgetDTO updateBudget(Long id, BudgetDTO dto, Long userId) {
        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", id));

        budget.setCategory(dto.getCategory());
        budget.setMonthlyLimit(dto.getMonthlyLimit());
        budget.setMonth(dto.getMonth());
        budget.setYear(dto.getYear());

        Budget saved = budgetRepository.save(budget);
        return toDTO(saved);
    }

    /**
     * Delete — findByIdAndUserId ensures IDOR protection.
     */
    @Transactional
    public void deleteBudget(Long id, Long userId) {
        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", id));
        budgetRepository.delete(budget);
    }

    /**
     * Budget status: compare each budget's limit vs actual spending.
     * Returns color-coded status (green/yellow/red) for each category.
     */
    public List<BudgetStatusDTO> getBudgetStatus(Long userId, int month, int year) {
        // Get all budgets for this month
        List<Budget> budgets = budgetRepository.findAllByUserIdAndMonthAndYear(userId, month, year);

        // Get actual spending by category for this month
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        List<Transaction> expenses = transactionRepository
                .findByUserIdAndTypeAndDateBetween(userId, TransactionType.EXPENSE, startDate, endDate);

        Map<String, BigDecimal> spendingByCategory = expenses.stream()
                .collect(Collectors.groupingBy(
                        Transaction::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
                ));

        return budgets.stream().map(budget -> {
            BigDecimal spent = spendingByCategory.getOrDefault(budget.getCategory(), BigDecimal.ZERO);
            BigDecimal remaining = budget.getMonthlyLimit().subtract(spent);
            double percentUsed = budget.getMonthlyLimit().compareTo(BigDecimal.ZERO) > 0
                    ? spent.divide(budget.getMonthlyLimit(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue()
                    : 0.0;

            return BudgetStatusDTO.builder()
                    .category(budget.getCategory())
                    .monthlyLimit(budget.getMonthlyLimit())
                    .spent(spent)
                    .remaining(remaining)
                    .percentUsed(percentUsed)
                    .overBudget(spent.compareTo(budget.getMonthlyLimit()) > 0)
                    .build();
        }).collect(Collectors.toList());
    }

    private BudgetDTO toDTO(Budget budget) {
        return BudgetDTO.builder()
                .id(budget.getId())
                .category(budget.getCategory())
                .monthlyLimit(budget.getMonthlyLimit())
                .month(budget.getMonth())
                .year(budget.getYear())
                .build();
    }
}

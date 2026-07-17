package com.finance.tracker.repository;

import com.finance.tracker.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    // IDOR-safe: always scoped to userId
    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    List<Budget> findAllByUserId(Long userId);

    List<Budget> findAllByUserIdAndMonthAndYear(Long userId, Integer month, Integer year);

    // For unique constraint validation before insert
    Optional<Budget> findByUserIdAndCategoryAndMonthAndYear(
            Long userId, String category, Integer month, Integer year);

    void deleteByIdAndUserId(Long id, Long userId);
}

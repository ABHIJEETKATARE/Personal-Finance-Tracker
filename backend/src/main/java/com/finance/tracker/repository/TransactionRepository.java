package com.finance.tracker.repository;

import com.finance.tracker.model.Transaction;
import com.finance.tracker.model.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // IDOR-safe: always scoped to userId
    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    Page<Transaction> findAllByUserId(Long userId, Pageable pageable);

    List<Transaction> findAllByUserIdOrderByDateDesc(Long userId);

    // For filtering by date range (used by dashboard & export)
    List<Transaction> findByUserIdAndDateBetweenOrderByDateDesc(
            Long userId, LocalDate startDate, LocalDate endDate);

    // For filtering by type and date range
    List<Transaction> findByUserIdAndTypeAndDateBetween(
            Long userId, TransactionType type, LocalDate startDate, LocalDate endDate);

    // Delete scoped to user (IDOR-safe)
    void deleteByIdAndUserId(Long id, Long userId);
}

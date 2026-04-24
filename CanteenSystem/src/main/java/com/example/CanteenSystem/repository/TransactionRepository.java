package com.example.CanteenSystem.repository;

import com.example.CanteenSystem.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByScannedAtBetween(LocalDateTime start, LocalDateTime end);
    List<Transaction> findByVoucherDepartmentId(Long departmentId);
}

package com.example.CanteenSystem.repository;

import com.example.CanteenSystem.model.Voucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    Optional<Voucher> findByVoucherCode(String voucherCode);
    List<Voucher> findByDepartmentId(Long departmentId);
    List<Voucher> findByStatus(String status);
}

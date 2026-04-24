package com.example.CanteenSystem.service;

import com.example.CanteenSystem.model.Voucher;
import com.example.CanteenSystem.repository.VoucherRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class VoucherScheduler {

    private final VoucherRepository voucherRepository;

    public VoucherScheduler(VoucherRepository voucherRepository) {
        this.voucherRepository = voucherRepository;
    }

    @Scheduled(fixedRate = 60000) // Runs every 1 minute
    @Transactional
    public void expireOldVouchers() {
        // We find ACTIVE vouchers whose endTime passed or validUntil passed
        LocalDateTime now = LocalDateTime.now();
        List<Voucher> activeVouchers = voucherRepository.findByStatus("ACTIVE");
        
        for (Voucher v : activeVouchers) {
            if ((v.getEndTime() != null && now.isAfter(v.getEndTime())) 
                || (now.isAfter(v.getValidUntil()))) {
                v.setStatus("EXPIRED");
                voucherRepository.save(v);
            }
        }
    }
}

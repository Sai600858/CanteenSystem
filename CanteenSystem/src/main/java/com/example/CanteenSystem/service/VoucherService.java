package com.example.CanteenSystem.service;

import com.example.CanteenSystem.dto.RedeemItemDto;
import com.example.CanteenSystem.dto.RedeemRequest;
import com.example.CanteenSystem.dto.VoucherCreateReq;
import com.example.CanteenSystem.model.Transaction;
import com.example.CanteenSystem.model.TransactionItem;
import com.example.CanteenSystem.model.User;
import com.example.CanteenSystem.model.Voucher;
import com.example.CanteenSystem.repository.TransactionRepository;
import com.example.CanteenSystem.repository.UserRepository;
import com.example.CanteenSystem.repository.VoucherRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class VoucherService {

    private final VoucherRepository voucherRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final QRService qrService;
    private final EmailService emailService;

    public VoucherService(VoucherRepository voucherRepository, TransactionRepository transactionRepository, UserRepository userRepository, QRService qrService, EmailService emailService) {
        this.voucherRepository = voucherRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.qrService = qrService;
        this.emailService = emailService;
    }

    @Transactional
    public List<Voucher> createVouchers(VoucherCreateReq req, String username) {
        User creator = userRepository.findByUsername(username).orElseThrow();
        
        // Validate Meal Time logic
        java.time.LocalTime start = req.getStartTime().toLocalTime();
        java.time.LocalTime end = req.getEndTime().toLocalTime();
        
        switch (req.getMealType()) {
            case BREAKFAST:
                if (start.isBefore(java.time.LocalTime.of(7, 0)) || end.isAfter(java.time.LocalTime.of(11, 0))) {
                    throw new IllegalArgumentException("BREAKFAST time must be between 07:00 and 11:00");
                }
                break;
            case LUNCH:
                if (start.isBefore(java.time.LocalTime.of(12, 0)) || end.isAfter(java.time.LocalTime.of(16, 0))) {
                    throw new IllegalArgumentException("LUNCH time must be between 12:00 and 16:00");
                }
                break;
            case DINNER:
                if (start.isBefore(java.time.LocalTime.of(19, 0)) || end.isAfter(java.time.LocalTime.of(22, 0))) {
                    throw new IllegalArgumentException("DINNER time must be between 19:00 and 22:00");
                }
                break;
        }

        List<Voucher> created = new ArrayList<>();
        int count = req.getCount() != null ? req.getCount() : 1;
        
        for (int i = 0; i < count; i++) {
            Voucher v = new Voucher();
            String code = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            v.setVoucherCode(code);
            v.setAmount(req.getAmount());
            v.setStatus("ACTIVE");
            v.setExaminerType(req.getExaminerType());
            v.setCreator(creator);
            v.setDepartment(creator.getDepartment());
            
            // New fields
            v.setProfessorName(req.getProfessorName());
            v.setProfessorEmail(req.getProfessorEmail());
            v.setMealType(req.getMealType());
            v.setStartTime(req.getStartTime());
            v.setEndTime(req.getEndTime());
            v.setValidUntil(req.getEndTime());

            // QR Code
            byte[] qrBytes = qrService.generateQRCode(code, 300, 300);
            v.setQrCode(java.util.Base64.getEncoder().encodeToString(qrBytes));
            
            voucherRepository.save(v);
            created.add(v);

            // Send Email
            emailService.sendVoucherEmail(req.getProfessorEmail(), req.getProfessorName(), code, req.getMealType().name(), req.getStartTime().toString(), req.getEndTime().toString(), qrBytes);
        }
        return created;
    }

    public List<Voucher> getVouchersByDepartment(Long departmentId) {
        return voucherRepository.findByDepartmentId(departmentId);
    }
    
    public List<Voucher> getAllVouchers() {
        return voucherRepository.findAll();
    }

    public Voucher validateVoucher(String code) {
        Voucher v = voucherRepository.findByVoucherCode(code)
                .orElseThrow(() -> new RuntimeException("Voucher not found"));
        if (!"ACTIVE".equals(v.getStatus())) {
            throw new RuntimeException("Voucher is not ACTIVE (Status: " + v.getStatus() + ")");
        }
        
        LocalDateTime now = LocalDateTime.now();
        if (v.getStartTime() != null && now.isBefore(v.getStartTime())) {
            throw new RuntimeException("Voucher is not yet valid (Starts at: " + v.getStartTime() + ")");
        }
        
        if (v.getEndTime() != null && now.isAfter(v.getEndTime())) {
            v.setStatus("EXPIRED");
            voucherRepository.save(v);
            throw new RuntimeException("Voucher has expired");
        }
        
        if (v.getValidUntil().isBefore(now)) {
            v.setStatus("EXPIRED");
            voucherRepository.save(v);
            throw new RuntimeException("Voucher has expired");
        }
        return v;
    }

    @Transactional
    public Voucher validateAndUseVoucher(String code) {
        Voucher v = validateVoucher(code);
        v.setStatus("USED");
        return voucherRepository.save(v);
    }

    @Transactional
    public Transaction redeemVoucher(RedeemRequest req) {
        Voucher v = validateVoucher(req.getVoucherCode());
        if (req.getTotalAmount() > v.getAmount()) {
            throw new RuntimeException("Total amount exceeds voucher value");
        }

        v.setStatus("USED");
        voucherRepository.save(v);

        Transaction t = new Transaction();
        t.setVoucher(v);
        t.setTotalAmount(req.getTotalAmount());
        
        List<TransactionItem> items = new ArrayList<>();
        for (RedeemItemDto itemDto : req.getItems()) {
            TransactionItem item = new TransactionItem();
            item.setTransaction(t);
            item.setItemName(itemDto.getItemName());
            item.setPrice(itemDto.getPrice());
            item.setQuantity(itemDto.getQuantity());
            items.add(item);
        }
        t.setItems(items);

        return transactionRepository.save(t);
    }

    @Transactional
    public Voucher updateVoucher(Long id, VoucherCreateReq req, String username) {
        User user = userRepository.findByUsername(username).orElseThrow();
        Voucher v = voucherRepository.findById(id).orElseThrow(() -> new RuntimeException("Voucher not found"));
        
        if (!user.getRole().equals("CANTEEN_MANAGER") && !v.getDepartment().getId().equals(user.getDepartment().getId())) {
             throw new RuntimeException("Unauthorized to edit this voucher");
        }

        // Validate Meal Time logic
        java.time.LocalTime start = req.getStartTime().toLocalTime();
        java.time.LocalTime end = req.getEndTime().toLocalTime();
        
        switch (req.getMealType()) {
            case BREAKFAST:
                if (start.isBefore(java.time.LocalTime.of(7, 0)) || end.isAfter(java.time.LocalTime.of(11, 0))) {
                    throw new IllegalArgumentException("BREAKFAST time must be between 07:00 and 11:00");
                }
                break;
            case LUNCH:
                if (start.isBefore(java.time.LocalTime.of(12, 0)) || end.isAfter(java.time.LocalTime.of(16, 0))) {
                    throw new IllegalArgumentException("LUNCH time must be between 12:00 and 16:00");
                }
                break;
            case DINNER:
                if (start.isBefore(java.time.LocalTime.of(19, 0)) || end.isAfter(java.time.LocalTime.of(22, 0))) {
                    throw new IllegalArgumentException("DINNER time must be between 19:00 and 22:00");
                }
                break;
        }

        v.setProfessorName(req.getProfessorName());
        v.setProfessorEmail(req.getProfessorEmail());
        v.setMealType(req.getMealType());
        v.setStartTime(req.getStartTime());
        v.setEndTime(req.getEndTime());
        v.setValidUntil(req.getEndTime());
        v.setAmount(req.getAmount());
        v.setExaminerType(req.getExaminerType());

        return voucherRepository.save(v);
    }
}

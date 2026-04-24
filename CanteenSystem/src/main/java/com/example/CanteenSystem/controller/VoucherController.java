package com.example.CanteenSystem.controller;

import com.example.CanteenSystem.dto.RedeemRequest;
import com.example.CanteenSystem.dto.VoucherCreateReq;
import com.example.CanteenSystem.model.Transaction;
import com.example.CanteenSystem.model.Voucher;
import com.example.CanteenSystem.service.VoucherService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
public class VoucherController {

    private final VoucherService voucherService;

    public VoucherController(VoucherService voucherService) {
        this.voucherService = voucherService;
    }

    @PostMapping
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<List<Voucher>> createVouchers(@RequestBody VoucherCreateReq req, Authentication auth) {
        return ResponseEntity.ok(voucherService.createVouchers(req, auth.getName()));
    }

    @GetMapping("/department/{deptId}")
    @PreAuthorize("hasRole('COORDINATOR') or hasRole('STAFF')")
    public ResponseEntity<List<Voucher>> getDeptVouchers(@PathVariable Long deptId) {
        return ResponseEntity.ok(voucherService.getVouchersByDepartment(deptId));
    }

    @GetMapping
    @PreAuthorize("hasRole('CANTEEN_MANAGER') or hasRole('STAFF')")
    public ResponseEntity<List<Voucher>> getAllVouchers() {
        return ResponseEntity.ok(voucherService.getAllVouchers());
    }

    @GetMapping("/scan/{code}")
    public ResponseEntity<?> scanVoucher(@PathVariable String code) {
        try {
            Voucher v = voucherService.validateVoucher(code);
            return ResponseEntity.ok(v);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/qr/{code}")
    public ResponseEntity<byte[]> getVoucherQR(@PathVariable String code) {
        com.example.CanteenSystem.service.QRService qrService = new com.example.CanteenSystem.service.QRService();
        byte[] qrBytes = qrService.generateQRCode(code, 300, 300);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=qr_" + code + ".png")
                .contentType(org.springframework.http.MediaType.IMAGE_PNG)
                .body(qrBytes);
    }

    @GetMapping("/validate/{id}")
    public ResponseEntity<?> validateVoucherEndpoint(@PathVariable String id) {
        try {
            Voucher v = voucherService.validateAndUseVoucher(id);
            return ResponseEntity.ok(v);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/redeem")
    public ResponseEntity<?> redeemVoucher(@RequestBody RedeemRequest req) {
        try {
            Transaction t = voucherService.redeemVoucher(req);
            return ResponseEntity.ok(t);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('COORDINATOR')")
    public ResponseEntity<Voucher> updateVoucher(@PathVariable Long id, @RequestBody VoucherCreateReq req, Authentication auth) {
        try {
            return ResponseEntity.ok(voucherService.updateVoucher(id, req, auth.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
}

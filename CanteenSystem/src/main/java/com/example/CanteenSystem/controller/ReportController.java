package com.example.CanteenSystem.controller;

import com.example.CanteenSystem.model.Transaction;
import com.example.CanteenSystem.repository.TransactionRepository;
import com.example.CanteenSystem.service.ExcelService;
import com.example.CanteenSystem.service.PdfService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final TransactionRepository transactionRepository;
    private final PdfService pdfService;
    private final ExcelService excelService;

    public ReportController(TransactionRepository transactionRepository, PdfService pdfService, ExcelService excelService) {
        this.transactionRepository = transactionRepository;
        this.pdfService = pdfService;
        this.excelService = excelService;
    }

    @GetMapping("/transactions/department/{deptId}")
    @PreAuthorize("hasRole('COORDINATOR') or hasRole('STAFF')")
    public ResponseEntity<List<Transaction>> getDepartmentTransactions(@PathVariable Long deptId) {
        return ResponseEntity.ok(transactionRepository.findByVoucherDepartmentId(deptId));
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasRole('STAFF') or hasRole('CANTEEN_MANAGER')")
    public ResponseEntity<List<Transaction>> getAllTransactions() {
        return ResponseEntity.ok(transactionRepository.findAll());
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(@RequestParam(required = false) Long departmentId) {
        byte[] pdfBytes = pdfService.generateTransactionsPdf(departmentId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions_report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
    
    @GetMapping("/export/bill/{transactionId}")
    public ResponseEntity<byte[]> exportBillPdf(@PathVariable Long transactionId) {
        byte[] pdfBytes = pdfService.generateBillPdf(transactionId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=bill_" + transactionId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(@RequestParam(required = false) Long departmentId) {
        byte[] excelBytes = excelService.generateTransactionsExcel(departmentId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions_report.xlsx")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(excelBytes);
    }
}

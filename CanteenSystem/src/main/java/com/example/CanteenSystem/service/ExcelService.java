package com.example.CanteenSystem.service;

import com.example.CanteenSystem.model.Transaction;
import com.example.CanteenSystem.repository.TransactionRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class ExcelService {

    private final TransactionRepository transactionRepository;

    public ExcelService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public byte[] generateTransactionsExcel(Long departmentId) {
        List<Transaction> transactions = departmentId == null ?
                transactionRepository.findAll() :
                transactionRepository.findByVoucherDepartmentId(departmentId);

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Transactions");

            Row headerRow = sheet.createRow(0);
            headerRow.createCell(0).setCellValue("ID");
            headerRow.createCell(1).setCellValue("Voucher Code");
            headerRow.createCell(2).setCellValue("Amount");
            headerRow.createCell(3).setCellValue("Date");
            headerRow.createCell(4).setCellValue("Department");
            headerRow.createCell(5).setCellValue("Examiner Type");
            headerRow.createCell(6).setCellValue("Professor Name");
            headerRow.createCell(7).setCellValue("Professor Email");
            headerRow.createCell(8).setCellValue("Meal Type");

            int rowIdx = 1;
            for (Transaction t : transactions) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(t.getId());
                row.createCell(1).setCellValue(t.getVoucher().getVoucherCode());
                row.createCell(2).setCellValue(t.getTotalAmount());
                if (t.getScannedAt() != null) {
                    java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy hh:mm a");
                    row.createCell(3).setCellValue(t.getScannedAt().format(formatter));
                }
                row.createCell(4).setCellValue(t.getVoucher().getDepartment().getName());
                row.createCell(5).setCellValue(t.getVoucher().getExaminerType());
                row.createCell(6).setCellValue(t.getVoucher().getProfessorName() != null ? t.getVoucher().getProfessorName() : "");
                row.createCell(7).setCellValue(t.getVoucher().getProfessorEmail() != null ? t.getVoucher().getProfessorEmail() : "");
                row.createCell(8).setCellValue(t.getVoucher().getMealType() != null ? t.getVoucher().getMealType().name() : "");
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating Excel file", e);
        }
    }
}

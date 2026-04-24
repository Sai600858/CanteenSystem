package com.example.CanteenSystem.service;

import com.example.CanteenSystem.model.Transaction;
import com.example.CanteenSystem.model.TransactionItem;
import com.example.CanteenSystem.repository.TransactionRepository;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class PdfService {

    private final TransactionRepository transactionRepository;

    public PdfService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public byte[] generateTransactionsPdf(Long departmentId) {
        List<Transaction> transactions = departmentId == null ? 
                transactionRepository.findAll() : 
                transactionRepository.findByVoucherDepartmentId(departmentId);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();

            document.add(new Paragraph("Canteen Voucher System - Transactions Report"));
            document.add(new Paragraph(" "));

            for (Transaction t : transactions) {
                String profInfo = t.getVoucher().getProfessorName() != null ? " | Prof: " + t.getVoucher().getProfessorName() : "";
                String mealInfo = t.getVoucher().getMealType() != null ? " | Meal: " + t.getVoucher().getMealType().name() : "";
                java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy hh:mm a");
                String dateInfo = t.getScannedAt() != null ? " | Date: " + t.getScannedAt().format(formatter) : "";
                document.add(new Paragraph("Transaction ID: " + t.getId() + " | Voucher: " + t.getVoucher().getVoucherCode() + " | Total: " + t.getTotalAmount() + profInfo + mealInfo + dateInfo));
                for (TransactionItem item : t.getItems()) {
                    document.add(new Paragraph("  - " + item.getItemName() + " (x" + item.getQuantity() + ") - Rs" + item.getPrice()));
                }
                document.add(new Paragraph("--------------------------------------------------"));
            }

            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF", e);
        }
    }
    
    public byte[] generateBillPdf(Long transactionId) {
        Transaction t = transactionRepository.findById(transactionId).orElseThrow();
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);
            document.open();

            document.add(new Paragraph("Canteen Bill"));
            java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy hh:mm a");
            String formattedDate = t.getScannedAt() != null ? t.getScannedAt().format(formatter) : "N/A";
            document.add(new Paragraph("Date: " + formattedDate));
            document.add(new Paragraph("Voucher: " + t.getVoucher().getVoucherCode()));
            if (t.getVoucher().getProfessorName() != null) {
                document.add(new Paragraph("Professor: " + t.getVoucher().getProfessorName() + " (" + t.getVoucher().getProfessorEmail() + ")"));
                document.add(new Paragraph("Meal Type: " + t.getVoucher().getMealType().name()));
            }
            document.add(new Paragraph("Department: " + (t.getVoucher().getDepartment() != null ? t.getVoucher().getDepartment().getName() : "N/A")));
            document.add(new Paragraph("--------------------------------------------------"));

            for (TransactionItem item : t.getItems()) {
                document.add(new Paragraph(item.getItemName() + " | x" + item.getQuantity() + " | Rs" + item.getPrice()));
            }

            document.add(new Paragraph("--------------------------------------------------"));
            document.add(new Paragraph("Total Paid: Rs" + t.getTotalAmount()));
            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating Bill PDF", e);
        }
    }
}

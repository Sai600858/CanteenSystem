package com.example.CanteenSystem.service;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendVoucherEmail(String toEmail, String professorName, String voucherCode, String mealType, String startTime, String endTime, byte[] qrBytes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setTo(toEmail);
            helper.setSubject("Your Canteen Voucher");
            
            String emailBody = "Dear " + professorName + ",\n\n"
                    + "Your canteen voucher has been generated.\n\n"
                    + "Voucher ID / Code: " + voucherCode + "\n"
                    + "Meal Type: " + mealType + "\n"
                    + "Valid From: " + startTime + "\n"
                    + "Valid To: " + endTime + "\n\n"
                    + "Please find your QR code attached.";
                    
            helper.setText(emailBody);

            if (qrBytes != null) {
                helper.addAttachment("voucher-qr-" + voucherCode + ".png", new ByteArrayResource(qrBytes));
            }

            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send real SMTP email to " + toEmail + ". " + e.getMessage());
            
            // Simulating Email Delivery to Local Disk because SMTP isn't configured!
            System.out.println("Saving email virtually to local disk...");
            try {
                Path emailsDir = Paths.get("d:/WT_PROJECT/Canteen System/emails");
                if (!Files.exists(emailsDir)) {
                    Files.createDirectories(emailsDir);
                }
                
                String timestamp = LocalDateTime.now().toString().replace(":", "-");
                
                // Save Email Text
                String simulatedContent = "To: " + toEmail + "\n" +
                                        "Subject: Your Canteen Voucher\n" +
                                        "Date: " + timestamp + "\n\n" +
                                        "Dear " + professorName + ",\n\n" +
                                        "Your canteen voucher has been generated.\n\n" +
                                        "Voucher ID / Code: " + voucherCode + "\n" +
                                        "Meal Type: " + mealType + "\n" +
                                        "Valid From: " + startTime + "\n" +
                                        "Valid To: " + endTime + "\n\n" +
                                        "[ATTACHMENT INCLUDED: voucher-qr-" + voucherCode + ".png]";
                
                Files.write(emailsDir.resolve("Email_to_" + toEmail + "_" + timestamp + ".txt"), simulatedContent.getBytes());
                
                // Save QR Code Attachment
                if (qrBytes != null) {
                    Files.write(emailsDir.resolve("voucher-qr-" + voucherCode + ".png"), qrBytes);
                }
                System.out.println("Virtually delivered! Check the 'emails' folder in your project root.");
            } catch (Exception ioException) {
                System.err.println("Failed to save virtual email: " + ioException.getMessage());
            }
        }
    }

    public void sendVerificationOTP(String toEmail, String name, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setTo(toEmail);
            helper.setSubject("Canteen System - Email Verification OTP");
            
            String emailBody = "Dear " + name + ",\n\n"
                    + "Please use the following OTP to verify your email address:\n\n"
                    + "OTP Code: " + otp + "\n\n"
                    + "This code will expire in 10 minutes.\n\n"
                    + "Best,\nCanteen Administrator";
                    
            helper.setText(emailBody);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send real SMTP OTP to " + toEmail + ". " + e.getMessage());
            
            // Simulating Email Delivery to Local Disk
            System.out.println("Saving OTP email virtually to local disk...");
            try {
                Path emailsDir = Paths.get("d:/WT_PROJECT/Canteen System/emails");
                if (!Files.exists(emailsDir)) {
                    Files.createDirectories(emailsDir);
                }
                
                String timestamp = LocalDateTime.now().toString().replace(":", "-");
                
                String simulatedContent = "To: " + toEmail + "\n" +
                                        "Subject: Canteen System - Email Verification OTP\n" +
                                        "Date: " + timestamp + "\n\n" +
                                        "Dear " + name + ",\n\n" +
                                        "Please use the following OTP to verify your email address:\n\n" +
                                        "OTP Code: " + otp + "\n\n" +
                                        "This code will expire in 10 minutes.\n\n" +
                                        "Best,\nCanteen Administrator";
                
                Files.write(emailsDir.resolve("OTP_to_" + toEmail + "_" + timestamp + ".txt"), simulatedContent.getBytes());
                System.out.println("OTP Virtually delivered! Check the 'emails' folder.");
            } catch (Exception ioException) {
                System.err.println("Failed to save virtual OTP email: " + ioException.getMessage());
            }
        }
    }
}

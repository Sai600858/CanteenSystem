package com.example.CanteenSystem;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordTest {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String rawPassword = "admin123";
        String encodedPassword = encoder.encode(rawPassword);
        System.out.println("NEW_HASH=" + encodedPassword);
        
        String dbHash = "$2a$10$fV363Kx5GZ83E.LOf8x2m.rTfJ125O0B205qgHXZWlEDX6mXIf96m";
        System.out.println("Matches dbHash? " + encoder.matches(rawPassword, dbHash));
    }
}

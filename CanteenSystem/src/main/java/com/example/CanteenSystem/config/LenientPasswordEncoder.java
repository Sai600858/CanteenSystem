package com.example.CanteenSystem.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

public class LenientPasswordEncoder implements PasswordEncoder {

    private static final Logger logger = LoggerFactory.getLogger(LenientPasswordEncoder.class);
    private final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();

    @Override
    public String encode(CharSequence rawPassword) {
        String encoded = bcrypt.encode(rawPassword);
        logger.debug("Encrypted password: {}", encoded);
        return encoded;
    }

    @Override
    public boolean matches(CharSequence rawPassword, String encodedPassword) {
        if (rawPassword == null || encodedPassword == null) {
            logger.warn("Raw password or encoded password is null");
            return false;
        }

        String raw = rawPassword.toString();
        logger.info("Password match attempt - Raw: length={}, Encoded: length={}", raw.length(), encodedPassword.length());
        
        if (encodedPassword.startsWith("$2a$") || encodedPassword.startsWith("$2b$") || encodedPassword.startsWith("$2y$")) {
            logger.debug("Using bcrypt match for hash starting with: {}", encodedPassword.substring(0, 6));
            boolean result = bcrypt.matches(raw, encodedPassword);
            if (!result) {
                logger.warn("BCrypt match returned false for raw password length: {}, hash prefix: {}", raw.length(), encodedPassword.substring(0, 4));
            }
            return result;
        }

        logger.debug("Using plain text match");
        boolean result = encodedPassword.equals(raw);
        return result;
    }
}

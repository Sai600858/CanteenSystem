package com.example.CanteenSystem.controller;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.CanteenSystem.config.JwtUtil;
import com.example.CanteenSystem.dto.AdminRegistrationReq;
import com.example.CanteenSystem.dto.AuthRequest;
import com.example.CanteenSystem.dto.AuthResponse;
import com.example.CanteenSystem.dto.VerifyOtpReq;
import com.example.CanteenSystem.entity.RefreshToken;
import com.example.CanteenSystem.model.Department;
import com.example.CanteenSystem.model.User;
import com.example.CanteenSystem.repository.DepartmentRepository;
import com.example.CanteenSystem.repository.UserRepository;
import com.example.CanteenSystem.service.EmailService;
import com.example.CanteenSystem.service.RefreshTokenService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DepartmentRepository departmentRepository;
    private final EmailService emailService;
    private final RefreshTokenService refreshTokenService;

    public AuthController(AuthenticationManager authenticationManager, JwtUtil jwtUtil,
                         UserRepository userRepository, PasswordEncoder passwordEncoder,
                         DepartmentRepository departmentRepository, EmailService emailService,
                         RefreshTokenService refreshTokenService) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.departmentRepository = departmentRepository;
        this.emailService = emailService;
        this.refreshTokenService = refreshTokenService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest authRequest, HttpServletRequest request, HttpServletResponse response) {
        try {
            logger.info("Login attempt for username='{}'", authRequest.getUsername());
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword())
            );

            if (authentication.isAuthenticated()) {
                User user = userRepository.findByUsername(authRequest.getUsername())
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                // Generate tokens
                String accessToken = jwtUtil.generateAccessToken(authRequest.getUsername());
                String refreshTokenValue = jwtUtil.generateRefreshToken(authRequest.getUsername());

                // Get client information
                String deviceInfo = request.getHeader("User-Agent");
                String ipAddress = getClientIpAddress(request);

                // Create and save refresh token
                RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getId(), deviceInfo, ipAddress);

                // Set HTTP-only cookies
                setAuthCookies(response, accessToken, refreshTokenValue);

                Long deptId = user.getDepartment() != null ? user.getDepartment().getId() : null;
                String deptName = user.getDepartment() != null ? user.getDepartment().getName() : null;

                // Return user info (no tokens in response body)
                AuthResponse authResponse = new AuthResponse(null, user.getRole(), user.getUsername(), deptId, deptName);
                return ResponseEntity.ok(authResponse);
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication failed"));
            }
        } catch (org.springframework.security.authentication.DisabledException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Email not verified. Please verify your email first."));
        } catch (org.springframework.security.authentication.LockedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Account pending approval. Please wait for an admin to approve your account."));
        } catch (org.springframework.security.authentication.AccountExpiredException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Your account registration was rejected."));
        } catch (Exception e) {
            logger.error("Authentication failed for user {}", authRequest.getUsername(), e);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(HttpServletRequest request, HttpServletResponse response) {
        try {
            // Extract refresh token from cookie
            String refreshTokenValue = extractTokenFromCookie(request, "refresh_token");
            if (refreshTokenValue == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Refresh token not found"));
            }

            // Validate refresh token
            if (!refreshTokenService.validateRefreshToken(refreshTokenValue)) {
                clearAuthCookies(response);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid refresh token"));
            }

            // Get refresh token entity
            RefreshToken refreshToken = refreshTokenService.findByToken(refreshTokenValue).orElse(null);
            if (refreshToken == null || refreshToken.getIsRevoked()) {
                clearAuthCookies(response);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Refresh token revoked"));
            }

            // Get user
            User user = userRepository.findById(refreshToken.getUserId()).orElse(null);
            if (user == null) {
                clearAuthCookies(response);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "User not found"));
            }

            // Generate new access token
            String newAccessToken = jwtUtil.generateAccessToken(user.getUsername());

            // Set new access token cookie
            setAccessTokenCookie(response, newAccessToken);

            return ResponseEntity.ok(Map.of("message", "Token refreshed successfully"));

        } catch (Exception e) {
            logger.error("Token refresh failed", e);
            clearAuthCookies(response);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Token refresh failed"));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        try {
            // Extract refresh token from cookie
            String refreshTokenValue = extractTokenFromCookie(request, "refresh_token");
            if (refreshTokenValue != null) {
                refreshTokenService.revokeRefreshToken(refreshTokenValue);
            }

            // Clear cookies
            clearAuthCookies(response);

            return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
        } catch (Exception e) {
            logger.error("Logout failed", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "Logout failed"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        // This endpoint will be secured and return current user info
        // The user details will be available from SecurityContext
        return ResponseEntity.ok(Map.of("message", "Current user endpoint"));
    }

    private void setAuthCookies(HttpServletResponse response, String accessToken, String refreshToken) {
        // Access token cookie (15 minutes)
        Cookie accessTokenCookie = new Cookie("access_token", accessToken);
        accessTokenCookie.setHttpOnly(true);
        accessTokenCookie.setSecure(false); // Set to true for production HTTPS
        accessTokenCookie.setPath("/");
        accessTokenCookie.setMaxAge(15 * 60); // 15 minutes
        accessTokenCookie.setAttribute("SameSite", "Lax"); // Use Lax for local development
        response.addCookie(accessTokenCookie);

        // Refresh token cookie (7 days)
        Cookie refreshTokenCookie = new Cookie("refresh_token", refreshToken);
        refreshTokenCookie.setHttpOnly(true);
        refreshTokenCookie.setSecure(false); // Set to true for production HTTPS
        refreshTokenCookie.setPath("/");
        refreshTokenCookie.setMaxAge(7 * 24 * 60 * 60); // 7 days
        refreshTokenCookie.setAttribute("SameSite", "Lax"); // Use Lax for local development
        response.addCookie(refreshTokenCookie);
    }

    private void setAccessTokenCookie(HttpServletResponse response, String accessToken) {
        Cookie accessTokenCookie = new Cookie("access_token", accessToken);
        accessTokenCookie.setHttpOnly(true);
        accessTokenCookie.setSecure(false); // Set to true for production HTTPS
        accessTokenCookie.setPath("/");
        accessTokenCookie.setMaxAge(15 * 60); // 15 minutes
        accessTokenCookie.setAttribute("SameSite", "Lax"); // Use Lax for local development
        response.addCookie(accessTokenCookie);
    }

    private void clearAuthCookies(HttpServletResponse response) {
        // Clear access token cookie
        Cookie accessTokenCookie = new Cookie("access_token", "");
        accessTokenCookie.setHttpOnly(true);
        accessTokenCookie.setSecure(false);
        accessTokenCookie.setPath("/");
        accessTokenCookie.setMaxAge(0);
        response.addCookie(accessTokenCookie);

        // Clear refresh token cookie
        Cookie refreshTokenCookie = new Cookie("refresh_token", "");
        refreshTokenCookie.setHttpOnly(true);
        refreshTokenCookie.setSecure(false);
        refreshTokenCookie.setPath("/");
        refreshTokenCookie.setMaxAge(0);
        response.addCookie(refreshTokenCookie);
    }

    private String extractTokenFromCookie(HttpServletRequest request, String cookieName) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookieName.equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        }
        return request.getRemoteAddr();
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody AdminRegistrationReq req) {
        if (userRepository.findByUsername(req.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username already exists"));
        }
        
        Department dept = null;
        if (req.getDepartmentName() != null && !req.getDepartmentName().trim().isEmpty()) {
            dept = departmentRepository.findByName(req.getDepartmentName())
                    .orElseGet(() -> {
                        Department newDept = new Department();
                        newDept.setName(req.getDepartmentName());
                        return departmentRepository.save(newDept);
                    });
        }
                
        User user = new User();
        user.setUsername(req.getUsername());
        user.setEmail(req.getEmail());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole(req.getRole()); // Assumes 'COORDINATOR' or 'CANTEEN_MANAGER'
        user.setDepartment(dept);
        
        // Apply Verification Logic
        user.setStatus("PENDING");
        user.setEmailVerified(false);
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtpCode(otp);
        user.setOtpExpiry(java.time.LocalDateTime.now().plusMinutes(10));
        
        userRepository.save(user);
        
        // Send Email
        emailService.sendVerificationOTP(user.getEmail(), user.getUsername(), otp);

        return ResponseEntity.ok(Map.of("message", "Registration successful. Please check your email for the OTP."));
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody VerifyOtpReq req) {
        User user = userRepository.findByEmail(req.getEmail()).orElse(null);
        if (user == null) {
            // Check username in case frontend sends it instead of email
            user = userRepository.findByUsername(req.getEmail()).orElse(null);
        }
        
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }
        if (user.isEmailVerified()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already verified"));
        }
        if (user.getOtpExpiry() == null || user.getOtpExpiry().isBefore(java.time.LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of("message", "OTP has expired. Please request a new one."));
        }
        if (!user.getOtpCode().equals(req.getOtp())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid OTP"));
        }
        
        user.setEmailVerified(true);
        user.setOtpCode(null);
        user.setOtpExpiry(null);
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of("message", "Email verified successfully! Please wait for admin approval."));
    }

    @PostMapping("/test-hash")
    public ResponseEntity<Map<String, String>> testHash(@RequestBody Map<String, String> request) {
        String password = request.get("password");
        String hash = request.get("hash");
        
        Map<String, String> response = new HashMap<>();
        
        if (password != null && hash != null) {
            boolean matches = passwordEncoder.matches(password, hash);
            response.put("password", password);
            response.put("hash", hash);
            response.put("matches", String.valueOf(matches));
        } else {
            response.put("error", "password and hash are required");
        }
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/generate-hash")
    public ResponseEntity<Map<String, String>> generateHash() {
        String password = "admin123";
        String hash = passwordEncoder.encode(password);
        
        Map<String, String> response = new HashMap<>();
        response.put("password", password);
        response.put("hash", hash);
        
        return ResponseEntity.ok(response);
    }
}

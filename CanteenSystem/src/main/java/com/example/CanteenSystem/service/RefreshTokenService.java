package com.example.CanteenSystem.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.CanteenSystem.entity.RefreshToken;
import com.example.CanteenSystem.repository.RefreshTokenRepository;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    // Refresh token expiry: 7 days
    @Value("${jwt.refresh.expiration:604800000}")
    private Long refreshTokenExpiration;

    public RefreshTokenService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    @Transactional
    public RefreshToken createRefreshToken(Long userId, String deviceInfo, String ipAddress) {
        // Generate a secure random token
        String token = UUID.randomUUID().toString() + "-" + UUID.randomUUID().toString();

        LocalDateTime expiryDate = LocalDateTime.now().plusSeconds(refreshTokenExpiration / 1000);

        RefreshToken refreshToken = new RefreshToken(userId, token, expiryDate);
        refreshToken.setDeviceInfo(deviceInfo);
        refreshToken.setIpAddress(ipAddress);

        return refreshTokenRepository.save(refreshToken);
    }

    public Optional<RefreshToken> findByToken(String token) {
        return refreshTokenRepository.findByToken(token);
    }

    public boolean validateRefreshToken(String token) {
        Optional<RefreshToken> refreshTokenOpt = findByToken(token);
        if (refreshTokenOpt.isEmpty()) {
            return false;
        }

        RefreshToken refreshToken = refreshTokenOpt.get();
        return !refreshToken.getIsRevoked() && !refreshToken.isExpired();
    }

    @Transactional
    public void revokeRefreshToken(String token) {
        Optional<RefreshToken> refreshTokenOpt = findByToken(token);
        if (refreshTokenOpt.isPresent()) {
            RefreshToken refreshToken = refreshTokenOpt.get();
            refreshToken.setIsRevoked(true);
            refreshTokenRepository.save(refreshToken);
        }
    }

    @Transactional
    public void revokeAllUserTokens(Long userId) {
        refreshTokenRepository.revokeAllUserTokens(userId);
    }

    @Transactional
    public void revokeAllUserTokensExceptCurrent(Long userId, String currentToken) {
        List<RefreshToken> userTokens = refreshTokenRepository.findByUserIdAndIsRevokedFalse(userId);
        for (RefreshToken token : userTokens) {
            if (!token.getToken().equals(currentToken)) {
                token.setIsRevoked(true);
                refreshTokenRepository.save(token);
            }
        }
    }

    @Transactional
    public void cleanupExpiredTokens() {
        LocalDateTime now = LocalDateTime.now();
        refreshTokenRepository.deleteExpiredOrRevokedTokens(now);
    }

    public List<RefreshToken> getActiveUserTokens(Long userId) {
        return refreshTokenRepository.findByUserIdAndIsRevokedFalse(userId)
                .stream()
                .filter(token -> !token.isExpired())
                .toList();
    }
}
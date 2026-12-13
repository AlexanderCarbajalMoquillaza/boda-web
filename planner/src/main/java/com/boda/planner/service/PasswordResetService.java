package com.boda.planner.service;

import com.boda.planner.exception.BusinessRuleException;
import com.boda.planner.model.AppUser;
import com.boda.planner.model.PasswordResetToken;
import com.boda.planner.repository.AppUserRepository;
import com.boda.planner.repository.PasswordResetTokenRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    static final Duration TOKEN_TTL = Duration.ofMinutes(30);
    private static final Duration MIN_INTERVAL_PER_USER = Duration.ofSeconds(60);
    private static final String INVALID_LINK = "El enlace no es válido o ya expiró. Solicita uno nuevo.";

    private final SecureRandom secureRandom = new SecureRandom();
    private final AppUserRepository appUserRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public PasswordResetService(AppUserRepository appUserRepository,
                                PasswordResetTokenRepository tokenRepository,
                                PasswordEncoder passwordEncoder,
                                EmailService emailService) {
        this.appUserRepository = appUserRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    /**
     * Genera y envía un enlace de recuperación. No revela si el correo existe:
     * el controlador responde siempre el mismo mensaje.
     */
    @Transactional
    public void requestReset(String rawEmail) {
        String email = rawEmail.trim().toLowerCase(Locale.ROOT);
        AppUser user = appUserRepository.findByEmail(email)
                .or(() -> appUserRepository.findByEmail(rawEmail.trim()))
                .orElse(null);
        if (user == null) {
            log.info("Solicitud de recuperación para un correo no registrado");
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        boolean tooSoon = tokenRepository.findFirstByUserOrderByCreatedAtDesc(user)
                .map(last -> last.getCreatedAt().plus(MIN_INTERVAL_PER_USER).isAfter(now))
                .orElse(false);
        if (tooSoon) {
            log.info("Solicitud de recuperación ignorada: se pidió otra hace menos de un minuto (usuario {})", user.getId());
            return;
        }

        tokenRepository.deleteExpiredBefore(now.minusDays(1));
        tokenRepository.invalidateActiveTokens(user, now);

        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setTokenHash(sha256(rawToken));
        token.setCreatedAt(now);
        token.setExpiresAt(now.plus(TOKEN_TTL));
        tokenRepository.save(token);

        String link = baseUrl() + "/admin/restablecer?token=" + rawToken;
        emailService.sendPasswordResetAsync(user.getEmail(), user.getFullName(), link, TOKEN_TTL.toMinutes());
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        PasswordResetToken token = tokenRepository.findByTokenHash(sha256(rawToken))
                .orElseThrow(() -> new BusinessRuleException(INVALID_LINK));
        LocalDateTime now = LocalDateTime.now();
        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(now)) {
            throw new BusinessRuleException(INVALID_LINK);
        }
        if (newPassword.isBlank()) {
            throw new BusinessRuleException("La contraseña no puede estar vacía");
        }

        AppUser user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(now);
        appUserRepository.save(user);

        token.setUsedAt(now);
        tokenRepository.save(token);
        tokenRepository.invalidateActiveTokens(user, now);
        log.info("Contraseña restablecida para el usuario {}", user.getId());
    }

    private String baseUrl() {
        String url = frontendUrl == null ? "" : frontendUrl.trim();
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }

    static String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}

package com.boda.planner.service;

import com.boda.planner.model.AppUser;
import com.boda.planner.model.Wedding;
import com.boda.planner.repository.WeddingRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Correos sobre la cuenta de los novios. Destinatarios: el correo principal de la cuenta
 * y los correos adicionales que los novios agregaron en sus bodas. Nunca a invitados.
 */
@Service
public class AccountNotifier {

    private final WeddingRepository weddingRepository;
    private final EmailService emailService;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public AccountNotifier(WeddingRepository weddingRepository, EmailService emailService) {
        this.weddingRepository = weddingRepository;
        this.emailService = emailService;
    }

    /** Correos adicionales de todas las bodas del usuario, sin el correo principal y sin repetir. */
    public List<String> extraEmailsOf(AppUser user) {
        String owner = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase(Locale.ROOT);
        Set<String> extras = new LinkedHashSet<>();
        for (Wedding wedding : weddingRepository.findByOwnerUserId(user.getId())) {
            for (String email : NotificationEmails.recipients(null, wedding.getNotificationEmail())) {
                if (!email.equals(owner)) extras.add(email);
            }
        }
        return new ArrayList<>(extras);
    }

    public void notifyDeactivated(AppUser user) {
        emailService.sendAccountStatusAsync(user.getEmail(), user.getFullName(), extraEmailsOf(user),
                false, user.getDisabledReason(), loginUrl());
    }

    public void notifyReactivated(AppUser user) {
        emailService.sendAccountStatusAsync(user.getEmail(), user.getFullName(), extraEmailsOf(user),
                true, null, loginUrl());
    }

    public String loginUrl() {
        String url = frontendUrl == null ? "" : frontendUrl.trim();
        if (url.endsWith("/")) url = url.substring(0, url.length() - 1);
        return url + "/admin";
    }
}

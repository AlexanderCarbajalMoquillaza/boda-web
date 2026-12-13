package com.boda.planner.service;

import com.boda.planner.exception.BusinessRuleException;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** Normaliza y valida la lista de correos adicionales que reciben las alertas de RSVP. */
public final class NotificationEmails {

    public static final int MAX_EXTRA_EMAILS = 5;
    private static final int MAX_TOTAL_LENGTH = 255;
    private static final Pattern EMAIL = Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private NotificationEmails() {
    }

    /** Divide por coma, punto y coma o espacios; quita vacíos, duplicados y el correo de la cuenta. */
    public static List<String> parse(String raw, String ownerEmail) {
        Set<String> result = new LinkedHashSet<>();
        if (raw == null || raw.isBlank()) return new ArrayList<>();
        String owner = ownerEmail == null ? "" : ownerEmail.trim().toLowerCase(Locale.ROOT);
        for (String part : raw.split("[,;\\s]+")) {
            String email = part.trim().toLowerCase(Locale.ROOT);
            if (email.isEmpty() || email.equals(owner)) continue;
            result.add(email);
        }
        return new ArrayList<>(result);
    }

    /** Valida y devuelve el texto a guardar (o null si no hay correos adicionales). */
    public static String normalizeForStorage(String raw, String ownerEmail) {
        List<String> emails = parse(raw, ownerEmail);
        for (String email : emails) {
            if (email.length() > 160 || !EMAIL.matcher(email).matches()) {
                throw new BusinessRuleException("El correo \"" + email + "\" no tiene un formato válido");
            }
        }
        if (emails.size() > MAX_EXTRA_EMAILS) {
            throw new BusinessRuleException("Puedes agregar hasta " + MAX_EXTRA_EMAILS + " correos adicionales");
        }
        String joined = String.join(", ", emails);
        if (joined.length() > MAX_TOTAL_LENGTH) {
            throw new BusinessRuleException("La lista de correos es demasiado larga");
        }
        return joined.isEmpty() ? null : joined;
    }

    /** Correo de la cuenta + correos adicionales válidos, sin repetir. */
    public static List<String> recipients(String ownerEmail, String raw) {
        Set<String> all = new LinkedHashSet<>();
        if (ownerEmail != null && EMAIL.matcher(ownerEmail.trim()).matches()) {
            all.add(ownerEmail.trim().toLowerCase(Locale.ROOT));
        }
        for (String email : parse(raw, ownerEmail)) {
            if (EMAIL.matcher(email).matches()) all.add(email);
        }
        return new ArrayList<>(all);
    }
}

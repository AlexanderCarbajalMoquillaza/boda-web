package com.boda.planner.service;

import com.boda.planner.model.Guest;
import com.boda.planner.model.GuestGroup;
import com.boda.planner.model.Wedding;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CompletableFuture;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final ObjectMapper objectMapper;

    @Value("${app.mail.resend-api-key:}")
    private String resendApiKey;

    @Value("${app.mail.from:Boda <onboarding@resend.dev>}")
    private String resendFrom;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider, ObjectMapper objectMapper) {
        this.mailSenderProvider = mailSenderProvider;
        this.objectMapper = objectMapper;
    }

    /**
     * Envía de forma asíncrona una alerta por correo electrónico a los novios
     * informando de la confirmación de asistencia, cantidad de personas y el mensaje dedicado.
     */
    public void sendRsvpNotificationAsync(Wedding wedding, GuestGroup group, List<Guest> guests) {
        CompletableFuture.runAsync(() -> {
            try {
                sendRsvpNotification(wedding, group, guests);
            } catch (Exception e) {
                log.warn("No se pudo enviar la alerta de confirmación por correo: {}", e.getMessage());
            }
        });
    }

    private void sendRsvpNotification(Wedding wedding, GuestGroup group, List<Guest> guests) {
        // Destinatarios: siempre el correo de la cuenta de novios + los correos adicionales configurados
        String ownerEmail = wedding.getOwnerUser() != null ? wedding.getOwnerUser().getEmail() : null;
        String[] recipients = NotificationEmails.recipients(ownerEmail, wedding.getNotificationEmail()).toArray(String[]::new);

        if (recipients.length == 0) {
            log.info("Omitiendo alerta de correo: no hay correos válidos para la boda ID {}", wedding.getId());
            return;
        }

        long confirmedCount = guests.stream()
                .filter(g -> "CONFIRMED".equalsIgnoreCase(g.getAttendanceStatus()))
                .count();

        String coupleNames = wedding.getPartnerOneName() + " & " + wedding.getPartnerTwoName();
        String subject = "💌 ¡Nueva confirmación para tu boda! · " + group.getContactName();
        String htmlBody = buildHtmlAlert(wedding, coupleNames, group, guests, confirmedCount);

        deliver(coupleNames, recipients, subject, htmlBody, "confirmación");
    }

    /**
     * Envía el enlace de recuperación SOLO al correo de la cuenta: el enlace da acceso a la cuenta.
     * Nunca registra el enlace en los logs.
     */
    public void sendPasswordResetAsync(String email, String fullName, String link, long minutesValid) {
        CompletableFuture.runAsync(() -> {
            try {
                deliver("Panel de novios", new String[] { email },
                        "Restablece tu contraseña del panel de novios",
                        buildPasswordResetHtml(fullName, link, minutesValid), "recuperación de contraseña");
            } catch (Exception e) {
                log.warn("No se pudo enviar el correo de recuperación: {}", e.getMessage());
            }
        });
    }

    /**
     * Bienvenida al crear la cuenta. El enlace para crear la contraseña va solo al correo principal;
     * los correos adicionales reciben un aviso sin enlace (cualquiera con el enlace podría tomar la cuenta).
     */
    public void sendWelcomeAsync(String email, String fullName, String loginUrl, String setPasswordLink,
                                 long hoursValid, List<String> extraEmails) {
        CompletableFuture.runAsync(() -> {
            try {
                String subject = "¡Tu panel de boda está listo! 💍";
                deliver("Panel de novios", new String[] { email }, subject,
                        buildWelcomeHtml(fullName, email, loginUrl, setPasswordLink, hoursValid), "bienvenida");
                if (extraEmails != null && !extraEmails.isEmpty()) {
                    deliver("Panel de novios", extraEmails.toArray(String[]::new), subject,
                            buildWelcomeCopyHtml(fullName, email, loginUrl), "bienvenida (copia)");
                }
            } catch (Exception e) {
                log.warn("No se pudo enviar el correo de bienvenida: {}", e.getMessage());
            }
        });
    }

    /** Aviso de cuenta desactivada (con motivo) o reactivada: correo principal + correos adicionales. */
    public void sendAccountStatusAsync(String email, String fullName, List<String> extraEmails,
                                       boolean active, String reason, String loginUrl) {
        CompletableFuture.runAsync(() -> {
            try {
                List<String> all = new java.util.ArrayList<>();
                all.add(email);
                if (extraEmails != null) all.addAll(extraEmails);
                String subject = active
                        ? "Tu cuenta del panel de novios fue reactivada"
                        : "Tu cuenta del panel de novios fue desactivada";
                deliver("Panel de novios", all.toArray(String[]::new), subject,
                        buildAccountStatusHtml(fullName, email, active, reason, loginUrl),
                        active ? "cuenta reactivada" : "cuenta desactivada");
            } catch (Exception e) {
                log.warn("No se pudo enviar el aviso de estado de cuenta: {}", e.getMessage());
            }
        });
    }

    /** Resend primero; si falla (p. ej. remitente de prueba), SMTP si está configurado. */
    private void deliver(String displayName, String[] recipients, String subject, String html, String kind) {
        if (resendApiKey != null && !resendApiKey.isBlank() && sendViaResend(displayName, recipients, subject, html)) {
            return;
        }
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender != null && mailHost != null && !mailHost.isBlank() && mailUsername != null && !mailUsername.isBlank() && mailPassword != null && !mailPassword.isBlank()) {
            sendViaSmtp(mailSender, displayName, recipients, subject, html);
            return;
        }
        log.warn("No se envió el correo de {}: configura RESEND_API_KEY o SMTP en el servidor.", kind);
    }

    private String buildWelcomeCopyHtml(String fullName, String email, String loginUrl) {
        return """
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"></head>
            <body style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f1ea;padding:25px 15px;margin:0;color:#2c2c2c;">
              <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%%" style="max-width:540px;background:#ffffff;border-radius:16px;border:1px solid #e7e2d8;margin:0 auto;overflow:hidden;">
                <tr><td style="background:#243328;padding:28px 24px;text-align:center;color:#ffffff;">
                  <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#d8cbb6;">Panel de los novios</p>
                  <h1 style="margin:0;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#ffffff;">¡Bienvenidos, %s!</h1>
                </td></tr>
                <tr><td style="padding:28px;">
                  <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Su cuenta para gestionar la invitación de su boda está lista. Recibes esta copia porque estás en la lista de correos de los novios.</p>
                  <div style="margin:0 0 22px;padding:14px 16px;border-radius:12px;background:#f9f8f5;border:1px solid #eee9e0;">
                    <p style="margin:0;font-size:13px;color:#777;">Usuario de la cuenta:</p>
                    <p style="margin:4px 0 0;font-size:16px;font-weight:bold;color:#1e293b;">%s</p>
                  </div>
                  <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">Por seguridad, el enlace para crear la contraseña se envió solo a ese correo.</p>
                  <p style="margin:0;text-align:center;font-size:13px;"><a href="%s" style="color:#457368;">Ir al panel de novios</a></p>
                </td></tr>
              </table>
            </body></html>
        """.formatted(escapeHtml(fullName == null ? "" : fullName), escapeHtml(email), escapeHtml(loginUrl));
    }

    private String buildAccountStatusHtml(String fullName, String email, boolean active, String reason, String loginUrl) {
        String title = active ? "Tu cuenta está activa otra vez" : "Tu cuenta fue desactivada";
        String body = active
                ? "El administrador de la plataforma reactivó la cuenta <strong>%s</strong>. Ya pueden volver a entrar al panel de novios con su contraseña de siempre.".formatted(escapeHtml(email))
                : "El administrador de la plataforma desactivó la cuenta <strong>%s</strong>. Mientras esté desactivada no se podrá entrar al panel de novios.".formatted(escapeHtml(email));
        String reasonBlock = (!active && reason != null && !reason.isBlank())
                ? """
                  <div style="margin:0 0 20px;background:#faf6f0;border-left:4px solid #b79a62;padding:14px 18px;border-radius:0 12px 12px 0;">
                    <p style="margin:0 0 4px;font-size:11px;font-weight:bold;color:#b79a62;text-transform:uppercase;letter-spacing:1px;">Motivo</p>
                    <p style="margin:0;font-size:15px;line-height:1.5;">%s</p>
                  </div>
                  """.formatted(escapeHtml(reason.trim()))
                : "";
        String action = active
                ? "<p style=\"margin:0 0 8px;text-align:center;\"><a href=\"%s\" style=\"display:inline-block;padding:14px 28px;border-radius:999px;background:#457368;color:#ffffff;text-decoration:none;font-weight:bold;\">Ir al panel de novios</a></p>".formatted(escapeHtml(loginUrl))
                : "<p style=\"margin:0;font-size:14px;line-height:1.6;color:#555;\">Si crees que es un error, responde a este correo o escríbele al administrador de la plataforma.</p>";
        return """
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"></head>
            <body style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f1ea;padding:25px 15px;margin:0;color:#2c2c2c;">
              <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%%" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e7e2d8;margin:0 auto;">
                <tr><td style="padding:32px 28px;">
                  <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#457368;">Panel de los novios</p>
                  <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:24px;">%s</h1>
                  <p style="margin:0 0 6px;font-size:15px;">Hola, %s:</p>
                  <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">%s</p>
                  %s
                  %s
                </td></tr>
              </table>
            </body></html>
        """.formatted(title, escapeHtml(fullName == null ? "" : fullName), body, reasonBlock, action);
    }

    private String buildWelcomeHtml(String fullName, String email, String loginUrl, String setPasswordLink, long hoursValid) {
        String safeSetLink = escapeHtml(setPasswordLink);
        return """
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"></head>
            <body style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f1ea;padding:25px 15px;margin:0;color:#2c2c2c;">
              <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%%" style="max-width:540px;background:#ffffff;border-radius:16px;border:1px solid #e7e2d8;margin:0 auto;overflow:hidden;">
                <tr><td style="background:#243328;padding:28px 24px;text-align:center;color:#ffffff;">
                  <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#d8cbb6;">Panel de los novios</p>
                  <h1 style="margin:0;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#ffffff;">¡Bienvenidos, %s!</h1>
                </td></tr>
                <tr><td style="padding:28px;">
                  <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Ya tienen su cuenta para crear y gestionar la invitación de su boda: contenido, invitados, confirmaciones y mesas.</p>
                  <div style="margin:0 0 22px;padding:14px 16px;border-radius:12px;background:#f9f8f5;border:1px solid #eee9e0;">
                    <p style="margin:0;font-size:13px;color:#777;">Su usuario es:</p>
                    <p style="margin:4px 0 0;font-size:16px;font-weight:bold;color:#1e293b;">%s</p>
                  </div>
                  <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">Para empezar, creen su propia contraseña con el botón. El enlace vale %d horas y solo se puede usar una vez.</p>
                  <p style="margin:0 0 14px;text-align:center;"><a href="%s" style="display:inline-block;padding:14px 28px;border-radius:999px;background:#457368;color:#ffffff;text-decoration:none;font-weight:bold;">Crear mi contraseña</a></p>
                  <p style="margin:0 0 24px;text-align:center;font-size:13px;"><a href="%s" style="color:#457368;">Ir al panel de novios</a></p>
                  <p style="margin:0 0 8px;font-size:12px;color:#666;">Si el botón no funciona, copien este enlace en su navegador:</p>
                  <p style="margin:0 0 20px;font-size:12px;color:#457368;word-break:break-all;">%s</p>
                  <p style="margin:0;font-size:12px;color:#888;">Si el enlace expiró, usen "¿Olvidaste tu contraseña?" en la pantalla de inicio de sesión.</p>
                </td></tr>
              </table>
            </body></html>
        """.formatted(escapeHtml(fullName == null ? "" : fullName), escapeHtml(email), hoursValid, safeSetLink, escapeHtml(loginUrl), safeSetLink);
    }

    private String buildPasswordResetHtml(String fullName, String link, long minutesValid) {
        String safeLink = escapeHtml(link);
        return """
            <!DOCTYPE html>
            <html><head><meta charset="utf-8"></head>
            <body style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background:#f4f1ea;padding:25px 15px;margin:0;color:#2c2c2c;">
              <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%%" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #e7e2d8;margin:0 auto;">
                <tr><td style="padding:32px 28px;">
                  <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#457368;">Panel de los novios</p>
                  <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:normal;font-size:24px;">Hola, %s</h1>
                  <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">Recibimos una solicitud para restablecer tu contraseña. Pulsa el botón para crear una nueva. El enlace vale %d minutos y solo se puede usar una vez.</p>
                  <p style="margin:0 0 24px;text-align:center;"><a href="%s" style="display:inline-block;padding:14px 28px;border-radius:999px;background:#457368;color:#ffffff;text-decoration:none;font-weight:bold;">Crear nueva contraseña</a></p>
                  <p style="margin:0 0 8px;font-size:13px;color:#666;">Si el botón no funciona, copia este enlace en tu navegador:</p>
                  <p style="margin:0 0 24px;font-size:12px;color:#457368;word-break:break-all;">%s</p>
                  <p style="margin:0;font-size:13px;color:#888;">Si no pediste este cambio, ignora este correo: tu contraseña seguirá igual.</p>
                </td></tr>
              </table>
            </body></html>
        """.formatted(escapeHtml(fullName == null ? "" : fullName), minutesValid, safeLink, safeLink);
    }

    private boolean sendViaResend(String coupleNames, String[] recipients, String subject, String htmlBody) {
        try {
            HttpClient client = HttpClient.newHttpClient();
            Map<String, Object> payload = new LinkedHashMap<>();
            String from = (resendFrom != null && !resendFrom.isBlank()) ? resendFrom : "Boda <onboarding@resend.dev>";
            payload.put("from", from);
            payload.put("to", recipients);
            payload.put("subject", subject);
            payload.put("html", htmlBody);

            String jsonPayload = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header("Authorization", "Bearer " + resendApiKey.trim())
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonPayload, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("Correo \"{}\" enviado vía Resend a: {}", subject, Arrays.toString(recipients));
                return true;
            } else {
                log.error("Error al enviar correo vía Resend API (HTTP {}): {}", response.statusCode(), response.body());
                return false;
            }
        } catch (Exception e) {
            log.error("Fallo al enviar correo vía Resend: {}", e.getMessage(), e);
            return false;
        }
    }

    private void sendViaSmtp(JavaMailSender mailSender, String coupleNames, String[] recipients, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            String sender = (mailUsername != null && !mailUsername.isBlank()) ? mailUsername : "notificaciones@bodas.app";
            helper.setFrom(sender, coupleNames.startsWith("Panel") ? coupleNames : "Boda " + coupleNames);
            helper.setTo(recipients);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            mailSender.send(message);
            log.info("Correo \"{}\" enviado vía SMTP a: {}", subject, Arrays.toString(recipients));
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().toLowerCase().contains("authentication failed")) {
                log.error("Error de autenticación SMTP: Las credenciales fueron rechazadas. Si usas Gmail (smtp.gmail.com), recuerda usar una Contraseña de Aplicación de 16 caracteres generada en https://myaccount.google.com/apppasswords en SPRING_MAIL_PASSWORD, no tu contraseña normal de Google.");
            } else {
                log.error("Error al enviar el correo por SMTP: {}", e.getMessage(), e);
            }
        }
    }

    private String buildHtmlAlert(Wedding wedding, String coupleNames, GuestGroup group, List<Guest> guests, long confirmedCount) {
        StringBuilder guestRows = new StringBuilder();
        for (Guest g : guests) {
            boolean isConfirmed = "CONFIRMED".equalsIgnoreCase(g.getAttendanceStatus());
            String statusBadge = isConfirmed
                    ? "<span style=\"display:inline-block;padding:3px 10px;border-radius:12px;background:#eaf5ea;color:#1b6329;font-weight:bold;font-size:12px;\">✓ Asiste</span>"
                    : "<span style=\"display:inline-block;padding:3px 10px;border-radius:12px;background:#fdeeed;color:#b91c1c;font-weight:bold;font-size:12px;\">✕ No asiste</span>";

            String extraInfo = "";
            if (g.getMenuOption() != null && !g.getMenuOption().isBlank()) {
                extraInfo += " · Menú: " + escapeHtml(g.getMenuOption());
            }
            if (g.getAllergies() != null && !g.getAllergies().isBlank()) {
                extraInfo += " · Alergias: " + escapeHtml(g.getAllergies());
            }

            guestRows.append("<li style=\"margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #f0eee8;\">")
                    .append("<strong>").append(escapeHtml(g.getFullName())).append("</strong> ")
                    .append(statusBadge)
                    .append("<div style=\"font-size:12px;color:#666;margin-top:2px;\">").append(extraInfo).append("</div>")
                    .append("</li>");
        }

        String messageBlock = "";
        if (group.getMessage() != null && !group.getMessage().trim().isBlank()) {
            messageBlock = """
                <div style="margin:25px 0;background:#faf6f0;border-left:4px solid #b79a62;padding:16px 20px;border-radius:0 12px 12px 0;">
                    <p style="margin:0 0 6px 0;font-size:11px;font-weight:bold;color:#b79a62;text-transform:uppercase;letter-spacing:1px;">💌 Mensaje para los novios:</p>
                    <p style="margin:0;font-size:15px;color:#2c2c2c;font-style:italic;line-height:1.5;">&ldquo;%s&rdquo;</p>
                </div>
            """.formatted(escapeHtml(group.getMessage().trim()));
        }

        return """
            <!DOCTYPE html>
            <html>
            <head><meta charset="utf-8"></head>
            <body style="font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;background-color:#f4f1ea;padding:25px 15px;margin:0;color:#2c2c2c;">
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%%" style="max-width:580px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.06);margin:0 auto;border:1px solid #e7e2d8;">
                    <tr>
                        <td style="background:#243328;padding:32px 24px;text-align:center;color:#ffffff;">
                            <p style="margin:0 0 6px 0;font-size:12px;text-transform:uppercase;letter-spacing:2px;color:#d8cbb6;">Nuestra Boda</p>
                            <h1 style="margin:0;font-size:26px;font-family:Georgia,serif;font-weight:normal;color:#ffffff;letter-spacing:1px;">%s</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px 24px;">
                            <div style="background:#f9f8f5;border-radius:12px;padding:16px 20px;margin-bottom:24px;border:1px solid #eee9e0;">
                                <p style="margin:0;font-size:14px;color:#777;">Grupo Familiar / Invitado:</p>
                                <p style="margin:4px 0 0 0;font-size:18px;font-weight:bold;color:#1e293b;">%s</p>
                                <div style="margin-top:12px;display:flex;gap:12px;font-size:13px;color:#555;">
                                    <span><strong>Confirmados:</strong> %d de %d pase(s)</span>
                                </div>
                            </div>

                            %s

                            <h3 style="font-size:15px;color:#1e293b;margin:20px 0 12px 0;border-bottom:1px solid #e5e5e5;padding-bottom:6px;">Detalle de Asistentes:</h3>
                            <ul style="list-style:none;padding:0;margin:0;">
                                %s
                            </ul>

                            <div style="margin-top:30px;padding-top:20px;border-top:1px solid #f0eee8;text-align:center;color:#888;font-size:12px;">
                                <p style="margin:0;">Este correo es una notificación automática del sistema de gestión de tu boda.</p>
                            </div>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        """.formatted(
                escapeHtml(coupleNames),
                escapeHtml(group.getContactName()),
                confirmedCount,
                group.getMaxGuestsAllowed(),
                messageBlock,
                guestRows.toString()
        );
    }

    private String escapeHtml(String text) {
        if (text == null) return "";
        return text.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}

package com.boda.planner.controller;

import com.boda.planner.dto.CreateUserRequest;
import com.boda.planner.dto.DeactivateUserRequest;
import com.boda.planner.exception.BusinessRuleException;
import com.boda.planner.exception.ResourceNotFoundException;
import com.boda.planner.model.AppUser;
import com.boda.planner.repository.AppUserRepository;
import com.boda.planner.repository.WeddingRepository;
import com.boda.planner.service.PasswordResetService;
import jakarta.validation.Valid;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AppUserRepository userRepository;
    private final WeddingRepository weddingRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetService passwordResetService;
    private final com.boda.planner.service.AccountNotifier accountNotifier;

    public AdminController(
            AppUserRepository userRepository,
            WeddingRepository weddingRepository,
            PasswordEncoder passwordEncoder,
            PasswordResetService passwordResetService,
            com.boda.planner.service.AccountNotifier accountNotifier
    ) {
        this.userRepository = userRepository;
        this.weddingRepository = weddingRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordResetService = passwordResetService;
        this.accountNotifier = accountNotifier;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(Authentication authentication) {
        requireAdmin(authentication);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("users", userRepository.findAll().stream()
                .sorted(java.util.Comparator.comparing(AppUser::getId))
                .map(this::toUserSummary)
                .toList());
        response.put("weddings", weddingRepository.findAll().stream().map(wedding -> Map.of(
                "id", wedding.getId(), "title", wedding.getTitle(), "slug", wedding.getInvitationSlug(),
                "ownerEmail", wedding.getOwnerUser().getEmail(), "public", Boolean.TRUE.equals(wedding.getInvitationPublic()))).toList());
        response.put("userCount", userRepository.count());
        response.put("weddingCount", weddingRepository.count());
        return response;
    }

    @PostMapping("/users")
    public Map<String, Object> createUser(@Valid @RequestBody CreateUserRequest request, Authentication authentication) {
        requireAdmin(authentication);
        String normalizedEmail = request.getEmail().toLowerCase().trim();
        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new BusinessRuleException("Ya existe una cuenta registrada con el correo " + normalizedEmail);
        }

        AppUser user = new AppUser();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        String initialPassword = request.getPassword() == null ? "" : request.getPassword();
        if (initialPassword.isBlank()) {
            // Contraseña aleatoria imposible de adivinar: los novios definen la suya con el enlace del correo.
            byte[] random = new byte[32];
            new java.security.SecureRandom().nextBytes(random);
            initialPassword = java.util.Base64.getUrlEncoder().withoutPadding().encodeToString(random);
        } else if (initialPassword.length() < 8) {
            throw new BusinessRuleException("La contraseña inicial debe tener al menos 8 caracteres");
        }
        user.setPasswordHash(passwordEncoder.encode(initialPassword));
        user.setRole(request.getRole() != null && !request.getRole().isBlank() ? request.getRole() : "COUPLE");

        user.setCreatedAt(java.time.LocalDateTime.now());
        user.setActive(true);
        AppUser saved = userRepository.save(user);
        if (!"ADMIN".equalsIgnoreCase(saved.getRole())) {
            passwordResetService.sendWelcome(saved);
        }

        return Map.of(
                "id", saved.getId(),
                "fullName", saved.getFullName(),
                "email", saved.getEmail(),
                "role", saved.getRole()
        );
    }

    @DeleteMapping("/users/{id}")
    public Map<String, String> deleteUser(@PathVariable Long id, Authentication authentication) {
        requireAdmin(authentication);
        AppUser user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if ("ADMIN".equalsIgnoreCase(user.getRole()) && user.getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new BusinessRuleException("No puedes eliminar tu propia cuenta de administrador");
        }

        java.util.List<com.boda.planner.model.Wedding> ownedWeddings = weddingRepository.findByOwnerUserId(user.getId());
        if (!ownedWeddings.isEmpty()) {
            String titles = ownedWeddings.stream()
                    .map(w -> "«" + w.getTitle() + "»")
                    .collect(java.util.stream.Collectors.joining(", "));
            throw new BusinessRuleException("No se puede eliminar la cuenta de " + user.getFullName()
                    + " porque tiene " + (ownedWeddings.size() == 1 ? "la boda " : "las bodas ") + titles
                    + " con sus invitados y confirmaciones. Si ya no debe usarla, desactívala: no se pierde nada y puedes reactivarla cuando quieras.");
        }

        passwordResetService.deleteTokensOf(user);
        userRepository.delete(user);
        return Map.of("message", "Usuario eliminado correctamente");
    }

    @PostMapping("/users/{id}/deactivate")
    public Map<String, Object> deactivateUser(@PathVariable Long id, @Valid @RequestBody DeactivateUserRequest request, Authentication authentication) {
        requireAdmin(authentication);
        AppUser user = findManageableUser(id, authentication, "desactivar");
        if (!user.isActive()) {
            throw new BusinessRuleException("La cuenta ya está desactivada");
        }
        user.setActive(false);
        user.setDisabledReason(request.getReason().trim());
        user.setDisabledAt(java.time.LocalDateTime.now());
        user.setUpdatedAt(java.time.LocalDateTime.now());
        AppUser saved = userRepository.save(user);
        accountNotifier.notifyDeactivated(saved);
        return toUserSummary(saved);
    }

    @PostMapping("/users/{id}/reactivate")
    public Map<String, Object> reactivateUser(@PathVariable Long id, Authentication authentication) {
        requireAdmin(authentication);
        AppUser user = findManageableUser(id, authentication, "reactivar");
        if (user.isActive()) {
            throw new BusinessRuleException("La cuenta ya está activa");
        }
        user.setActive(true);
        user.setDisabledReason(null);
        user.setDisabledAt(null);
        user.setUpdatedAt(java.time.LocalDateTime.now());
        AppUser saved = userRepository.save(user);
        accountNotifier.notifyReactivated(saved);
        return toUserSummary(saved);
    }

    @PostMapping("/users/{id}/resend-welcome")
    public Map<String, String> resendWelcome(@PathVariable Long id, Authentication authentication) {
        requireAdmin(authentication);
        AppUser user = findManageableUser(id, authentication, "reenviar la bienvenida a");
        if (!user.isActive()) {
            throw new BusinessRuleException("Reactiva la cuenta antes de reenviar el correo de bienvenida");
        }
        passwordResetService.sendWelcome(user);
        return Map.of("message", "Enviamos de nuevo el correo de bienvenida a " + user.getEmail() + ". El enlace anterior dejó de funcionar.");
    }

    private AppUser findManageableUser(Long id, Authentication authentication, String action) {
        AppUser user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new BusinessRuleException("No se puede " + action + " una cuenta de administrador desde aquí");
        }
        return user;
    }

    private Map<String, Object> toUserSummary(AppUser user) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("id", user.getId());
        summary.put("fullName", user.getFullName());
        summary.put("email", user.getEmail());
        summary.put("role", user.getRole());
        summary.put("active", user.isActive());
        summary.put("disabledReason", user.getDisabledReason());
        summary.put("disabledAt", user.getDisabledAt());
        summary.put("lastLoginAt", user.getLastLoginAt());
        summary.put("createdAt", user.getCreatedAt());
        summary.put("weddings", weddingRepository.findByOwnerUserId(user.getId()).stream()
                .map(wedding -> Map.of("id", wedding.getId(), "title", wedding.getTitle(), "slug", wedding.getInvitationSlug()))
                .toList());
        return summary;
    }

    private void requireAdmin(Authentication authentication) {
        if (authentication == null || authentication.getAuthorities().stream().noneMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()))) {
            throw new AccessDeniedException("Se requiere una cuenta de administrador");
        }
    }
}

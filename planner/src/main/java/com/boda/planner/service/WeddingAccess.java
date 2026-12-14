package com.boda.planner.service;

import com.boda.planner.model.Wedding;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Regla única de acceso a una boda: su dueño o un administrador. */
public final class WeddingAccess {

    private WeddingAccess() {
    }

    public static boolean isCurrentUserAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    public static void verifyCanManage(Wedding wedding, String email) {
        boolean isOwner = wedding.getOwnerUser() != null && email != null
                && wedding.getOwnerUser().getEmail().equalsIgnoreCase(email);
        if (!isOwner && !isCurrentUserAdmin()) {
            throw new AccessDeniedException("No tienes permiso para gestionar esta boda");
        }
    }
}

package com.boda.planner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class DeactivateUserRequest {

    @NotBlank(message = "Indica el motivo de la desactivación")
    @Size(min = 3, max = 255, message = "El motivo debe tener entre 3 y 255 caracteres")
    private String reason;

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}

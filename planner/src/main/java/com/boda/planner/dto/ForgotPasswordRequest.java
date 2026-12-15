package com.boda.planner.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ForgotPasswordRequest {

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo debe tener un formato válido")
    @Size(max = 160, message = "El correo es demasiado largo")
    private String email;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}

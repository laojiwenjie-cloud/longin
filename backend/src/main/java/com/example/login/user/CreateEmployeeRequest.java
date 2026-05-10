package com.example.login.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateEmployeeRequest(
    @NotBlank
    @Size(min = 3, max = 32)
    @Pattern(regexp = "^[a-zA-Z0-9._-]+$", message = "username may only contain letters, numbers, dot, underscore, or dash")
    String username,

    @NotBlank
    @Size(min = 2, max = 40)
    String displayName,

    @NotBlank
    @Size(min = 8, max = 72)
    String password) {
}

package com.example.login.user;

public record AppUser(
    Long id,
    String username,
    String displayName,
    String passwordHash,
    String role,
    boolean enabled) {
}

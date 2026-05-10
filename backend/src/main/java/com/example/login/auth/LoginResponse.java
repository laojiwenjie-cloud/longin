package com.example.login.auth;

import com.example.login.user.UserResponse;

public record LoginResponse(String token, UserResponse user) {
}

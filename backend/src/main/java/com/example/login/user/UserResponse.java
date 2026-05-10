package com.example.login.user;

public record UserResponse(Long id, String username, String displayName, String role) {

  public static UserResponse from(AppUser user) {
    return new UserResponse(user.id(), user.username(), user.displayName(), user.role());
  }
}

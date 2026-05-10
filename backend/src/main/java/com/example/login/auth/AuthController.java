package com.example.login.auth;

import com.example.login.user.AppUser;
import com.example.login.user.UserRepository;
import com.example.login.user.UserResponse;
import jakarta.validation.Valid;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthController(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      JwtService jwtService) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  @PostMapping("/employee/login")
  public LoginResponse employeeLogin(@Valid @RequestBody LoginRequest request) {
    return login(request, "EMPLOYEE");
  }

  @PostMapping("/admin/login")
  public LoginResponse adminLogin(@Valid @RequestBody LoginRequest request) {
    return login(request, "ADMIN");
  }

  @GetMapping("/me")
  public UserResponse me(Authentication authentication) {
    return UserResponse.from((AppUser) authentication.getPrincipal());
  }

  private LoginResponse login(LoginRequest request, String requiredRole) {
    AppUser user = userRepository.findByUsername(request.username())
        .filter(AppUser::enabled)
        .filter(candidate -> requiredRole.equals(candidate.role()))
        .filter(candidate -> passwordEncoder.matches(request.password(), candidate.passwordHash()))
        .orElseThrow(() -> new BadCredentialsException("用户名或密码错误"));

    return new LoginResponse(jwtService.createToken(user), UserResponse.from(user));
  }
}

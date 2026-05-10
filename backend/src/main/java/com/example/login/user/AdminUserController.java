package com.example.login.user;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/employees")
public class AdminUserController {

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;

  public AdminUserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
  }

  @GetMapping
  public List<UserResponse> listEmployees() {
    return userRepository.findEmployees().stream().map(UserResponse::from).toList();
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse createEmployee(@Valid @RequestBody CreateEmployeeRequest request) {
    try {
      AppUser user = userRepository.createUser(
          request.username(),
          request.displayName(),
          passwordEncoder.encode(request.password()),
          "EMPLOYEE");
      return UserResponse.from(user);
    } catch (DuplicateKeyException ex) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "账号已存在");
    }
  }
}

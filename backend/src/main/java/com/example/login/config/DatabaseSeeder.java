package com.example.login.config;

import com.example.login.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements ApplicationRunner {

  private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final String adminUsername;
  private final String adminPassword;
  private final String adminDisplayName;

  public DatabaseSeeder(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      @Value("${app.seed.admin.username}") String adminUsername,
      @Value("${app.seed.admin.password}") String adminPassword,
      @Value("${app.seed.admin.display-name}") String adminDisplayName) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.adminUsername = adminUsername;
    this.adminPassword = adminPassword;
    this.adminDisplayName = adminDisplayName;
  }

  @Override
  public void run(ApplicationArguments args) {
    if (!userRepository.existsByUsername(adminUsername)) {
      userRepository.createUser(
          adminUsername,
          adminDisplayName,
          passwordEncoder.encode(adminPassword),
          "ADMIN");
      log.info("Seeded default admin account: {}", adminUsername);
    }
  }
}

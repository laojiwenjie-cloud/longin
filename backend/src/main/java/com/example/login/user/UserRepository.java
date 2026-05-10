package com.example.login.user;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

  private final JdbcTemplate jdbcTemplate;

  public UserRepository(JdbcTemplate jdbcTemplate) {
    this.jdbcTemplate = jdbcTemplate;
  }

  public Optional<AppUser> findByUsername(String username) {
    List<AppUser> users = jdbcTemplate.query(
        "SELECT id, username, display_name, password_hash, role, enabled FROM users WHERE username = ?",
        this::mapUser,
        normalize(username));
    return users.stream().findFirst();
  }

  public List<AppUser> findEmployees() {
    return jdbcTemplate.query(
        "SELECT id, username, display_name, password_hash, role, enabled FROM users WHERE role = 'EMPLOYEE' ORDER BY id DESC",
        this::mapUser);
  }

  public AppUser createUser(String username, String displayName, String passwordHash, String role) {
    try {
      jdbcTemplate.update(
          "INSERT INTO users (username, display_name, password_hash, role, enabled) VALUES (?, ?, ?, ?, 1)",
          normalize(username),
          displayName.trim(),
          passwordHash,
          role);
    } catch (DuplicateKeyException ex) {
      throw ex;
    }
    return findByUsername(username).orElseThrow();
  }

  public boolean existsByUsername(String username) {
    Integer count = jdbcTemplate.queryForObject(
        "SELECT COUNT(1) FROM users WHERE username = ?",
        Integer.class,
        normalize(username));
    return count != null && count > 0;
  }

  private AppUser mapUser(ResultSet rs, int rowNum) throws SQLException {
    return new AppUser(
        rs.getLong("id"),
        rs.getString("username"),
        rs.getString("display_name"),
        rs.getString("password_hash"),
        rs.getString("role"),
        rs.getInt("enabled") == 1);
  }

  private String normalize(String username) {
    return username.trim().toLowerCase();
  }
}

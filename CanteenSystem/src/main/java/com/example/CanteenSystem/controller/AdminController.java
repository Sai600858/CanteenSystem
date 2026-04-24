package com.example.CanteenSystem.controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.CanteenSystem.model.User;
import com.example.CanteenSystem.repository.UserRepository;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/users/pending")
    public ResponseEntity<List<Map<String, Object>>> getPendingUsers() {
        // Find users that are PENDING but have verified their email
        List<User> pendingUsers = userRepository.findByStatusAndEmailVerifiedTrue("PENDING");
        
        List<Map<String, Object>> response = pendingUsers.stream().map(u -> {
            Map<String, Object> map = new java.util.LinkedHashMap<>();
            map.put("id", u.getId());
            map.put("username", u.getUsername());
            map.put("email", u.getEmail());
            map.put("role", u.getRole());
            map.put("department", u.getDepartment() != null ? u.getDepartment().getName() : "N/A");
            return map;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(response);
    }

    @PutMapping("/users/{id}/approve")
    public ResponseEntity<?> approveUser(@PathVariable Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }
        
        user.setStatus("ACTIVE");
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of("message", "User approved successfully"));
    }

    @PutMapping("/users/{id}/reject")
    public ResponseEntity<?> rejectUser(@PathVariable Long id) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }
        
        user.setStatus("REJECTED");
        userRepository.save(user);
        
        return ResponseEntity.ok(Map.of("message", "User rejected successfully"));
    }
}

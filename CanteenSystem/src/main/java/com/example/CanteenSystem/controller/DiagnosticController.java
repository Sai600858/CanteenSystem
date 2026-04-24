package com.example.CanteenSystem.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/diagnostic")
public class DiagnosticController {

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Backend is running and responding");
    }
    
    @GetMapping("/version")
    public ResponseEntity<String> version() {
        return ResponseEntity.ok("Version: 1.0.0");
    }
}


package com.example.CanteenSystem.dto;

public class AuthResponse {
    private String token;
    private String role;
    private String username;
    private Long departmentId;
    private String departmentName;

    public AuthResponse(String token, String role, String username, Long departmentId, String departmentName) {
        this.token = token;
        this.role = role;
        this.username = username;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
}

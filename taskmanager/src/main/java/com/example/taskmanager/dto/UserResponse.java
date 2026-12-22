package com.example.taskmanager.dto;

import com.example.taskmanager.entity.Role;

public record UserResponse(
    Long id,
    String username,
    String email,
    Role role
) {
}
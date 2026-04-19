package com.yourorder.dto;

import com.yourorder.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Full user profile response.
 * Used for /me endpoint and admin user management.
 * Password is NEVER included — not even hashed.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {

    private String id;
    private String name;
    private String email;
    private User.Role role;
    private String restaurantId; 
    private boolean isVerified;
    private Instant createdAt;
}
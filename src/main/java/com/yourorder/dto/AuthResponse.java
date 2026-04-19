package com.yourorder.dto;

import com.yourorder.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Returned on successful login or registration.
 * Includes the JWT and a lightweight user summary —
 * avoids a second /me round-trip on the frontend.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    private String accessToken;

    @Builder.Default
    private String tokenType = "Bearer";

    private long expiresIn;      // Milliseconds from now

    private UserSummary user;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UserSummary {
        private String id;
        private String name;
        private String email;
        private User.Role role;
        private String  restaurantId; 
        private boolean isVerified;
    }
}
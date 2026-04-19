package com.yourorder.dto;

import com.yourorder.model.User;
import jakarta.validation.constraints.*;
import lombok.Data;

/**
 * Separate from AuthRequest intentionally.
 * Login needs only email + password.
 * Registration needs name, role confirmation, and stricter password rules.
 */
@Data
public class RegisterRequest {

    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 80, message = "Name must be between 2 and 80 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Must be a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$",
        message = "Password must contain at least one uppercase letter, one lowercase letter, and one digit"
    )
    private String password;

    /**
     * Only CUSTOMER or RESTAURANT_OWNER allowed at self-registration.
     * ADMIN role is assigned manually — never via public API.
     */
    private User.Role role = User.Role.CUSTOMER;
}
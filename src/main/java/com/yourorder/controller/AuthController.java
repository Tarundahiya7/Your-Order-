package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    /**
     * POST /api/v1/auth/register
     * Creates a new CUSTOMER or OWNER account.
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(userService.register(request));
    }

    /**
     * POST /api/v1/auth/login
     * Authenticates an existing user and returns a JWT.
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(userService.login(request));
    }

    /**
     * POST /api/v1/auth/guest
     * Issues a short-lived guest JWT. No body required.
     * Called immediately when a customer scans the QR code.
     */
    @PostMapping("/guest")
    public ResponseEntity<AuthResponse> guestLogin() {
        return ResponseEntity.ok(userService.guestLogin());
    }

    /**
     * GET /api/v1/auth/me
     * Returns the profile of the currently authenticated user.
     * Requires a valid JWT (not available for guest tokens).
     */
    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getProfile(userDetails.getUsername()));
    }
}
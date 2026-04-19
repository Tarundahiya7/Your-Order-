package com.yourorder.service;

import com.yourorder.dto.*;
import com.yourorder.exception.DuplicateResourceException;
import com.yourorder.exception.ResourceNotFoundException;
import com.yourorder.model.User;
import com.yourorder.repository.UserRepository;
import com.yourorder.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtService jwtService;
        private final AuthenticationManager authenticationManager;

        // ── Register ─────────────────────────────────────────────────────────────

        public AuthResponse register(RegisterRequest request) {
                if (userRepository.existsByEmail(request.getEmail())) {
                        throw new DuplicateResourceException(
                                        "An account with email '" + request.getEmail() + "' already exists");
                }

                // Guard: ADMIN role cannot be self-assigned via public registration
                User.Role safeRole = request.getRole() == User.Role.ADMIN
                                ? User.Role.CUSTOMER
                                : request.getRole();

                User user = User.builder()
                                .name(request.getName())
                                .email(request.getEmail().toLowerCase().trim())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .role(safeRole)
                                .isVerified(false)
                                .build();

                User savedUser = userRepository.save(user);
                log.info("New user registered: id={}, role={}", savedUser.getId(), savedUser.getRole());

                String token = generateTokenForUser(savedUser);
                return buildAuthResponse(token, savedUser);
        }

        // ── Login ────────────────────────────────────────────────────────────────

        public AuthResponse login(AuthRequest request) {
                try {
                        // Delegates to DaoAuthenticationProvider → BCrypt verify
                        authenticationManager.authenticate(
                                        new UsernamePasswordAuthenticationToken(
                                                        request.getEmail(),
                                                        request.getPassword()));
                } catch (AuthenticationException e) {
                        // Intentionally vague — don't leak whether email exists
                        throw new BadCredentialsException("Invalid email or password");
                }

                User user = userRepository.findByEmail(request.getEmail())
                                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

                String token = generateTokenForUser(user);
                log.info("User logged in: id={}", user.getId());
                return buildAuthResponse(token, user);
        }

        // ── Guest Login ──────────────────────────────────────────────────────────

        /**
         * Issues a short-lived JWT for unauthenticated customers.
         * Guest tokens carry role=CUSTOMER and a random guestId.
         * They can place orders but cannot access order history or account features.
         */
        public AuthResponse guestLogin() {
                String guestId = "guest_" + UUID.randomUUID();

                String token = jwtService.generateToken(guestId, Map.of(
                                "role", "ROLE_CUSTOMER",
                                "isGuest", true));

                AuthResponse.UserSummary guestSummary = AuthResponse.UserSummary.builder()
                                .id(guestId)
                                .name("Guest")
                                .email(null)
                                .role(User.Role.CUSTOMER)
                                .isVerified(false)
                                .build();

                return AuthResponse.builder()
                                .accessToken(token)
                                .tokenType("Bearer")
                                .expiresIn(jwtService.getExpirationMs())
                                .user(guestSummary)
                                .build();
        }

        // ── Profile ──────────────────────────────────────────────────────────────

        public UserResponse getProfile(String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
                return toUserResponse(user);
        }

        // ── Private Helpers ──────────────────────────────────────────────────────

        private String generateTokenForUser(User user) {
                Map<String, Object> claims = new HashMap<>();
                claims.put("userId", user.getId());
                claims.put("role", "ROLE_" + user.getRole().name());
                claims.put("restaurantId", user.getRestaurantId() != null
                                ? user.getRestaurantId()
                                : "");
                return jwtService.generateToken(user.getEmail(), claims);
        }

        private AuthResponse buildAuthResponse(String token, User user) {
                return AuthResponse.builder()
                                .accessToken(token)
                                .tokenType("Bearer")
                                .expiresIn(jwtService.getExpirationMs())
                                .user(AuthResponse.UserSummary.builder()
                                                .id(user.getId())
                                                .name(user.getName())
                                                .email(user.getEmail())
                                                .role(user.getRole())
                                                .restaurantId(user.getRestaurantId())
                                                .isVerified(user.isVerified())
                                                .build())
                                .build();
        }

        /**
         * Called after a restaurant is created — links it to the owner's profile.
         * Also re-issues a fresh JWT with the new restaurantId claim.
         */
        public AuthResponse linkRestaurantToOwner(String ownerEmail, String restaurantId) {
                User user = userRepository.findByEmail(ownerEmail)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "User", "email", ownerEmail));

                user.setRestaurantId(restaurantId);
                User saved = userRepository.save(user);

                String token = generateTokenForUser(saved);
                log.info("Restaurant linked to owner: userId={}, restaurantId={}",
                                saved.getId(), restaurantId);
                return buildAuthResponse(token, saved);
        }

        private UserResponse toUserResponse(User user) {
                return UserResponse.builder()
                                .id(user.getId())
                                .name(user.getName())
                                .email(user.getEmail())
                                .role(user.getRole())
                                .restaurantId(user.getRestaurantId())
                                .isVerified(user.isVerified())
                                .createdAt(user.getCreatedAt())
                                .build();
        }
}
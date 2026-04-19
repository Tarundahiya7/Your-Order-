package com.yourorder.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Document(collection = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password; // BCrypt hashed — never store plain text

    private String restaurantId;

    @Builder.Default
    private Role role = Role.CUSTOMER;

    @Builder.Default
    private boolean isVerified = false;

    @Builder.Default
    private Instant createdAt = Instant.now();

    public enum Role {
        CUSTOMER,
        RESTAURANT_OWNER,
        ADMIN
    }
}
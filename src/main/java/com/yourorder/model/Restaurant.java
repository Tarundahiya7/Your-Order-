package com.yourorder.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import java.time.Instant;
import java.util.List;

@Document(collection = "restaurants")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Restaurant {

    @Id
    private String id;

    private String name;

    @Indexed
    private String ownerId;

    private boolean approved;

    private String logoUrl;
    private String phoneNumber;
    private String address;
    private String city;
    private String cuisine;          // "Indian", "Italian", "Chinese" etc.
    private String description;

    // GeoJSON location for nearby search
    // Stored as [longitude, latitude]
    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private double[] location;       // [lng, lat]

    private Double averageRating;    // Cached, updated on review submit
    private Integer totalReviews;

    @Builder.Default
    private boolean active = true;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
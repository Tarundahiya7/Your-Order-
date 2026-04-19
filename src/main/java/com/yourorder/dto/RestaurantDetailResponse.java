package com.yourorder.dto;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RestaurantDetailResponse {
    private String  id;
    private String  name;
    private String  description;
    private String  cuisine;
    private String  address;
    private String  city;
    private String  logoUrl;
    private String  phoneNumber;
    private boolean approved;
    private boolean active;
    private Double  averageRating;
    private Integer totalReviews;
    private double  latitude;
    private double  longitude;
    private Double  distanceKm;      // Populated for nearby searches
    private Instant createdAt;
}
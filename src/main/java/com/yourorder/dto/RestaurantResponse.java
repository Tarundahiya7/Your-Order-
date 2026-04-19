package com.yourorder.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class RestaurantResponse {
    private String  id;
    private String  name;
    private String  ownerId;
    private boolean approved;
    private String  logoUrl;
    private String  phoneNumber;
}
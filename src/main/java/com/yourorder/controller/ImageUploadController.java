package com.yourorder.controller;

import com.yourorder.dto.ApiResponse;
import com.yourorder.service.ImageUploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/upload")
@RequiredArgsConstructor
public class ImageUploadController {

    private final ImageUploadService imageUploadService;

    /** POST /api/v1/upload/menu-item — upload a menu item image */
    @PostMapping("/menu-item")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadMenuItemImage(
            @RequestParam("file") MultipartFile file) {
        String url = imageUploadService.upload(file, "menu-items");
        return ResponseEntity.ok(ApiResponse.ok(Map.of("url", url),
                "Image uploaded successfully"));
    }

    /** POST /api/v1/upload/restaurant — upload a restaurant logo */
    @PostMapping("/restaurant")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadRestaurantImage(
            @RequestParam("file") MultipartFile file) {
        String url = imageUploadService.upload(file, "restaurants");
        return ResponseEntity.ok(ApiResponse.ok(Map.of("url", url),
                "Logo uploaded successfully"));
    }
}
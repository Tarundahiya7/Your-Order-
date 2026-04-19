package com.yourorder.service;

import com.yourorder.dto.*;
import com.yourorder.exception.*;
import com.yourorder.model.*;
import com.yourorder.repository.*;
import com.yourorder.util.QrCodeUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.io.IOException;
import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class RestaurantQRService {

    private final RestaurantQRRepository qrRepository;
    private final RestaurantRepository   restaurantRepository;
    private final QrCodeUtil             qrCodeUtil;

    @Value("${app.qr.base-url}")
    private String qrBaseUrl;

    @Value("${app.qr.public-url-prefix}")
    private String qrPublicUrlPrefix;

    /**
     * Generates or regenerates the single QR code for a restaurant.
     * QR payload: {baseUrl}/menu/{restaurantId}
     * Customer scans → opens menu for that restaurant
     */
    public RestaurantQRResponse generateQR(String restaurantId, String ownerEmail) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant","id",restaurantId));

        if (!restaurant.getOwnerId().equals(ownerEmail)) {
            throw new BusinessException("You do not own this restaurant");
        }

        // Delete old QR if exists
        if (qrRepository.existsByRestaurantId(restaurantId)) {
            qrRepository.deleteByRestaurantId(restaurantId);
            qrCodeUtil.deleteQrCode(sanitize(restaurantId));
        }

        // Build payload URL — no tableId needed
        String payload  = qrBaseUrl + "/menu/" + restaurantId;
        String fileName = "restaurant_" + sanitize(restaurantId);

        try {
            qrCodeUtil.generateQrCode(payload, fileName);
        } catch (IOException e) {
            throw new BusinessException("QR generation failed: " + e.getMessage());
        }

        String qrUrl = qrPublicUrlPrefix + "/" + fileName + ".png";

        RestaurantQR qr = RestaurantQR.builder()
                .restaurantId(restaurantId)
                .qrCodeUrl(qrUrl)
                .qrCodePayload(payload)
                .createdAt(Instant.now())
                .build();

        RestaurantQR saved = qrRepository.save(qr);
        log.info("QR generated: restaurantId={}", restaurantId);
        return toResponse(saved);
    }

    public RestaurantQRResponse getQR(String restaurantId) {
        RestaurantQR qr = qrRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "QR not found for restaurant: " + restaurantId));
        return toResponse(qr);
    }

    private String sanitize(String id) {
        return id.replaceAll("[^a-zA-Z0-9_-]", "_");
    }

    private RestaurantQRResponse toResponse(RestaurantQR qr) {
        return RestaurantQRResponse.builder()
                .id(qr.getId())
                .restaurantId(qr.getRestaurantId())
                .qrCodeUrl(qr.getQrCodeUrl())
                .qrCodePayload(qr.getQrCodePayload())
                .createdAt(qr.getCreatedAt())
                .build();
    }
}
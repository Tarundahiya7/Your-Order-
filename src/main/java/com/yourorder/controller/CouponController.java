package com.yourorder.controller;

import com.yourorder.dto.ApiResponse;
import com.yourorder.model.Coupon;
import com.yourorder.service.CouponService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;

@RestController
@RequestMapping("/api/v1/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    /** POST /api/v1/coupons/validate — customer validates coupon before checkout */
    @PostMapping("/validate")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<java.util.Map<String,Object>>> validate(
            @RequestBody ValidateCouponRequest req) {
        BigDecimal discount = couponService.validateAndCalculate(
                req.getCode(), req.getOrderTotal(), null);
        return ResponseEntity.ok(ApiResponse.ok(
                java.util.Map.of("code", req.getCode(), "discount", discount),
                "Coupon is valid"));
    }

    /** POST /api/v1/coupons — admin creates coupon */
    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Coupon>> create(
            @Valid @RequestBody Coupon coupon) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(couponService.createCoupon(coupon),
                    "Coupon created"));
    }

    /** PATCH /api/v1/coupons/{id}/deactivate */
    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivate(@PathVariable String id) {
        couponService.deactivateCoupon(id);
        return ResponseEntity.ok(ApiResponse.noContent("Coupon deactivated"));
    }

    @Data
    public static class ValidateCouponRequest {
        @NotBlank private String code;
        @NotNull  private BigDecimal orderTotal;
    }
}
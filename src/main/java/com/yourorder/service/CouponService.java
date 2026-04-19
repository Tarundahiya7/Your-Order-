package com.yourorder.service;

import com.yourorder.exception.*;
import com.yourorder.model.*;
import com.yourorder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    // ── Validate + Calculate Discount ─────────────────────────────────────────

    /**
     * Validates a coupon code and returns the discount amount to subtract.
     * Does NOT apply the coupon — caller (OrderService) does that atomically.
     */
    public BigDecimal validateAndCalculate(String code,
                                            BigDecimal orderTotal,
                                            String userId) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new BusinessException(
                    "Coupon code '" + code + "' is invalid"));

        if (!coupon.isActive()) {
            throw new BusinessException("Coupon '" + code + "' is no longer active");
        }

        if (coupon.getExpiresAt() != null &&
                coupon.getExpiresAt().isBefore(Instant.now())) {
            throw new BusinessException("Coupon '" + code + "' has expired");
        }

        if (coupon.getTotalUsageLimit() > 0 &&
                coupon.getUsedCount() >= coupon.getTotalUsageLimit()) {
            throw new BusinessException("Coupon '" + code + "' has reached its usage limit");
        }

        if (coupon.getMinimumOrderValue() != null &&
                orderTotal.compareTo(coupon.getMinimumOrderValue()) < 0) {
            throw new BusinessException(
                "Minimum order value for this coupon is " + coupon.getMinimumOrderValue());
        }

        return calculateDiscount(coupon, orderTotal);
    }

    /**
     * Increments the usage counter — called after a successful order placement.
     */
    public void applyCoupon(String code) {
        couponRepository.findByCodeIgnoreCase(code).ifPresent(coupon -> {
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
        });
    }

    // ── Admin: Create Coupon ──────────────────────────────────────────────────

    public Coupon createCoupon(Coupon coupon) {
        if (couponRepository.findByCodeIgnoreCase(coupon.getCode()).isPresent()) {
            throw new DuplicateResourceException(
                "Coupon code '" + coupon.getCode() + "' already exists");
        }
        return couponRepository.save(coupon);
    }

    // ── Admin: Deactivate ─────────────────────────────────────────────────────

    public void deactivateCoupon(String couponId) {
        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Coupon","id",couponId));
        coupon.setActive(false);
        couponRepository.save(coupon);
    }

    // ── Private ───────────────────────────────────────────────────────────────

    private BigDecimal calculateDiscount(Coupon coupon, BigDecimal orderTotal) {
        BigDecimal discount;

        if (coupon.getDiscountType() == Coupon.DiscountType.PERCENTAGE) {
            discount = orderTotal
                    .multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            // Apply cap if configured
            if (coupon.getMaximumDiscount() != null &&
                    discount.compareTo(coupon.getMaximumDiscount()) > 0) {
                discount = coupon.getMaximumDiscount();
            }
        } else {
            discount = coupon.getDiscountValue();
        }

        // Discount can never exceed the order total
        return discount.min(orderTotal);
    }
}
package com.yourorder.util;

import com.yourorder.model.Coupon;
import com.yourorder.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Slf4j
@Component
@EnableScheduling
@RequiredArgsConstructor
public class ScheduledJobs {

    private final CouponRepository couponRepository;

    /**
     * Runs every hour — deactivates expired coupons.
     * Keeps the coupon collection clean without manual intervention.
     */
    @Scheduled(fixedRate = 3_600_000)
    public void deactivateExpiredCoupons() {
        List<Coupon> expired = couponRepository
                .findByExpiresAtBeforeAndActiveTrue(Instant.now());

        if (expired.isEmpty()) return;

        expired.forEach(c -> c.setActive(false));
        couponRepository.saveAll(expired);

        log.info("Scheduled job: deactivated {} expired coupons", expired.size());
    }
}
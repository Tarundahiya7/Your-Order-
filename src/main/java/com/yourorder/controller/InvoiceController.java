package com.yourorder.controller;

import com.yourorder.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    /**
     * GET /api/v1/invoices/{restaurantId}/{orderId}
     * Streams a PDF invoice for a given order.
     */
    @GetMapping("/{restaurantId}/{orderId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<byte[]> downloadInvoice(
            @PathVariable String restaurantId,
            @PathVariable String orderId) {

        byte[] pdf = invoiceService.generateInvoice(orderId, restaurantId);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"invoice-" + orderId + ".pdf\"")
                .contentLength(pdf.length)
                .body(pdf);
    }
}
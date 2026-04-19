package com.yourorder.controller;

import com.yourorder.util.QrCodeUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;

@Slf4j
@RestController
@RequestMapping("/api/v1/qr/image")
@RequiredArgsConstructor
public class QrImageController {

    private final QrCodeUtil qrCodeUtil;

    /**
     * GET /api/v1/qr/image/{fileName}.png
     *
     * Serves the QR code PNG for a given table.
     * Public endpoint — used by frontend to display and print QR codes.
     *
     * fileName format: {restaurantId}_{tableId}
     * Example:         rest_abc123_T-07.png
     */
    @GetMapping("/{fileName}.png")
    public ResponseEntity<Resource> serveQrImage(@PathVariable String fileName) {
        Path imagePath = qrCodeUtil.resolveQrPath(fileName);
        Resource resource = new PathResource(imagePath);

        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + fileName + ".png\"")
                .body(resource);
    }
}
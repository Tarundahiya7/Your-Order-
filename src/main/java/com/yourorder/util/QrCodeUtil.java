package com.yourorder.util;

import com.google.zxing.*;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.*;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class QrCodeUtil {

    @Value("${app.qr.storage-path}")
    private String storagePath;

    @Value("${app.qr.image-size}")
    private int imageSize;

    /**
     * Generates a QR code PNG for the given payload URL and saves it to disk.
     *
     * @param payload       The URL to encode inside the QR (e.g. http://localhost:3000/menu/rest1/T-01)
     * @param fileName       Desired file name without extension (e.g. "rest1_T-01")
     * @return              Absolute path of the saved PNG file
     */
    public Path generateQrCode(String payload, String fileName) throws IOException {
        try {
            // Ensure storage directory exists
            Path storageDir = Paths.get(storagePath);
            Files.createDirectories(storageDir);

            Path outputPath = storageDir.resolve(fileName + ".png");

            // ZXing encoding hints
            Map<EncodeHintType, Object> hints = new HashMap<>();
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.H); // High error correction
            hints.put(EncodeHintType.MARGIN, 2);                                 // Quiet zone
            hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");

            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix bitMatrix = writer.encode(
                    payload,
                    BarcodeFormat.QR_CODE,
                    imageSize,
                    imageSize,
                    hints
            );

            MatrixToImageWriter.writeToPath(bitMatrix, "PNG", outputPath);
            log.info("QR code generated: file={}, payload={}", outputPath, payload);

            return outputPath;

        } catch (WriterException e) {
            throw new IOException("Failed to generate QR code for payload: " + payload, e);
        }
    }

    /**
     * Deletes a QR image file from disk.
     * Called when a table is deleted or regenerated.
     */
    public void deleteQrCode(String fileName) {
        try {
            Path path = Paths.get(storagePath).resolve(fileName + ".png");
            Files.deleteIfExists(path);
            log.info("QR code deleted: file={}", path);
        } catch (IOException e) {
            log.warn("Could not delete QR file: {}", fileName, e);
        }
    }

    /**
     * Resolves the absolute path for a given QR file name.
     */
    public Path resolveQrPath(String fileName) {
        return Paths.get(storagePath).resolve(fileName + ".png");
    }
}
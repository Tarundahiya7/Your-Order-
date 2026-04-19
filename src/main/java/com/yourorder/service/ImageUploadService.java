package com.yourorder.service;

import com.yourorder.exception.BusinessException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
public class ImageUploadService {

    @Value("${app.upload.local-path:./uploads}")
    private String localPath;

    @Value("${app.upload.public-url:http://localhost:8080/uploads}")
    private String publicUrl;

    @Value("${app.upload.allowed-types:image/jpeg,image/png,image/webp}")
    private List<String> allowedTypes;

    @Value("${app.upload.max-size-bytes:5242880}")
    private long maxSizeBytes;

    public String upload(MultipartFile file, String folder) {
        validateFile(file);

        try {
            // Create upload directory if it doesn't exist
            Path uploadDir = Paths.get(localPath, folder);
            Files.createDirectories(uploadDir);

            // Generate unique filename
            String extension = getExtension(file.getOriginalFilename());
            String fileName  = UUID.randomUUID() + "." + extension;
            Path   filePath  = uploadDir.resolve(fileName);

            // Save file to disk
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            String imageUrl = publicUrl + "/" + folder + "/" + fileName;
            log.info("Image saved locally: path={}", filePath);
            return imageUrl;

        } catch (IOException e) {
            throw new BusinessException("Image upload failed: " + e.getMessage());
        }
    }

    public void delete(String imageUrl) {
        if (imageUrl == null || !imageUrl.startsWith(publicUrl)) return;
        try {
            String relativePath = imageUrl.substring(publicUrl.length() + 1);
            Path filePath = Paths.get(localPath, relativePath);
            Files.deleteIfExists(filePath);
            log.info("Image deleted: path={}", filePath);
        } catch (IOException e) {
            log.warn("Could not delete image: {}", imageUrl);
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("File must not be empty");
        }
        if (!allowedTypes.contains(file.getContentType())) {
            throw new BusinessException(
                "Unsupported file type: " + file.getContentType() +
                ". Allowed: jpeg, png, webp");
        }
        if (file.getSize() > maxSizeBytes) {
            throw new BusinessException(
                "File exceeds " + (maxSizeBytes / 1024 / 1024) + "MB limit");
        }
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "jpg";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}
package com.yourorder.service;

import com.yourorder.dto.*;
import com.yourorder.exception.*;
import com.yourorder.model.*;
import com.yourorder.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
@Service
@RequiredArgsConstructor
public class MenuService {

    private final MenuRepository     menuRepository;
    private final RestaurantRepository restaurantRepository;

    // ── Create Menu ───────────────────────────────────────────────────────────

    /**
     * Creates a new menu for a restaurant.
     * Each restaurant has exactly one menu — duplicate creation is rejected.
     */
    public MenuResponse createMenu(MenuRequest request, String ownerEmail) {
        validateRestaurantOwnership(request.getRestaurantId(), ownerEmail);

        if (menuRepository.existsByRestaurantId(request.getRestaurantId())) {
            throw new DuplicateResourceException(
                "A menu already exists for restaurant: " + request.getRestaurantId()
                + ". Use the update endpoint to modify it."
            );
        }

        List<MenuItem> items = request.getItems().stream()
                .map(this::toMenuItem)
                .collect(Collectors.toList());

        Menu menu = Menu.builder()
                .restaurantId(request.getRestaurantId())
                .items(items)
                .active(true)
                .updatedAt(Instant.now())
                .build();

        Menu saved = menuRepository.save(menu);
        log.info("Menu created: id={}, restaurantId={}", saved.getId(), saved.getRestaurantId());
        return toMenuResponse(saved);
    }

    // ── Get Public Menu (QR-facing) ───────────────────────────────────────────

    /**
     * Public endpoint — returns only active menus with only available items.
     * Called when a customer scans a QR code.
     */
    public MenuResponse getPublicMenu(String restaurantId) {
        Menu menu = menuRepository.findByRestaurantIdAndActiveTrue(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        // Filter to available items only for public view
        List<MenuItem> availableItems = menu.getItems().stream()
                .filter(MenuItem::isAvailable)
                .collect(Collectors.toList());

        menu.setItems(availableItems);
        return toMenuResponse(menu);
    }

    // ── Get Full Menu (Owner/Admin) ───────────────────────────────────────────

    /**
     * Owner view — returns all items including unavailable ones.
     */
    public MenuResponse getFullMenu(String restaurantId, String ownerEmail) {
        validateRestaurantOwnership(restaurantId, ownerEmail);

        Menu menu = menuRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        return toMenuResponse(menu);
    }

    // ── Get Items with Pagination + Filtering ─────────────────────────────────

    /**
     * Pagination and filtering happen in-memory on the items list.
     *
     * Why not use MongoDB aggregation?
     * MenuItem is embedded in Menu (not a top-level collection).
     * A typical restaurant menu has 20–150 items — loading the document
     * and filtering in Java is fast and avoids complex $unwind pipelines.
     * If menus grow beyond ~500 items, migrate MenuItem to its own collection.
     */
    public PagedResponse<MenuResponse.MenuItemResponse> getMenuItems(
            String restaurantId,
            MenuFilterRequest filter) {

        Menu menu = menuRepository.findByRestaurantIdAndActiveTrue(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        Stream<MenuItem> stream = menu.getItems().stream();

        // ── Apply filters ─────────────────────────────────────────────────────
        if (filter.getCategory() != null) {
            stream = stream.filter(i -> i.getCategory() == filter.getCategory());
        }
        if (filter.getAvailable() != null) {
            stream = stream.filter(i -> i.isAvailable() == filter.getAvailable());
        }
        if (filter.getSearch() != null && !filter.getSearch().isBlank()) {
            String keyword = filter.getSearch().toLowerCase().trim();
            stream = stream.filter(i ->
                i.getName().toLowerCase().contains(keyword) ||
                (i.getDescription() != null &&
                 i.getDescription().toLowerCase().contains(keyword))
            );
        }

        // ── Apply sorting ─────────────────────────────────────────────────────
        Comparator<MenuItem> comparator = buildComparator(filter.getSortBy());
        if (filter.getSortDirection().isDescending()) {
            comparator = comparator.reversed();
        }
        stream = stream.sorted(comparator);

        // ── Collect and paginate ──────────────────────────────────────────────
        List<MenuItem> filtered = stream.collect(Collectors.toList());
        long totalElements = filtered.size();

        int page     = filter.getPage();
        int size     = filter.getSafeSize();
        int fromIdx  = Math.min(page * size, filtered.size());
        int toIdx    = Math.min(fromIdx + size, filtered.size());

        List<MenuResponse.MenuItemResponse> pageContent = filtered
                .subList(fromIdx, toIdx)
                .stream()
                .map(this::toMenuItemResponse)
                .collect(Collectors.toList());

        return PagedResponse.of(pageContent, page, size, totalElements);
    }

    // ── Add Single Item ───────────────────────────────────────────────────────

    public MenuResponse addMenuItem(String restaurantId,
                                    MenuRequest.MenuItemRequest request,
                                    String ownerEmail) {
        validateRestaurantOwnership(restaurantId, ownerEmail);

        Menu menu = menuRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        MenuItem newItem = toMenuItem(request);
        menu.getItems().add(newItem);
        menu.setUpdatedAt(Instant.now());

        Menu saved = menuRepository.save(menu);
        log.info("MenuItem added: itemId={}, restaurantId={}", newItem.getItemId(), restaurantId);
        return toMenuResponse(saved);
    }

    // ── Update Single Item ────────────────────────────────────────────────────

    public MenuResponse updateMenuItem(String restaurantId,
                                       String itemId,
                                       MenuRequest.MenuItemRequest request,
                                       String ownerEmail) {
        validateRestaurantOwnership(restaurantId, ownerEmail);

        Menu menu = menuRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        MenuItem existing = findItemById(menu, itemId);

        // Patch only — preserve itemId and update all other fields
        existing.setName(request.getName());
        existing.setDescription(request.getDescription());
        existing.setPrice(request.getPrice());
        existing.setCategory(request.getCategory());
        existing.setAvailable(request.isAvailable());
        existing.setImageUrl(request.getImageUrl());
        existing.setPrepTimeMinutes(request.getPrepTimeMinutes());
        menu.setUpdatedAt(Instant.now());

        Menu saved = menuRepository.save(menu);
        log.info("MenuItem updated: itemId={}, restaurantId={}", itemId, restaurantId);
        return toMenuResponse(saved);
    }

    // ── Toggle Item Availability ──────────────────────────────────────────────

    /**
     * Lightweight endpoint — owner can 86 an item (mark unavailable)
     * without editing the full item. Common during service hours.
     */
    public MenuResponse toggleItemAvailability(String restaurantId,
                                                String itemId,
                                                String ownerEmail) {
        validateRestaurantOwnership(restaurantId, ownerEmail);

        Menu menu = menuRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        MenuItem item = findItemById(menu, itemId);
        item.setAvailable(!item.isAvailable());
        menu.setUpdatedAt(Instant.now());

        Menu saved = menuRepository.save(menu);
        log.info("MenuItem availability toggled: itemId={}, available={}",
                itemId, item.isAvailable());
        return toMenuResponse(saved);
    }

    // ── Delete Single Item ────────────────────────────────────────────────────

    public void deleteMenuItem(String restaurantId,
                                String itemId,
                                String ownerEmail) {
        validateRestaurantOwnership(restaurantId, ownerEmail);

        Menu menu = menuRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        boolean removed = menu.getItems()
                .removeIf(i -> i.getItemId().equals(itemId));

        if (!removed) {
            throw new ResourceNotFoundException("MenuItem", "itemId", itemId);
        }

        menu.setUpdatedAt(Instant.now());
        menuRepository.save(menu);
        log.info("MenuItem deleted: itemId={}, restaurantId={}", itemId, restaurantId);
    }

    // ── Toggle Menu Active State ──────────────────────────────────────────────

    public MenuResponse toggleMenuActive(String restaurantId, String ownerEmail) {
        validateRestaurantOwnership(restaurantId, ownerEmail);

        Menu menu = menuRepository.findByRestaurantId(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Menu", "restaurantId", restaurantId));

        menu.setActive(!menu.isActive());
        menu.setUpdatedAt(Instant.now());

        Menu saved = menuRepository.save(menu);
        log.info("Menu active state toggled: restaurantId={}, active={}",
                restaurantId, saved.isActive());
        return toMenuResponse(saved);
    }

    // ── Private Helpers ───────────────────────────────────────────────────────

    private void validateRestaurantOwnership(String restaurantId, String ownerEmail) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Restaurant", "id", restaurantId));

        // ADMIN bypass: handled at controller level via @PreAuthorize
        // Here we only check owner email match
        if (!restaurant.getOwnerId().equals(ownerEmail)) {
            throw new BusinessException(
                "You do not own restaurant with id: " + restaurantId
            );
        }
    }

    private MenuItem findItemById(Menu menu, String itemId) {
        return menu.getItems().stream()
                .filter(i -> i.getItemId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException(
                    "MenuItem", "itemId", itemId));
    }

    private Comparator<MenuItem> buildComparator(String sortBy) {
        return switch (sortBy.toLowerCase()) {
            case "price"           -> Comparator.comparing(MenuItem::getPrice);
            case "category"        -> Comparator.comparing(i -> i.getCategory().name());
            case "preptimeminutes" -> Comparator.comparingInt(i ->
                                        Objects.requireNonNullElse(i.getPrepTimeMinutes(), 0));
            default                -> Comparator.comparing(MenuItem::getName,
                                        String.CASE_INSENSITIVE_ORDER);
        };
    }

    // ── Mappers ───────────────────────────────────────────────────────────────

    private MenuItem toMenuItem(MenuRequest.MenuItemRequest req) {
        return MenuItem.builder()
                .itemId(UUID.randomUUID().toString())
                .name(req.getName())
                .description(req.getDescription())
                .price(req.getPrice())
                .category(req.getCategory())
                .available(req.isAvailable())
                .imageUrl(req.getImageUrl())
                .prepTimeMinutes(req.getPrepTimeMinutes())
                .build();
    }

    public MenuResponse toMenuResponse(Menu menu) {
        List<MenuResponse.MenuItemResponse> itemResponses = menu.getItems().stream()
                .map(this::toMenuItemResponse)
                .collect(Collectors.toList());

        return MenuResponse.builder()
                .id(menu.getId())
                .restaurantId(menu.getRestaurantId())
                .active(menu.isActive())
                .updatedAt(menu.getUpdatedAt())
                .items(itemResponses)
                .build();
    }

    private MenuResponse.MenuItemResponse toMenuItemResponse(MenuItem item) {
        return MenuResponse.MenuItemResponse.builder()
                .itemId(item.getItemId())
                .name(item.getName())
                .description(item.getDescription())
                .price(item.getPrice())
                .category(item.getCategory())
                .available(item.isAvailable())
                .imageUrl(item.getImageUrl())
                .prepTimeMinutes(item.getPrepTimeMinutes())
                .build();
    }
}
package com.yourorder.controller;

import com.yourorder.dto.*;
import com.yourorder.service.MenuService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class MenuController {

    private final MenuService menuService;

    // =========================================================================
    // PUBLIC ENDPOINTS — no auth required (customers via QR code)
    // =========================================================================

    /**
     * GET /api/v1/restaurants/{restaurantId}/menu
     * The primary QR-facing endpoint.
     * Returns only the active menu with only available items.
     */
    @GetMapping("/restaurants/{restaurantId}/menu")
    public ResponseEntity<ApiResponse<MenuResponse>> getPublicMenu(
            @PathVariable String restaurantId) {
        return ResponseEntity.ok(
            ApiResponse.ok(menuService.getPublicMenu(restaurantId),
                "Menu fetched successfully")
        );
    }

    /**
     * GET /api/v1/restaurants/{restaurantId}/menu/items
     * Paginated + filtered item listing for customers browsing the menu.
     *
     * Query params:
     *   page       (default 0)
     *   size       (default 20, max 100)
     *   category   (STARTER | MAIN_COURSE | DESSERT | BEVERAGE | SIDE | SPECIAL)
     *   available  (true | false)
     *   search     (partial name/description match)
     *   sortBy     (name | price | category | prepTimeMinutes)
     *   sortDir    (asc | desc)
     */
    @GetMapping("/restaurants/{restaurantId}/menu/items")
    public ResponseEntity<ApiResponse<PagedResponse<MenuResponse.MenuItemResponse>>> getMenuItems(
            @PathVariable String restaurantId,
            @ModelAttribute MenuFilterRequest filter) {
        return ResponseEntity.ok(
            ApiResponse.ok(menuService.getMenuItems(restaurantId, filter),
                "Menu items fetched successfully")
        );
    }

    // =========================================================================
    // OWNER / ADMIN ENDPOINTS
    // =========================================================================

    /**
     * POST /api/v1/menus/manage
     * Creates a new menu for the authenticated owner's restaurant.
     */
    @PostMapping("/menus/manage")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuResponse>> createMenu(
            @Valid @RequestBody MenuRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created(
                    menuService.createMenu(request, userDetails.getUsername()),
                    "Menu created successfully"
                ));
    }

    /**
     * GET /api/v1/menus/manage/{restaurantId}
     * Owner view — returns all items including unavailable ones.
     */
    @GetMapping("/menus/manage/{restaurantId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuResponse>> getFullMenu(
            @PathVariable String restaurantId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
            ApiResponse.ok(
                menuService.getFullMenu(restaurantId, userDetails.getUsername()),
                "Full menu fetched successfully"
            )
        );
    }

    /**
     * POST /api/v1/menus/manage/{restaurantId}/items
     * Adds a single item to an existing menu.
     */
    @PostMapping("/menus/manage/{restaurantId}/items")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuResponse>> addMenuItem(
            @PathVariable String restaurantId,
            @Valid @RequestBody MenuRequest.MenuItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.created(
                    menuService.addMenuItem(restaurantId, request, userDetails.getUsername()),
                    "Menu item added successfully"
                ));
    }

    /**
     * PUT /api/v1/menus/manage/{restaurantId}/items/{itemId}
     * Fully replaces an existing menu item.
     */
    @PutMapping("/menus/manage/{restaurantId}/items/{itemId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuResponse>> updateMenuItem(
            @PathVariable String restaurantId,
            @PathVariable String itemId,
            @Valid @RequestBody MenuRequest.MenuItemRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
            ApiResponse.ok(
                menuService.updateMenuItem(restaurantId, itemId, request,
                    userDetails.getUsername()),
                "Menu item updated successfully"
            )
        );
    }

    /**
     * PATCH /api/v1/menus/manage/{restaurantId}/items/{itemId}/toggle
     * Toggles available=true/false without editing the full item.
     * Common use case: "86ing" an item mid-service.
     */
    @PatchMapping("/menus/manage/{restaurantId}/items/{itemId}/toggle")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuResponse>> toggleItemAvailability(
            @PathVariable String restaurantId,
            @PathVariable String itemId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
            ApiResponse.ok(
                menuService.toggleItemAvailability(restaurantId, itemId,
                    userDetails.getUsername()),
                "Item availability updated"
            )
        );
    }

    /**
     * DELETE /api/v1/menus/manage/{restaurantId}/items/{itemId}
     * Permanently removes a menu item.
     */
    @DeleteMapping("/menus/manage/{restaurantId}/items/{itemId}")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteMenuItem(
            @PathVariable String restaurantId,
            @PathVariable String itemId,
            @AuthenticationPrincipal UserDetails userDetails) {
        menuService.deleteMenuItem(restaurantId, itemId, userDetails.getUsername());
        return ResponseEntity.ok(
            ApiResponse.noContent("Menu item deleted successfully")
        );
    }

    /**
     * PATCH /api/v1/menus/manage/{restaurantId}/toggle-active
     * Activates or deactivates the entire menu.
     * A deactivated menu returns 404 on the public endpoint.
     */
    @PatchMapping("/menus/manage/{restaurantId}/toggle-active")
    @PreAuthorize("hasAnyAuthority('ROLE_RESTAURANT_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<MenuResponse>> toggleMenuActive(
            @PathVariable String restaurantId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
            ApiResponse.ok(
                menuService.toggleMenuActive(restaurantId, userDetails.getUsername()),
                "Menu active state updated"
            )
        );
    }
}
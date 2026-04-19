package com.yourorder.dto;

import com.yourorder.model.MenuItem;
import lombok.Data;
import org.springframework.data.domain.Sort;

/**
 * Query parameters for GET /menus/{restaurantId}/items
 * All fields are optional — omitting them disables that filter.
 */
@Data
public class MenuFilterRequest {

    // Pagination
    private int page = 0;
    private int size = 20;

    // Filtering
    private MenuItem.Category category;    // Filter by category
    private Boolean available;             // true = only available items
    private String search;                 // Partial name match (case-insensitive)

    // Sorting
    private String sortBy    = "name";     // name | price | category | prepTimeMinutes
    private String sortDir   = "asc";      // asc | desc

    public Sort.Direction getSortDirection() {
        return "desc".equalsIgnoreCase(sortDir)
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;
    }

    // Guard against absurd page sizes
    public int getSafeSize() {
        return Math.min(Math.max(size, 1), 100);
    }
}
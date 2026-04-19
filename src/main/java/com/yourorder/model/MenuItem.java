package com.yourorder.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Field;

import java.math.BigDecimal;

/**
 * Embedded subdocument within Menu.
 * Not a top-level @Document — stored inside the menus collection.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MenuItem {

    /**
     * Local unique ID within the menu items list.
     * Generated manually (e.g. UUID) since this is not a root document.
     */
    private String itemId;

    private String name;

    private String description;

    private BigDecimal price;

    private Category category;

    @Builder.Default
    private boolean available = true;

    private String imageUrl;

    @Field("prep_time_minutes")
    private Integer prepTimeMinutes;

    public enum Category {
        STARTER,
        MAIN_COURSE,
        DESSERT,
        BEVERAGE,
        SIDE,
        SPECIAL
    }
}
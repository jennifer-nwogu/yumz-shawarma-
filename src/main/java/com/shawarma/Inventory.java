package com.shawarma;

import java.util.HashMap;
import java.util.Map;

/**
 * Manages the inventory of items.
 */
public class Inventory {
    private final Map<String, Item> items = new HashMap<>();

    public void addItem(Item item) {
        items.put(item.getId(), item);
    }

    public Item getItem(String id) {
        return items.get(id);
    }

    public void updateQuantity(String id, int quantity) {
        Item item = items.get(id);
        if (item != null) {
            item.setQuantity(quantity);
        }
    }

    public boolean isAvailable(String id, int quantity) {
        Item item = items.get(id);
        return item != null && item.getQuantity() >= quantity;
    }

    public void reduceQuantity(String id, int quantity) {
        Item item = items.get(id);
        if (item != null) {
            item.reduceQuantity(quantity);
        }
    }

    public Map<String, Item> getAllItems() {
        return new HashMap<>(items);
    }
}
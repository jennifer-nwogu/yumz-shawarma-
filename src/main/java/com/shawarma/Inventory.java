package com.shawarma;

import java.util.HashMap;
import java.util.Map;

/**
 * Manages the inventory of items in the shawarma business.
 * This class handles all inventory operations including adding items,
 * updating quantities, and checking availability. It uses a HashMap
 * to store items by their unique identifiers for O(1) access.
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class Inventory {
    /** HashMap to store items indexed by their ID for efficient lookup */
    private final Map<String, Item> items = new HashMap<>();

    /**
     * Add a new item to the inventory.
     * If an item with the same ID exists, it will be replaced.
     * 
     * @param item the Item object to add to inventory
     */
    public void addItem(Item item) {
        items.put(item.getId(), item);
    }

    /**
     * Retrieve an item from the inventory by its ID.
     * 
     * @param id the unique identifier of the item
     * @return the Item object, or null if not found
     */
    public Item getItem(String id) {
        return items.get(id);
    }

    /**
     * Update the quantity of an item in the inventory.
     * This method finds the item by ID and sets its quantity to the specified value.
     * 
     * @param id the unique identifier of the item
     * @param quantity the new quantity value
     */
    public void updateQuantity(String id, int quantity) {
        Item item = items.get(id);
        if (item != null) {
            item.setQuantity(quantity);
        }
    }

    /**
     * Check if an item is available in the required quantity.
     * This method verifies both that the item exists and that
     * sufficient quantity is in stock.
     * 
     * @param id the unique identifier of the item
     * @param quantity the required quantity to check
     * @return true if the item exists and has sufficient quantity, false otherwise
     */
    public boolean isAvailable(String id, int quantity) {
        Item item = items.get(id);
        return item != null && item.getQuantity() >= quantity;
    }

    /**
     * Reduce the quantity of an item by the specified amount.
     * This is called when items are purchased or used in orders.
     * The method delegates to the Item's reduceQuantity method which
     * throws an exception if insufficient quantity is available.
     * 
     * @param id the unique identifier of the item
     * @param quantity the amount to reduce by
     * @throws IllegalArgumentException if insufficient quantity is available
     */
    public void reduceQuantity(String id, int quantity) {
        Item item = items.get(id);
        if (item != null) {
            item.reduceQuantity(quantity);
        }
    }

    /**
     * Get all items currently in the inventory.
     * Returns a copy of the items map to prevent external modification.
     * 
     * @return a Map containing all items indexed by their ID
     */
    public Map<String, Item> getAllItems() {
        return new HashMap<>(items);
    }
}
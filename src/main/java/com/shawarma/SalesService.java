package com.shawarma;

import java.util.HashMap;
import java.util.Map;

/**
 * Service class for handling sales operations in the shawarma business.
 * This class manages order creation, inventory updates, and sales calculations.
 * It implements the Service Layer pattern, separating business logic from other layers.
 * 
 * Key responsibilities:
 * - Creating new orders with validation
 * - Managing inventory deductions when orders are placed
 * - Calculating order totals and pricing
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class SalesService {
    /** Reference to the inventory to check availability and update quantities */
    private final Inventory inventory;
    
    /** Counter to generate unique order IDs */
    private int orderCounter = 1;

    /**
     * Constructor to initialize the SalesService with an inventory reference.
     * 
     * @param inventory the Inventory object to use for availability checks and updates
     */
    public SalesService(Inventory inventory) {
        this.inventory = inventory;
    }

    /**
     * Create a new order with the specified customer and items.
     * This method performs the following operations:
     * 1. Validates that all requested items are in sufficient quantity
     * 2. Creates an Order object with the items and calculated total
     * 3. Updates the inventory by deducting the ordered quantities
     * 4. Generates a unique order ID
     * 
     * @param customer the Customer placing the order
     * @param itemRequests a Map of item IDs to quantities requested
     * @return a new Order object with all items and total
     * @throws IllegalArgumentException if any item is not available in requested quantity
     */
    public Order createOrder(Customer customer, Map<String, Integer> itemRequests) {
        Map<Item, Integer> orderItems = new HashMap<>();
        double total = 0.0;

        // First pass: validate availability and collect items
        for (Map.Entry<String, Integer> entry : itemRequests.entrySet()) {
            String itemId = entry.getKey();
            int quantity = entry.getValue();

            // Check if item is available in requested quantity
            if (!inventory.isAvailable(itemId, quantity)) {
                throw new IllegalArgumentException("Item " + itemId + " not available in sufficient quantity");
            }

            // Get the item and add to order
            Item item = inventory.getItem(itemId);
            orderItems.put(item, quantity);
            total += item.getPrice() * quantity;
        }

        // Second pass: reduce inventory quantities (only after all validations pass)
        for (Map.Entry<String, Integer> entry : itemRequests.entrySet()) {
            inventory.reduceQuantity(entry.getKey(), entry.getValue());
        }

        // Generate unique order ID and create the order
        String orderId = "ORD" + orderCounter++;
        return new Order(orderId, customer, orderItems, total);
    }

    /**
     * Calculate the total price for a set of items without creating an order.
     * This is useful for displaying order totals before confirmation.
     * 
     * @param itemRequests a Map of item IDs to quantities
     * @return the calculated total price
     */
    public double calculateTotal(Map<String, Integer> itemRequests) {
        double total = 0.0;
        // Iterate through all requested items and sum their costs
        for (Map.Entry<String, Integer> entry : itemRequests.entrySet()) {
            Item item = inventory.getItem(entry.getKey());
            if (item != null) {
                total += item.getPrice() * entry.getValue();
            }
        }
        return total;
    }
}
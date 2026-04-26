package com.shawarma;

import java.util.HashMap;
import java.util.Map;

/**
 * Service for handling sales operations.
 */
public class SalesService {
    private final Inventory inventory;
    private int orderCounter = 1;

    public SalesService(Inventory inventory) {
        this.inventory = inventory;
    }

    public Order createOrder(Customer customer, Map<String, Integer> itemRequests) {
        Map<Item, Integer> orderItems = new HashMap<>();
        double total = 0.0;

        for (Map.Entry<String, Integer> entry : itemRequests.entrySet()) {
            String itemId = entry.getKey();
            int quantity = entry.getValue();

            if (!inventory.isAvailable(itemId, quantity)) {
                throw new IllegalArgumentException("Item " + itemId + " not available in sufficient quantity");
            }

            Item item = inventory.getItem(itemId);
            orderItems.put(item, quantity);
            total += item.getPrice() * quantity;
        }

        // Reduce inventory
        for (Map.Entry<String, Integer> entry : itemRequests.entrySet()) {
            inventory.reduceQuantity(entry.getKey(), entry.getValue());
        }

        String orderId = "ORD" + orderCounter++;
        return new Order(orderId, customer, orderItems, total);
    }

    public double calculateTotal(Map<String, Integer> itemRequests) {
        double total = 0.0;
        for (Map.Entry<String, Integer> entry : itemRequests.entrySet()) {
            Item item = inventory.getItem(entry.getKey());
            if (item != null) {
                total += item.getPrice() * entry.getValue();
            }
        }
        return total;
    }
}
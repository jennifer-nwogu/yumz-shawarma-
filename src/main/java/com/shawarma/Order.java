package com.shawarma;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Represents a customer order in the sales system.
 * This class encapsulates all information related to an order including
 * the customer, items ordered, total price, and order timestamp.
 * Each order has a unique identifier for tracking and reference purposes.
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class Order {
    /** Unique identifier for this order (e.g., ORD001, ORD002) */
    private final String id;
    
    /** The customer who placed this order */
    private final Customer customer;
    
    /** Map of Items and their quantities in this order */
    private final Map<Item, Integer> items;
    
    /** Total price of the order */
    private final double total;
    
    /** Timestamp when the order was created */
    private final LocalDateTime date;

    /**
     * Constructor to create a new Order instance.
     * The date is automatically set to the current date and time.
     * 
     * @param id unique identifier for the order
     * @param customer the Customer placing the order
     * @param items a Map of Item objects to their quantities
     * @param total the total amount for the order
     */
    public Order(String id, Customer customer, Map<Item, Integer> items, double total) {
        this.id = id;
        this.customer = customer;
        this.items = items;
        this.total = total;
        this.date = LocalDateTime.now();
    }

    /**
     * Get the unique identifier of this order.
     * 
     * @return the order's ID
     */
    public String getId() {
        return id;
    }

    /**
     * Get the customer associated with this order.
     * 
     * @return the Customer object
     */
    public Customer getCustomer() {
        return customer;
    }

    /**
     * Get all items and quantities in this order.
     * 
     * @return a Map containing Item objects and their quantities
     */
    public Map<Item, Integer> getItems() {
        return items;
    }

    /**
     * Get the total price of this order.
     * 
     * @return the total amount in the currency unit
     */
    public double getTotal() {
        return total;
    }

    /**
     * Get the date and time when this order was created.
     * 
     * @return the LocalDateTime object representing when the order was placed
     */
    public LocalDateTime getDate() {
        return date;
    }

    /**
     * Generate a string representation of this order.
     * Includes order ID, customer info, items, total, and date.
     * Useful for logging and debugging purposes.
     * 
     * @return string representation of the order
     */
    @Override
    public String toString() {
        return "Order{" +
                "id='" + id + '\'' +
                ", customer=" + customer +
                ", items=" + items +
                ", total=" + total +
                ", date=" + date +
                '}';
    }
}
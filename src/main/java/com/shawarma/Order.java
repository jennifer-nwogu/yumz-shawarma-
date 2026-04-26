package com.shawarma;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Represents an order.
 */
public class Order {
    private final String id;
    private final Customer customer;
    private final Map<Item, Integer> items; // Item and quantity
    private final double total;
    private final LocalDateTime date;

    public Order(String id, Customer customer, Map<Item, Integer> items, double total) {
        this.id = id;
        this.customer = customer;
        this.items = items;
        this.total = total;
        this.date = LocalDateTime.now();
    }

    public String getId() {
        return id;
    }

    public Customer getCustomer() {
        return customer;
    }

    public Map<Item, Integer> getItems() {
        return items;
    }

    public double getTotal() {
        return total;
    }

    public LocalDateTime getDate() {
        return date;
    }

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
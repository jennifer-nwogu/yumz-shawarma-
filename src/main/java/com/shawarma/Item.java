package com.shawarma;

/**
 * Represents a product item in the inventory.
 * This class encapsulates all attributes of a shawarma product including
 * its identifier, name, price, and current quantity in stock.
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class Item {
    /** Unique identifier for this item */
    private final String id;
    
    /** Name of the item (e.g., "Chicken Shawarma") */
    private final String name;
    
    /** Price of the item in the local currency */
    private final double price;
    
    /** Current quantity available in inventory */
    private int quantity;

    /**
     * Constructor to create a new Item instance.
     * 
     * @param id unique identifier for the item
     * @param name name of the item
     * @param price unit price of the item
     * @param quantity initial quantity in stock
     */
    public Item(String id, String name, double price, int quantity) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.quantity = quantity;
    }

    /**
     * Get the unique identifier of this item.
     * 
     * @return the item's ID
     */
    public String getId() {
        return id;
    }

    /**
     * Get the name of this item.
     * 
     * @return the item's name
     */
    public String getName() {
        return name;
    }

    /**
     * Get the unit price of this item.
     * 
     * @return the item's price
     */
    public double getPrice() {
        return price;
    }

    /**
     * Get the current quantity of this item in inventory.
     * 
     * @return the current quantity
     */
    public int getQuantity() {
        return quantity;
    }

    /**
     * Set the quantity of this item in inventory.
     * Used to update stock levels when inventory is modified.
     * 
     * @param quantity the new quantity value
     */
    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    /**
     * Reduce the quantity of this item by the specified amount.
     * This method is called when items are purchased/ordered.
     * 
     * @param amount the quantity to reduce
     * @throws IllegalArgumentException if the amount to reduce exceeds available quantity
     */
    public void reduceQuantity(int amount) {
        if (amount > quantity) {
            throw new IllegalArgumentException("Insufficient quantity");
        }
        this.quantity -= amount;
    }

    /**
     * Generate a string representation of this item.
     * Useful for logging and debugging purposes.
     * 
     * @return string representation of the item
     */
    @Override
    public String toString() {
        return "Item{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", price=" + price +
                ", quantity=" + quantity +
                '}';
    }
}
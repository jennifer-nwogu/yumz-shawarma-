package com.shawarma;

/**
 * Factory for creating different types of items.
 * Demonstrates Factory Design Pattern.
 */
public class ItemFactory {

    public static Item createShawarma(String id, String name, double price, int quantity) {
        return new Item(id, name, price, quantity);
    }

    public static Item createDrink(String id, String name, double price, int quantity) {
        return new Item(id, name, price, quantity);
    }

    public static Item createSide(String id, String name, double price, int quantity) {
        return new Item(id, name, price, quantity);
    }
}
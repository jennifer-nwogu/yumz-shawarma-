package com.shawarma;

/**
 * Factory class for creating different types of product items.
 * 
 * This class implements the Factory Method design pattern, which provides
 * a centralized way to create Item objects. While all item types use the
 * same Item class, the factory methods provide semantic clarity about the
 * type of item being created (e.g., Shawarma, Drink, Side).
 * 
 * Benefits:
 * - Centralized object creation logic
 * - Easy to extend with new item types in the future
 * - Improves code readability and maintainability
 * - Can add type-specific validation or initialization in the future
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class ItemFactory {

    /**
     * Factory method to create a Shawarma item (main dish).
     * Creates an Item with typical attributes for a shawarma product.
     * 
     * @param id unique identifier for the shawarma
     * @param name name of the shawarma (e.g., "Chicken Shawarma")
     * @param price unit price of the shawarma
     * @param quantity initial quantity in stock
     * @return a new Item object configured as a shawarma
     */
    public static Item createShawarma(String id, String name, double price, int quantity) {
        return new Item(id, name, price, quantity);
    }

    /**
     * Factory method to create a Drink item (beverage).
     * Creates an Item with typical attributes for a beverage product.
     * 
     * @param id unique identifier for the drink
     * @param name name of the drink (e.g., "Coke", "Sprite")
     * @param price unit price of the drink
     * @param quantity initial quantity in stock
     * @return a new Item object configured as a drink
     */
    public static Item createDrink(String id, String name, double price, int quantity) {
        return new Item(id, name, price, quantity);
    }

    /**
     * Factory method to create a Side item (accompaniment).
     * Creates an Item with typical attributes for a side dish product.
     * Side items may include fries, coleslaw, or other accompaniments.
     * 
     * @param id unique identifier for the side item
     * @param name name of the side item (e.g., "Fries", "Coleslaw")
     * @param price unit price of the side item
     * @param quantity initial quantity in stock
     * @return a new Item object configured as a side item
     */
    public static Item createSide(String id, String name, double price, int quantity) {
        return new Item(id, name, price, quantity);
    }
}
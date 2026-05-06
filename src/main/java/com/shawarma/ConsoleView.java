package com.shawarma;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

/**
 * Console-based view for user interaction in the Shawarma Sales System.
 * 
 * This class implements the View layer of the MVC (Model-View-Controller) pattern.
 * It handles all console input and output operations, presenting data to users
 * and collecting user input. The view is completely independent of the business logic.
 * 
 * Responsibilities:
 * - Displaying menus and options to users
 * - Collecting and validating user input
 * - Displaying inventory and order information
 * - Presenting system messages and results
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class ConsoleView {
    /** Scanner for reading user input from the console */
    private final Scanner scanner = new Scanner(System.in);

    /**
     * Display the main menu options to the user.
     * Shows all available operations in the system.
     */
    public void displayMenu() {
        System.out.println("=== Shawarma Sales and Inventory Management System ===");
        System.out.println("1. View Inventory");
        System.out.println("2. Add Item to Inventory");
        System.out.println("3. Create Order");
        System.out.println("4. Exit");
        System.out.print("Choose an option: ");
    }

    /**
     * Get the user's menu choice.
     * Reads an integer from the console representing the selected menu option.
     * 
     * @return the menu option number selected by the user
     */
    public int getChoice() {
        return scanner.nextInt();
    }

    /**
     * Display all items currently in the inventory.
     * Shows item ID, name, price, and quantity for each item.
     * 
     * @param items a Map of all items in the inventory indexed by ID
     */
    public void displayInventory(Map<String, Item> items) {
        System.out.println("\n=== Current Inventory ===");
        if (items.isEmpty()) {
            System.out.println("Inventory is empty.");
        } else {
            for (Item item : items.values()) {
                System.out.println(item);
            }
        }
        System.out.println();
    }

    /**
     * Collect item details from the user to create a new inventory item.
     * Prompts the user for item ID, name, price, and quantity.
     * 
     * @return a new Item object with the details provided by the user
     */
    public Item getItemDetails() {
        System.out.println("\n=== Add New Item ===");
        System.out.print("Enter item ID (e.g., S001): ");
        String id = scanner.next();
        System.out.print("Enter item name (e.g., Chicken Shawarma): ");
        String name = scanner.next();
        System.out.print("Enter price: ");
        double price = scanner.nextDouble();
        System.out.print("Enter quantity: ");
        int quantity = scanner.nextInt();
        return new Item(id, name, price, quantity);
    }

    /**
     * Collect customer details from the user.
     * Prompts the user for customer ID, name, and contact information.
     * 
     * @return a new Customer object with the details provided by the user
     */
    public Customer getCustomerDetails() {
        System.out.println("\n=== Customer Information ===");
        System.out.print("Enter customer ID: ");
        String id = scanner.next();
        System.out.print("Enter customer name: ");
        String name = scanner.next();
        System.out.print("Enter contact number: ");
        String contact = scanner.next();
        return new Customer(id, name, contact);
    }

    /**
     * Collect order items and quantities from the user.
     * Prompts the user to specify items and their quantities for an order.
     * 
     * @return a Map of item IDs to quantities for the order
     */
    public Map<String, Integer> getOrderItems() {
        Map<String, Integer> items = new HashMap<>();
        System.out.println("\n=== Order Items ===");
        System.out.print("Enter number of items: ");
        int num = scanner.nextInt();
        
        // Collect each item and its quantity
        for (int i = 0; i < num; i++) {
            System.out.print("Enter item ID: ");
            String id = scanner.next();
            System.out.print("Enter quantity: ");
            int qty = scanner.nextInt();
            items.put(id, qty);
        }
        return items;
    }

    /**
     * Display the details of a created order to the user.
     * Shows order ID, customer info, items, and total price.
     * 
     * @param order the Order object to display
     */
    public void displayOrder(Order order) {
        System.out.println("\n=== Order Created Successfully ===");
        System.out.println(order);
        System.out.println();
    }

    /**
     * Display a general message to the user.
     * Used for status messages, errors, and other information.
     * 
     * @param message the message to display
     */
    public void displayMessage(String message) {
        System.out.println("\n>>> " + message + " <<<\n");
    }
}
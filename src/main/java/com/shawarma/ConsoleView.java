package com.shawarma;

import java.util.HashMap;
import java.util.Map;
import java.util.Scanner;

/**
 * Console-based view for the system.
 */
public class ConsoleView {
    private final Scanner scanner = new Scanner(System.in);

    public void displayMenu() {
        System.out.println("=== Shawarma Sales and Inventory Management System ===");
        System.out.println("1. View Inventory");
        System.out.println("2. Add Item to Inventory");
        System.out.println("3. Create Order");
        System.out.println("4. Exit");
        System.out.print("Choose an option: ");
    }

    public int getChoice() {
        return scanner.nextInt();
    }

    public void displayInventory(Map<String, Item> items) {
        System.out.println("Inventory:");
        for (Item item : items.values()) {
            System.out.println(item);
        }
    }

    public Item getItemDetails() {
        System.out.print("Enter item ID: ");
        String id = scanner.next();
        System.out.print("Enter item name: ");
        String name = scanner.next();
        System.out.print("Enter price: ");
        double price = scanner.nextDouble();
        System.out.print("Enter quantity: ");
        int quantity = scanner.nextInt();
        return new Item(id, name, price, quantity);
    }

    public Customer getCustomerDetails() {
        System.out.print("Enter customer ID: ");
        String id = scanner.next();
        System.out.print("Enter customer name: ");
        String name = scanner.next();
        System.out.print("Enter contact: ");
        String contact = scanner.next();
        return new Customer(id, name, contact);
    }

    public Map<String, Integer> getOrderItems() {
        Map<String, Integer> items = new HashMap<>();
        System.out.print("Enter number of items: ");
        int num = scanner.nextInt();
        for (int i = 0; i < num; i++) {
            System.out.print("Enter item ID: ");
            String id = scanner.next();
            System.out.print("Enter quantity: ");
            int qty = scanner.nextInt();
            items.put(id, qty);
        }
        return items;
    }

    public void displayOrder(Order order) {
        System.out.println("Order created: " + order);
    }

    public void displayMessage(String message) {
        System.out.println(message);
    }
}
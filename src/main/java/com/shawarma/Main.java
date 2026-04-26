package com.shawarma;

import java.util.Map;

/**
 * Main class for the Shawarma Sales and Inventory Management System.
 * Demonstrates MVC pattern: Model (Item, Customer, Order, Inventory), View (ConsoleView), Controller (this class).
 */
public class Main {
    private final Inventory inventory = new Inventory();
    private final SalesService salesService = new SalesService(inventory);
    private final ConsoleView view = new ConsoleView();

    public static void main(String[] args) {
        Main app = new Main();
        app.initializeInventory();
        app.run();
    }

    private void initializeInventory() {
        // Using Factory pattern to create items
        inventory.addItem(ItemFactory.createShawarma("S001", "Chicken Shawarma", 10.0, 50));
        inventory.addItem(ItemFactory.createShawarma("S002", "Beef Shawarma", 12.0, 40));
        inventory.addItem(ItemFactory.createDrink("D001", "Coke", 2.0, 100));
        inventory.addItem(ItemFactory.createSide("SD001", "Fries", 3.0, 30));
    }

    private void run() {
        boolean running = true;
        while (running) {
            view.displayMenu();
            int choice = view.getChoice();
            switch (choice) {
                case 1:
                    view.displayInventory(inventory.getAllItems());
                    break;
                case 2:
                    Item item = view.getItemDetails();
                    inventory.addItem(item);
                    view.displayMessage("Item added to inventory.");
                    break;
                case 3:
                    Customer customer = view.getCustomerDetails();
                    Map<String, Integer> items = view.getOrderItems();
                    try {
                        Order order = salesService.createOrder(customer, items);
                        view.displayOrder(order);
                    } catch (IllegalArgumentException e) {
                        view.displayMessage("Error: " + e.getMessage());
                    }
                    break;
                case 4:
                    running = false;
                    break;
                default:
                    view.displayMessage("Invalid choice.");
            }
        }
    }
}
package com.shawarma;

import java.util.Map;

/**
 * Main entry point and controller class for the Shawarma Sales and Inventory Management System.
 * 
 * This class implements the Model-View-Controller (MVC) architectural pattern:
 * - Model: Item, Customer, Order, Inventory, and SalesService classes
 * - View: ConsoleView class for user interface
 * - Controller: Main class (this) for coordinating between model and view
 * 
 * The class manages:
 * - Application initialization with sample data
 * - User interaction through the console menu
 * - Business logic flow and error handling
 * 
 * Design Patterns Used:
 * - MVC Pattern: Separation of concerns
 * - Factory Pattern: ItemFactory for object creation
 * - Service Layer: SalesService for business operations
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class Main {
    /** Core inventory system that manages all items */
    private final Inventory inventory = new Inventory();
    
    /** Service layer handling sales operations and orders */
    private final SalesService salesService = new SalesService(inventory);
    
    /** View layer for console user interface */
    private final ConsoleView view = new ConsoleView();

    /**
     * Main entry point for the application.
     * Creates an instance of Main, initializes sample data, and starts the application loop.
     * 
     * @param args command line arguments (not used in this version)
     */
    public static void main(String[] args) {
        Main app = new Main();
        app.initializeInventory();
        app.run();
    }

    /**
     * Initialize the inventory with sample items for demonstration purposes.
     * Uses the ItemFactory to create different types of items.
     * This demonstrates both the Factory pattern and the layered architecture.
     */
    private void initializeInventory() {
        // Create and add shawarma items
        inventory.addItem(ItemFactory.createShawarma("S001", "Chicken Shawarma", 10.0, 50));
        inventory.addItem(ItemFactory.createShawarma("S002", "Beef Shawarma", 12.0, 40));
        
        // Create and add drink items
        inventory.addItem(ItemFactory.createDrink("D001", "Coke", 2.0, 100));
        
        // Create and add side items
        inventory.addItem(ItemFactory.createSide("SD001", "Fries", 3.0, 30));
    }

    /**
     * Main application loop that continuously displays the menu and processes user choices.
     * Implements the command pattern through a switch statement.
     * Handles all user interactions and error cases gracefully.
     * 
     * The loop continues until the user chooses to exit.
     */
    private void run() {
        boolean running = true;
        
        while (running) {
            // Display menu and get user choice
            view.displayMenu();
            int choice = view.getChoice();
            
            // Process user choice through the menu options
            switch (choice) {
                // Option 1: Display current inventory
                case 1:
                    view.displayInventory(inventory.getAllItems());
                    break;
                
                // Option 2: Add new item to inventory
                case 2:
                    Item item = view.getItemDetails();
                    inventory.addItem(item);
                    view.displayMessage("Item added to inventory.");
                    break;
                
                // Option 3: Create a new order
                case 3:
                    Customer customer = view.getCustomerDetails();
                    Map<String, Integer> items = view.getOrderItems();
                    try {
                        // Attempt to create order and display result
                        Order order = salesService.createOrder(customer, items);
                        view.displayOrder(order);
                    } catch (IllegalArgumentException e) {
                        // Handle case where requested items are not available
                        view.displayMessage("Error: " + e.getMessage());
                    }
                    break;
                
                // Option 4: Exit application
                case 4:
                    running = false;
                    view.displayMessage("Thank you for using Shawarma Sales System. Goodbye!");
                    break;
                
                // Invalid option
                default:
                    view.displayMessage("Invalid choice. Please enter a number between 1 and 4.");
            }
        }
    }
}
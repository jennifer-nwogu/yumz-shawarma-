package com.shawarma;

/**
 * Represents a customer in the shawarma sales system.
 * This class stores customer information including unique identifier,
 * name, and contact information. Customers are associated with orders
 * and purchases in the sales system.
 * 
 * @author Shawarma Sales Team
 * @version 1.0
 */
public class Customer {
    /** Unique identifier for this customer */
    private final String id;
    
    /** Full name of the customer */
    private final String name;
    
    /** Contact number of the customer for order updates and queries */
    private final String contact;

    /**
     * Constructor to create a new Customer instance.
     * 
     * @param id unique identifier for the customer
     * @param name the customer's full name
     * @param contact the customer's contact number/email
     */
    public Customer(String id, String name, String contact) {
        this.id = id;
        this.name = name;
        this.contact = contact;
    }

    /**
     * Get the unique identifier of this customer.
     * 
     * @return the customer's ID
     */
    public String getId() {
        return id;
    }

    /**
     * Get the name of this customer.
     * 
     * @return the customer's name
     */
    public String getName() {
        return name;
    }

    /**
     * Get the contact information of this customer.
     * 
     * @return the customer's contact number/email
     */
    public String getContact() {
        return contact;
    }

    /**
     * Generate a string representation of this customer.
     * Useful for logging and debugging purposes.
     * 
     * @return string representation of the customer
     */
    @Override
    public String toString() {
        return "Customer{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", contact='" + contact + '\'' +
                '}';
    }
}
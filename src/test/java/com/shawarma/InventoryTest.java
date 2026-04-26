package com.shawarma;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class InventoryTest {

    @Test
    void testAddAndGetItem() {
        Inventory inventory = new Inventory();
        Item item = new Item("I001", "Test Item", 5.0, 10);
        inventory.addItem(item);

        assertEquals(item, inventory.getItem("I001"));
    }

    @Test
    void testReduceQuantity() {
        Inventory inventory = new Inventory();
        Item item = new Item("I001", "Test Item", 5.0, 10);
        inventory.addItem(item);

        inventory.reduceQuantity("I001", 3);
        assertEquals(7, inventory.getItem("I001").getQuantity());
    }

    @Test
    void testIsAvailable() {
        Inventory inventory = new Inventory();
        Item item = new Item("I001", "Test Item", 5.0, 10);
        inventory.addItem(item);

        assertTrue(inventory.isAvailable("I001", 5));
        assertFalse(inventory.isAvailable("I001", 15));
    }
}
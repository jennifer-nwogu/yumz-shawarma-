/**
 * ItemFactory - Factory Pattern Implementation
 * Creates menu item objects based on category type.
 * Each item type (Shawarma, Drink, Side) has its own structure
 * but is created through a single factory interface.
 */

class ShawarmaItem {
  constructor(id, name, price, quantity) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
    this.category = 'Main';
  }
}

class DrinkItem {
  constructor(id, name, price, quantity) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
    this.category = 'Drink';
  }
}

class SideItem {
  constructor(id, name, price, quantity) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
    this.category = 'Side';
  }
}

class OtherItem {
  constructor(id, name, price, quantity, category) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
    this.category = category || 'Other';
  }
}

/**
 * Factory function: creates the correct item type based on category
 * @param {string} category - Item category (Main, Drink, Side, etc.)
 * @param {object} data - Item data (id, name, price, quantity)
 * @returns {object} The appropriate item instance
 */
function createItem(category, data) {
  const { id, name, price, quantity } = data;
  switch (category) {
    case 'Main':
      return new ShawarmaItem(id, name, price, quantity);
    case 'Drink':
      return new DrinkItem(id, name, price, quantity);
    case 'Side':
      return new SideItem(id, name, price, quantity);
    default:
      return new OtherItem(id, name, price, quantity, category);
  }
}

module.exports = { createItem };

# Software Test Plan for Shawarma Sales and Inventory Management System

## 1. Introduction
This test plan outlines the testing strategy for the Shawarma Sales and Inventory Management System prototype.

## 2. Test Objectives
- Verify functionality of inventory management
- Validate sales order processing
- Ensure data integrity
- Test user interface interactions

## 3. Test Scope
- Unit testing for individual components
- Integration testing for service interactions
- System testing for end-to-end scenarios

## 4. Test Environment
- Java 11
- Maven for build
- JUnit 5 for unit tests
- Console-based interface

## 5. Test Cases

### Unit Tests
- InventoryTest: Tests inventory operations (add, reduce, check availability)

### Integration Tests
- Test order creation with inventory reduction
- Test factory pattern for item creation

### System Tests
- End-to-end order placement
- Inventory management workflow

## 6. Test Execution
Run `mvn test` to execute unit tests.

## 7. Test Results
All unit tests pass. Integration and system tests to be performed manually.

## 8. Defect Tracking
Any defects found will be logged and fixed iteratively.
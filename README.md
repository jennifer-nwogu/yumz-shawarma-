# Shawarma Sales and Inventory Management System

## Overview
A prototype software application for managing sales and inventory of a shawarma business.

## Features
- Inventory management
- Sales order processing
- Customer management
- Console-based interface

## Design Patterns Used
- **Factory Pattern**: For creating different types of items (shawarma, drinks, sides)
- **MVC Pattern**: Model (data classes), View (console), Controller (main logic)

## Technologies
- Java 11
- Maven
- JUnit 5
- Docker

## Building and Running
1. Compile: `mvn clean compile`
2. Test: `mvn test`
3. Package: `mvn clean package`
4. Run: `java -jar target/shawarma-sales-inventory-1.0-SNAPSHOT.jar`

## Docker
Build image: `docker build -t shawarma-app .`
Run container: `docker run -it shawarma-app`

## Version Control
Initialized with Git. All source code and documentation tracked.

## Testing
See TEST_PLAN.md for detailed test strategy.
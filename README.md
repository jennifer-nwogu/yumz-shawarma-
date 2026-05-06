# Shawarma Sales and Inventory Management System

## Overview
A prototype software application for managing sales and inventory of a shawarma business.

## Features
- Inventory management
- Sales order processing
- Customer management
- Console-based interface (Java)
- Web-based interface (Node.js)

## Design Patterns Used
- **Factory Pattern**: For creating different types of items (shawarma, drinks, sides)
- **MVC Pattern**: Model (data classes), View (console/web), Controller (main logic)

## Technologies
- Java 11 (Console App)
- Node.js with Express and EJS (Web App)
- PostgreSQL (Database)
- Maven
- JUnit 5
- Docker

## Building and Running

### Java Console App
1. Compile: `mvn clean compile`
2. Test: `mvn test`
3. Package: `mvn clean package`
4. Run: `java -jar target/shawarma-sales-inventory-1.0-SNAPSHOT.jar`

### Node.js Web App
1. Navigate to web-app directory
2. Install: `npm install`
3. Run: `npm start`
4. Open http://localhost:3001

> If port 3000 is already in use by another application, this web app will start on port 3001.

### Features
- **Modern UI Design**: Gradient backgrounds, card-based layouts, hover effects, and responsive design
- **Inventory Management**: View items in card format, add new items
- **Sales Processing**: Create orders with customer details and item selection
- **Order History**: View past orders in a clean, organized layout

### Database
- The web app uses **PostgreSQL** as its database.
- On first run, `database.js` automatically creates all required tables (`users`, `inventory`, `orders`, `order_items`, `audit_log`) and seeds default data.
- Configure your PostgreSQL connection in `web-app/database.js` (host, user, password, database name).
- A `db.json` file is kept for reference of the initial seed data structure.

### Authentication
- No login is implemented because this prototype is designed as a local sales and inventory management system.
- The interface is intended for trusted staff use, so authentication is not required for the current version.

## Docker
### Java App
Build image: `docker build -t shawarma-java .`
Run container: `docker run -it shawarma-java`

### Web App
Build image: `cd web-app && docker build -t shawarma-web .`
Run container: `docker run -p 3000:3000 shawarma-web`

## Version Control
Initialized with Git. All source code and documentation tracked.

## Testing
See TEST_PLAN.md for detailed test strategy.
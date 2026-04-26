# Use OpenJDK 11 as base image
FROM openjdk:11-jre-slim

# Set working directory
WORKDIR /app

# Copy the JAR file (assuming we build it)
COPY target/shawarma-sales-inventory-1.0-SNAPSHOT.jar app.jar

# Expose port if needed (but console app, maybe not)
# EXPOSE 8080

# Run the application
CMD ["java", "-jar", "app.jar"]
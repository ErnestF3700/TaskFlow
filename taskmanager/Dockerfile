
# ==========================================
# Stage 1: BUILD
# ==========================================
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

# Copy Maven configuration
COPY pom.xml .
COPY .mvn/ .mvn/
COPY mvnw .

# Make Maven Wrapper executable
RUN chmod +x mvnw

# Download dependencies
RUN ./mvnw -B dependency:go-offline

# Copy application source
COPY src/ src/

# Build Spring Boot application
RUN ./mvnw -B clean package -DskipTests


# ==========================================
# Stage 2: RUNTIME
# ==========================================
FROM eclipse-temurin:21-jre AS runtime

WORKDIR /app

# Create non-root user
RUN useradd --system --uid 10001 appuser

# Copy executable JAR from build stage
COPY --from=build --chown=appuser:appuser \
    /app/target/*.jar app.jar

# Run application as non-root
USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]

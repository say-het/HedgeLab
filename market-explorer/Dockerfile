# ============================================================
# HedgeLab Market Explorer — Unified Dockerfile
# Stage 1: Build Frontend (Node)
# Stage 2: Build Backend (Maven/Java)
# Stage 3: Production Runtime (JRE + static assets served by Spring)
# ============================================================

# ---- Stage 1: Frontend Build ----
FROM node:22-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci --prefer-offline 2>/dev/null || npm install
COPY frontend/ ./
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
RUN npm run build

# ---- Stage 2: Backend Build ----
FROM eclipse-temurin:17-jdk-alpine AS backend-build
WORKDIR /app
COPY pom.xml mvnw ./
COPY .mvn/ .mvn/
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B
COPY src/ src/
# Copy frontend build output into Spring Boot static resources
COPY --from=frontend-build /app/frontend/dist/ src/main/resources/static/
RUN ./mvnw package -DskipTests -B

# ---- Stage 3: Production Runtime ----
FROM eclipse-temurin:17-jre-alpine AS runtime
WORKDIR /app
RUN addgroup -S hedgelab && adduser -S hedgelab -G hedgelab
COPY --from=backend-build /app/target/*.jar app.jar
RUN chown -R hedgelab:hedgelab /app
USER hedgelab

EXPOSE 8080

ENV JAVA_OPTS="-Xmx512m -Xms256m"
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]

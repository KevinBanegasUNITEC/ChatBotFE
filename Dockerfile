FROM node:20-alpine

# Labeling should be near top
LABEL version="1.0"
LABEL description="Node.js application Docker image"
LABEL maintainer="kevinandre0504@gmail.com"

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

# Set the working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

RUN mkdir -p /app/node_modules/.cache && \
    chmod -R 777 /app/node_modules

# Install dependencies and curl for healthcheck
RUN npm install && \
    npm ci --only=production && \
    apk add --no-cache curl

# Switch to non-root user BEFORE copying app files
USER node

# Copy application code with proper ownership
COPY --chown=node:node . .

# Expose port
EXPOSE $PORT

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -fs http://localhost:$PORT || exit 1

# Start application
CMD ["npm", "start"]
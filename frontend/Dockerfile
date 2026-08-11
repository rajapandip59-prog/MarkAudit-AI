FROM node:20-alpine

WORKDIR /app

# Copy package configuration
COPY package*.json ./

# Install packages
RUN npm install

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Run Next.js in development mode by default for local compose convenience
CMD ["npm", "run", "dev"]

# Use the official Node.js image as the base image
FROM node:22

# Set the working directory
WORKDIR /usr/src/app

RUN npm install -g pnpm@latest-10

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies including development dependencies
RUN pnpm install

# Use volumes to mount the application code
# VOLUME ["/usr/src/app"]
COPY . .

# Expose the port the app runs on
EXPOSE 3000

# Start the application in development mode
CMD ["pnpm", "run", "start:dev"]

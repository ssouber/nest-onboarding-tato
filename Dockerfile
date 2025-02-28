# Use the official Node.js image as the base image
FROM node:22

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
# COPY package*.json ./

# Install dependencies including development dependencies
# RUN npm install

# Use volumes to mount the application code
VOLUME ["/usr/src/app"]

# Expose the port the app runs on
EXPOSE 3000

# Start the application in development mode
CMD ["npm", "run", "start:dev"]

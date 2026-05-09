# School Management API

This is a Node.js and Express.js based backend application for managing school data. It exposes RESTful APIs to add new schools and fetch a list of schools sorted by their geographical proximity (using the Haversine formula) to a user's current location.

## Tech Stack
- **Node.js** & **Express.js** (Server & Routing)
- **MySQL** (Relational Database via `mysql2/promise`)
- **Joi** (Data Validation)
- **dotenv** (Environment Variable Management)

## Project Structure
```
school-management-api/
│
├── controllers/
│   └── schoolController.js  # API logic, validation, and distance calculation
├── index.js                 # Entry point, Express configuration, and routing
├── db.js                    # MySQL database connection pool setup
├── database.sql             # SQL script for database and table creation
├── package.json             # NPM dependencies and scripts
├── .env.example             # Example environment variables file
├── school_management.postman_collection.json # Postman collection for testing
└── README.md                # Documentation
```

## Setup & Installation

### 1. Prerequisites
- Node.js installed on your machine.
- MySQL Server installed and running locally or remotely.

### 2. Database Setup
Execute the `database.sql` script in your MySQL environment to set up the database and required table:
```sql
CREATE DATABASE IF NOT EXISTS school_management;
USE school_management;
CREATE TABLE IF NOT EXISTS schools (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL
);
```

### 3. Install Dependencies
Open your terminal in the project directory and run:
```bash
npm install
```

### 4. Configure Environment Variables
Rename the `.env.example` file to `.env` (or create a new `.env` file) and provide your actual MySQL credentials:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=school_management
```

### 5. Start the Server
Start the server in development mode (using nodemon):
```bash
npm run dev
```
Start the server in production mode:
```bash
npm start
```
The server should start on `http://localhost:3000`.

## API Documentation

### 1. Add a School
- **Endpoint:** `/addSchool`
- **Method:** `POST`
- **Payload (JSON):**
  ```json
  {
      "name": "Delhi Public School",
      "address": "Sector 45, Gurgaon",
      "latitude": 28.4595,
      "longitude": 77.0266
  }
  ```
- **Response (Success - 201 Created):**
  ```json
  {
      "message": "School added successfully.",
      "schoolId": 1
  }
  ```

### 2. List Schools (Sorted by Proximity)
- **Endpoint:** `/listSchools`
- **Method:** `GET`
- **Query Parameters:** `latitude` and `longitude`
- **Example Request:**
  `http://localhost:3000/listSchools?latitude=28.7041&longitude=77.1025`
- **Response (Success - 200 OK):**
  ```json
  [
      {
          "id": 1,
          "name": "Delhi Public School",
          "address": "Sector 45, Gurgaon",
          "latitude": 28.4595,
          "longitude": 77.0266,
          "distance": 28.53 // Distance in kilometers from the user's location
      }
  ]
  ```

## Postman Testing
A Postman collection `school_management.postman_collection.json` is included in the project root. You can import this file directly into your Postman application to test the APIs.

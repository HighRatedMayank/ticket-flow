# TicketFlow

A production-grade support ticket management system built to demonstrate full-stack engineering best practices.

## Overview
TicketFlow provides a robust interface for users to submit support tickets and a powerful dashboard for administrators to track, manage, and resolve them. The system implements a secure role-based architecture with an emphasis on code quality, scalability, and performance.

### Key Features
- **Authentication & Authorization**: Secure JWT-based access tokens with an HTTP-only refresh token simulation flow, and bcrypt password hashing.
- **Role-Based Access Control**: Admins can view/edit all tickets and change user roles; Regular users can only see and manage their own submissions.
- **Audit Logging**: Every action (create, status change, delete) produces an immutable audit log tracking the actor, changes made, and timestamp.
- **Advanced Querying**: Pagination, status/priority filtering, and text-based search indexing for tickets.
- **Rate Limiting**: Protection against brute-force login attacks.

## Tech Stack
- **Frontend**: Next.js 14 (App Router), React, Lucide Icons, plain CSS with a custom Glassmorphism design system. 
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ORM)
- **Validation**: Joi (Request payload validation)
- **API Documentation**: Swagger (OpenAPI 3.0)
- **Testing**: Jest & Supertest (Test suites utilizing MongoDB Memory Server)

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB connection string (Local or MongoDB Atlas)

### 1. Database Setup
1. Use an existing local MongoDB server or create a free MongoDB Atlas cluster.
2. Get your connection string (e.g., `mongodb://localhost:27017/ticketflow`).

### 2. Backend Setup
```bash
cd backend
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and generated secrets

# Seed the database with the initial Administrator account
npm run seed

# Start the dev server
npm run dev
```
*The backend runs on http://localhost:5000*

### 3. Frontend Setup
```bash
cd frontend
npm install

# Start the dev server
npm run dev
```
*The frontend runs on http://localhost:3000*

## Default User Accounts
If you ran `npm run seed` during setup, an admin account is created:
**Admin:** admin@ticketflow.com | **Password:** AdminPassword123!

## API Documentation
The API is fully documented using Swagger UI.
After starting the backend server, visit:
**Swagger UI:** http://localhost:5000/api-docs

## Running Tests
The backend includes Jest integration tests that use an in-memory MongoDB instance to ensure isolation.
```bash
cd backend
npm test
```

## Scaling Considerations (Architecture Notes)
- **Stateless Authentication**: JWTs allow horizontal scaling of the backend behind a load balancer without maintaining session state.
- **Audit Design pattern**: The Audit Logs are append-only. As logs grow exponentially faster than tickets, they are separated into their own collection, keeping Ticket queries performant.
- **Express Middleware Pipeline**: Utilizing an ErrorHandler middleware, CatchAsync wrappers, and Joi validation ensures separation of concerns.

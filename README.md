@'
# School Campus Portal API

RESTful backend API built with Node.js, Express, Sequelize, and JWT authentication for managing campus departments, announcements, and events.

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** Sequelize (SQLite for local/test execution, PostgreSQL supported)
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, role-based access control (`student` / `admin`)
- **Validation & Testing:** `express-validator`, Jest, Supertest

## Setup & Installation
1. Install dependencies:
   ```bash
   npm install
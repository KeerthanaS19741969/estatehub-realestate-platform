# EstateHub – Real Estate Listing Platform

A full-stack real estate listing platform where users can explore properties, search and filter listings, publish their own properties, and connect with property owners through inquiries.

## Tech Stack

**Frontend**
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS

**Backend**
- Node.js
- Express.js
- TypeScript
- JWT Authentication
- Swagger / OpenAPI
- Multer for image uploads

**Database**
- PostgreSQL

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Access token and refresh token rotation
- Secure HttpOnly refresh token cookie
- Protected API routes
- Logout functionality

### Property Management
- Create, view, update and delete property listings
- Property ownership validation
- Multiple property image uploads
- Property details and image gallery
- Similar property recommendations
- Dashboard to manage listings

### Search and Filtering
- Search by city and locality
- Filter by property type
- Filter by bedrooms and budget
- Sort by price and listing date
- Pagination

### Inquiry Management
- Send inquiries to property owners
- Prevent duplicate inquiries
- Rate limiting
- View received inquiries through the dashboard

### API Documentation
- Interactive Swagger documentation
- API endpoint testing

## Project Structure

```text
real-estate-platform/
├── frontend/
│   └── src/
│       └── app/
├── backend/
│   ├── database/
│   │   └── schema.sql
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js
- npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/KeerthanaS19741969/estatehub-realestate-platform.git
cd estatehub-realestate-platform
```

### 2. Database Setup

1. Install PostgreSQL.
2. Create a database named `real_estate_db`.
3. Open pgAdmin and select the `real_estate_db` database.
4. Open the Query Tool.
5. Open and execute the SQL script at `backend/database/schema.sql`.

The schema file creates the required tables, relationships, constraints and indexes. It does not contain the original database records.

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=3000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

Run:

```bash
npx tsx src/server.ts
```

Backend runs at `http://localhost:3000`.

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

Frontend runs at `http://localhost:3001`.

### 5. API Documentation

Once the backend is running, access Swagger at:

`http://localhost:3000/api-docs`

## Security

- Password hashing with bcrypt
- JWT authentication
- HttpOnly refresh token cookies
- Refresh token rotation and revocation
- Parameterized SQL queries
- Protected routes and ownership checks
- Inquiry rate limiting
- Input validation

## Author

Developed as a Full Stack Web Developer assignment using Next.js, Node.js, Express, TypeScript and PostgreSQL.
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
git clone YOUR_GITHUB_REPOSITORY_URL
cd real-estate-platform
```

### 2. Backend setup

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

Configure PostgreSQL and create the required database and tables before starting the backend.

Run:

```bash
npx tsx src/server.ts
```

Backend runs at `http://localhost:3000`.

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

Frontend runs at `http://localhost:3001`.

### 4. API Documentation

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
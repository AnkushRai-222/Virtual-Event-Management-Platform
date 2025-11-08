# Virtual Event Management Platform

A backend system for managing virtual events, built with Node.js and Express.js. This platform allows users to register, log in, create events, and manage event registrations using in-memory data storage.

## Features

- User authentication with bcrypt password hashing and JWT tokens
- Role-based access (organizers and attendees)
- Event CRUD operations (Create, Read, Update, Delete)
- Event registration with email notifications
- In-memory data storage for users and events

## Installation

1. Clone the repository:
   ```
   git clone https://github.com/AnkushRai-222/Virtual-Event-Management-Platform.git
   cd Virtual-Event-Management-Platform
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory with the following:
   ```
   JWT_SECRET=your_secret_key_here
   EMAIL_USER=your_email@example.com
   EMAIL_PASS=your_email_password
   PORT=3000
   ```

4. Start the server:
   ```
   npm start
   ```
   Or for development:
   ```
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
  - Body: `{ "email": "user@example.com", "password": "password", "name": "User Name", "role": "organizer" | "attendee" }`
- `POST /auth/login` - Login user
  - Body: `{ "email": "user@example.com", "password": "password" }`
  - Returns: `{ "token": "jwt_token" }`

### Events
- `GET /events` - Get all events
- `POST /events` - Create a new event (organizer only)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "title": "Event Title", "date": "2023-12-01", "time": "10:00", "description": "Event description" }`
- `PUT /events/:id` - Update an event (organizer only)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "title": "Updated Title", ... }`
- `DELETE /events/:id` - Delete an event (organizer only)
  - Headers: `Authorization: Bearer <token>`
- `POST /events/:id/register` - Register for an event
  - Headers: `Authorization: Bearer <token>`

## Technologies Used

- Node.js
- Express.js
- bcryptjs for password hashing
- jsonwebtoken for authentication
- nodemailer for email notifications
- dotenv for environment variables
- cors for cross-origin requests

## Project Structure

```
Virtual-Event-Management-Platform/
├── index.js
├── controllers/
│   ├── authController.js
│   └── eventsController.js
├── routes/
│   ├── auth.js
│   └── events.js
├── middleware/
│   └── auth.js
├── utils/
│   └── email.js
├── .env
├── package.json
└── README.md
```

## License

ISC

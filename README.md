# AI Website Builder

An AI-powered website builder that allows users to create stunning websites using natural language descriptions.

## Features

- AI-powered website generation from text descriptions
- Real-time website preview and editing
- Error correction by clicking on elements and describing issues
- User authentication and website management
- Credit-based system for website generation and AI features

## Tech Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JSON Web Tokens (JWT) for authentication
- bcrypt.js for password hashing
- AI APIs (OpenRouter, Gemini, Stability AI, Flux)

### Frontend
- React with React Router
- Axios for API communication
- CSS3 for styling

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- API keys for AI services (optional but recommended)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd ai-website-builder
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

4. Configure environment variables:
   - Copy `.env.example` to `.env` in both backend and frontend directories
   - Update the values in the `.env` files with your configuration

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm start
   ```

3. Open your browser and navigate to `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Websites
- `GET /api/websites` - Get all websites for user
- `POST /api/websites` - Create a new website
- `GET /api/websites/:id` - Get a specific website
- `PUT /api/websites/:id` - Update a website
- `DELETE /api/websites/:id` - Delete a website
- `POST /api/websites/:id/publish` - Publish a website

### AI
- `POST /api/ai/generate` - Generate website from prompt
- `POST /api/ai/fix` - Fix website element issues
- `POST /api/ai/generate-image` - Generate AI images

### Payments
- `GET /api/payments/credits` - Get credit packages
- `POST /api/payments/credits` - Purchase credits
- `GET /api/payments/bots` - Get AI bots
- `POST /api/payments/bots` - Purchase AI bots

## Environment Variables

### Backend (.env)
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT
- `JWT_EXPIRES_IN` - JWT expiration time
- `OPENROUTER_API_KEY` - OpenRouter API key (optional)
- `GEMINI_API_KEY` - Gemini API key (optional)
- `STABILITY_API_KEY` - Stability AI API key (optional)
- `FLUX_API_KEY` - Flux API key (optional)

### Frontend (.env)
- `REACT_APP_API_URL` - Backend API URL

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a pull request

## License

This project is licensed under the MIT License.
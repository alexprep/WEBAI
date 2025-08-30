# Setup and Run Guide

Follow these steps to set up and run the AI Website Builder application:

## Prerequisites

1. Node.js (v14 or higher) installed on your system
2. MongoDB installed locally or access to a MongoDB instance
3. Your API keys for the AI services you want to use

## Setup Instructions

### 1. Install Backend Dependencies

Navigate to the backend directory and install dependencies:

```bash
cd ai-website-builder/backend
npm install
```

### 2. Install Frontend Dependencies

Navigate to the frontend directory and install dependencies:

```bash
cd ../frontend
npm install
```

### 3. Configure Environment Variables

#### Backend Configuration

Update the `ai-website-builder/backend/.env` file with your configuration:

1. **Database**: 
   - If using local MongoDB, keep the default: `MONGODB_URI=mongodb://localhost:27017/ai-website-builder`
   - If using MongoDB Atlas or another cloud provider, update with your connection string

2. **JWT Secret**: 
   - Replace `JWT_SECRET` with a strong secret key for production

3. **AI API Keys**:
   - Uncomment and replace the placeholder values with your actual API keys:
     - `OPENROUTER_API_KEY=your-actual-openrouter-key`
     - `GEMINI_API_KEY=your-actual-gemini-key`
     - `STABILITY_API_KEY=your-actual-stability-key`
     - `FLUX_API_KEY=your-actual-flux-key`

#### Frontend Configuration

The frontend `.env` file is already configured with the default API URL. If you're running the backend on a different port or URL, update it accordingly:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB (if using local instance)

Make sure MongoDB is running on your system:

```bash
# On Windows
net start MongoDB

# On macOS/Linux
mongod
```

### 5. Run the Application

#### Start the Backend Server

```bash
cd ai-website-builder/backend
npm start
```

You should see output similar to:
```
Connected to MongoDB
Server running on port 5000
```

#### Start the Frontend Development Server

```bash
cd ai-website-builder/frontend
npm start
```

The frontend should automatically open in your default browser at `http://localhost:3000`

## Testing the Application

1. Open your browser and navigate to `http://localhost:3000`
2. You should see the landing page
3. Click "Get Started" to go to the signup page
4. Create an account and log in
5. Once logged in, you'll be redirected to the dashboard
6. Click "Let's Start" to begin creating a website
7. Enter a description for your website and click "Generate Website"
8. The AI will generate your website and display a preview

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check your `MONGODB_URI` in the backend `.env` file
   - Verify network connectivity if using a remote MongoDB instance

2. **API Key Errors**:
   - Verify your API keys are correctly entered in the backend `.env` file
   - Check that your API keys have the necessary permissions
   - Ensure there are no extra spaces or characters in your keys

3. **CORS Errors**:
   - The backend is already configured to allow CORS, but if you encounter issues:
     - Check that both frontend and backend are running
     - Verify the `REACT_APP_API_URL` in the frontend `.env` file

4. **Port Conflicts**:
   - If port 5000 or 3000 is already in use, you can change the ports:
     - Backend: Update `PORT` in `backend/.env`
     - Frontend: Add `PORT=3001` to `frontend/.env`

### Checking Application Health

You can verify that the backend is running correctly by visiting:
`http://localhost:5000/api/health`

You should receive a JSON response:
```json
{
  "status": "OK",
  "message": "Server is running"
}
```

## Next Steps

1. Try generating different websites using various prompts
2. Test the error correction feature by clicking on elements and describing issues
3. Explore the dashboard to manage your websites
4. Add more AI services by integrating additional APIs

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in the backend `.env` file
2. Update the `MONGODB_URI` to point to your production database
3. Use a strong `JWT_SECRET`
4. Build the frontend for production:
   ```bash
   cd frontend
   npm run build
   ```
5. The backend will automatically serve the built frontend files in production mode
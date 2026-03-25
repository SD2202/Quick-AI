# Quick-AI Platform Deployment Guide
Follow these instructions to safely deploy your MERN full-stack AI orchestrator.

## Phase 1: Preparation
1. **API Keys**: Ensure you have obtained access tokens for:
   - OpenAI Platform (`OPENAI_API_KEY`)
   - Google AI Studio (`GEMINI_API_KEY`)
   - Anthropic Console (`CLAUDE_API_KEY`)

2. **MongoDB Atlas**:
   - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Get your cluster connection string (e.g., `mongodb+srv://...`).
   - Note down a strong 32+ character string for your `JWT_SECRET`.

## Phase 2: Deploy Backend 

1. Create a Web Service app on [Render](https://render.com) or [Railway](https://railway.app).
2. Connect your GitHub repository.
3. **Settings**:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. **Environment Variables**:
   Add the variables from `backend/.env.example`, but populate them with your real values.
5. Deploy the backend and copy the live URL (e.g., `https://ai-agent-api.onrender.com`).

## Phase 3: Deploy Frontend 

1. Create a new site on [Vercel](https://vercel.com) or [Netlify](https://netlify.com).
2. Connect the same GitHub repository.
3. **Settings**:
   - Framework Preset: `Vite`
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Environment Variables**:
   You need to point the frontend to your live backend. Since Vite uses proxying locally, we need to update `src/api/client.js` in production.
   Modify `frontend/src/api/client.js`:
   ```javascript
   const API = axios.create({
     // In production, use the full backend URL. Locally, use /api
     baseURL: import.meta.env.PROD ? 'https://ai-agent-api.onrender.com/api' : '/api',
     headers: { 'Content-Type': 'application/json' }
   });
   ```
5. Deploy the site.

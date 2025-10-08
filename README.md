# OpenAI Proxy Backend

A secure Node.js backend that acts as a proxy for OpenAI API calls, designed to prevent API key exposure in frontend applications. Deployable on Netlify Functions.

## 🚀 Features

- **Secure API Key Management**: Keeps OpenAI API keys server-side
- **Rate Limiting**: Prevents abuse with configurable rate limits
- **CORS Protection**: Configured for StudyStreak frontend domains
- **Authentication Ready**: Middleware for token-based authentication
- **Multiple Endpoints**: Chat completions, audio transcription, text-to-speech
- **Netlify Functions Compatible**: Easy deployment on Netlify
- **Error Handling**: Comprehensive error handling and logging

## 📁 Project Structure

```
openai-proxy-backend/
├── server.js                 # Express server for local development
├── routes/
│   └── openai.js             # OpenAI API routes
├── netlify/
│   └── functions/
│       └── api.js            # Netlify Functions entry point
├── package.json
├── netlify.toml              # Netlify configuration
├── .env.example              # Environment variables template
└── README.md
```

## 🛠️ Setup Instructions

### 1. Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Add your OpenAI API key:
```env
OPENAI_API_KEY=sk-proj-your-actual-openai-api-key-here
NODE_ENV=production
```

### 2. Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Server runs on http://localhost:3001
```

### 3. Deploy to Netlify

#### Option A: Netlify CLI (Recommended)
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Deploy
netlify deploy --prod
```

#### Option B: Git Integration
1. Push code to GitHub repository
2. Connect repository to Netlify
3. Set environment variables in Netlify dashboard
4. Deploy automatically

## 🔧 API Endpoints

### Chat Completions (AI Assessment)
```
POST /api/openai/chat/completions
```

**Headers:**
```
Authorization: Bearer your-jwt-token
Content-Type: application/json
```

**Body:**
```json
{
  "model": "gpt-3.5-turbo",
  "messages": [
    {
      "role": "system",
      "content": "You are an IELTS writing assessor..."
    },
    {
      "role": "user",
      "content": "Please assess this essay..."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 1000,
  "user": "student_user_id"
}
```

### Audio Transcription (Speaking Assessment)
```
POST /api/openai/audio/transcriptions
```

### Text-to-Speech
```
POST /api/openai/audio/speech
```

### Health Check
```
GET /api/health
```

## 🔐 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS Protection**: Only allowed domains can access
- **Helmet**: Security headers protection
- **Authentication Middleware**: Ready for JWT token verification
- **Input Validation**: Validates all incoming requests
- **Error Sanitization**: Prevents sensitive data leakage

## 🔄 Frontend Integration

Update your React frontend to use the proxy instead of direct OpenAI calls:

### Before (Exposed API Key):
```javascript
const response = await fetch("https://api.openai.com/v1/chat/completions", {
  headers: {
    Authorization: `Bearer ${process.env.REACT_APP_OPEN_AI_SECRET}`, // EXPOSED!
    "Content-Type": "application/json",
  },
  method: "POST",
  body: JSON.stringify(gptBody),
});
```

### After (Secure Proxy):
```javascript
const response = await fetch("https://your-netlify-app.netlify.app/api/openai/chat/completions", {
  headers: {
    Authorization: `Bearer ${authData.accessToken}`, // Your auth token
    "Content-Type": "application/json",
  },
  method: "POST",
  body: JSON.stringify({
    ...gptBody,
    user: authData.userId // For tracking
  }),
});
```

## 🚀 Deployment URLs

After deploying to Netlify, your API will be available at:
```
https://your-app-name.netlify.app/api/openai/chat/completions
https://your-app-name.netlify.app/api/health
```

## 📊 Usage Tracking

The backend includes user tracking for OpenAI requests:
- Each request includes a `user` field for identification
- Logs token usage for monitoring
- Ready for database integration for detailed analytics

## 🔧 Customization

### Add Authentication
Update the `authenticateRequest` middleware in `routes/openai.js` to verify your JWT tokens.

### Add Database Logging
Extend the routes to log requests to your database for usage analytics.

### Custom Rate Limits
Modify rate limiting rules in `server.js` based on your needs.

## 🐛 Troubleshooting

### Common Issues:

1. **CORS Errors**: Add your frontend domain to `corsOptions.origin`
2. **Rate Limit Exceeded**: Adjust limits or implement user-based limiting
3. **OpenAI Quota**: Monitor usage in OpenAI dashboard
4. **Netlify Timeout**: Functions have 10s timeout for free tier

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |
| `NODE_ENV` | Environment (development/production) | No |
| `JWT_SECRET` | JWT secret for authentication | Optional |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | Optional |

## 📞 Support

For issues related to StudyStreak integration, check the main frontend repository documentation.
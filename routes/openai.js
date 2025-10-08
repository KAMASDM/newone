const express = require('express');
const OpenAI = require('openai');
const router = express.Router();

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware to verify API key exists
const verifyApiKey = (req, res, next) => {
  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: 'OpenAI API key not configured',
      message: 'Please set OPENAI_API_KEY environment variable'
    });
  }
  next();
};

// Middleware for authentication (optional - add your own auth logic)
const authenticateRequest = (req, res, next) => {
  // Add your authentication logic here
  // For example, verify JWT token from your StudyStreak backend
  
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({
      error: 'Authorization header missing',
      message: 'Please provide a valid authorization token'
    });
  }

  // For now, we'll just check if the token exists
  // You should implement proper JWT verification here
  const token = authHeader.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({
      error: 'Invalid authorization token'
    });
  }

  // Store user info for logging
  req.user = { token }; // You would decode JWT and get actual user info
  next();
};

// Chat completions endpoint (for AI assessment)
router.post('/chat/completions', verifyApiKey, authenticateRequest, async (req, res) => {
  try {
    const {
      model = 'gpt-3.5-turbo',
      messages,
      temperature = 0.7,
      max_tokens = 1000,
      top_p = 1,
      frequency_penalty = 0,
      presence_penalty = 0,
      user // This should be user ID from your system for tracking
    } = req.body;

    // Validate required fields
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Messages array is required and cannot be empty'
      });
    }

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens,
      top_p,
      frequency_penalty,
      presence_penalty,
      user: user || 'anonymous' // Important for tracking usage
    });

    // Log the request for monitoring (optional)
    console.log(`OpenAI request from user: ${user || 'anonymous'}, tokens used: ${completion.usage?.total_tokens || 'unknown'}`);

    res.json(completion);

  } catch (error) {
    console.error('OpenAI API Error:', error);
    
    if (error.code === 'insufficient_quota') {
      return res.status(429).json({
        error: 'Quota exceeded',
        message: 'OpenAI API quota has been exceeded'
      });
    }
    
    if (error.code === 'rate_limit_exceeded') {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: 'Too many requests to OpenAI API'
      });
    }

    res.status(500).json({
      error: 'OpenAI API Error',
      message: error.message || 'Failed to process AI request'
    });
  }
});

// Audio transcription endpoint (for speaking assessments)
router.post('/audio/transcriptions', verifyApiKey, authenticateRequest, async (req, res) => {
  try {
    const { file, model = 'whisper-1', language, prompt, response_format = 'json' } = req.body;

    if (!file) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Audio file is required'
      });
    }

    const transcription = await openai.audio.transcriptions.create({
      file,
      model,
      language,
      prompt,
      response_format
    });

    res.json(transcription);

  } catch (error) {
    console.error('OpenAI Audio API Error:', error);
    res.status(500).json({
      error: 'OpenAI Audio API Error',
      message: error.message || 'Failed to process audio transcription'
    });
  }
});

// Text-to-speech endpoint (if needed for pronunciation)
router.post('/audio/speech', verifyApiKey, authenticateRequest, async (req, res) => {
  try {
    const { model = 'tts-1', input, voice = 'alloy', response_format = 'mp3', speed = 1.0 } = req.body;

    if (!input) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Text input is required'
      });
    }

    const mp3 = await openai.audio.speech.create({
      model,
      voice,
      input,
      response_format,
      speed
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length
    });
    
    res.send(buffer);

  } catch (error) {
    console.error('OpenAI TTS API Error:', error);
    res.status(500).json({
      error: 'OpenAI TTS API Error',
      message: error.message || 'Failed to generate speech'
    });
  }
});

// Usage monitoring endpoint
router.get('/usage', verifyApiKey, authenticateRequest, async (req, res) => {
  try {
    // This is a placeholder - OpenAI doesn't provide usage endpoint in the API
    // You would need to implement your own usage tracking
    res.json({
      message: 'Usage tracking not implemented',
      suggestion: 'Implement custom usage tracking in your database'
    });
  } catch (error) {
    console.error('Usage API Error:', error);
    res.status(500).json({
      error: 'Usage API Error',
      message: error.message || 'Failed to get usage data'
    });
  }
});

module.exports = router;
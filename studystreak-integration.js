// StudyStreak OpenAI Helper - Secure Version
// Replace your existing openAIHelper.js with this secure version

import ajaxCall from './ajaxCall';

// Configuration
const OPENAI_PROXY_BASE_URL = process.env.REACT_APP_OPENAI_PROXY_URL || 'https://your-netlify-app.netlify.app';

/**
 * Secure OpenAI Chat Completion Call
 * Replaces direct OpenAI API calls with secure proxy calls
 */
export const secureOpenAIAssessment = async (messages, authData, options = {}) => {
  try {
    const {
      model = 'gpt-3.5-turbo',
      temperature = 0.7,
      max_tokens = 1000,
      ...otherOptions
    } = options;

    const requestBody = {
      model,
      messages,
      temperature,
      max_tokens,
      user: authData.userId, // Important for tracking
      ...otherOptions
    };

    // Use your existing ajaxCall helper but point to proxy
    const response = await fetch(`${OPENAI_PROXY_BASE_URL}/api/openai/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      status: response.status,
      isError: false,
      isNetwork: false,
      data
    };

  } catch (error) {
    console.error('Secure OpenAI API Error:', error);
    return {
      status: null,
      isError: true,
      isNetwork: true,
      data: null,
      error
    };
  }
};

/**
 * IELTS Writing Assessment
 * Secure version of your writing assessment function
 */
export const assessIELTSWriting = async (essay, task, authData) => {
  const messages = [
    {
      role: 'system',
      content: `You are an expert IELTS writing assessor. Assess the following ${task} essay based on IELTS criteria: Task Achievement/Response, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy. Provide a band score (1-9) for each criterion and an overall band score.`
    },
    {
      role: 'user',
      content: `Please assess this IELTS ${task} essay:\n\n${essay}`
    }
  ];

  return await secureOpenAIAssessment(messages, authData, {
    temperature: 0.3, // Lower temperature for consistent assessment
    max_tokens: 800
  });
};

/**
 * Speaking Assessment
 * Secure version for speaking response evaluation
 */
export const assessSpeaking = async (transcript, questionType, authData) => {
  const messages = [
    {
      role: 'system',
      content: `You are an expert IELTS/PTE speaking assessor. Evaluate this ${questionType} response for fluency, pronunciation, vocabulary, and grammar. Provide specific feedback and a score.`
    },
    {
      role: 'user',
      content: `Please assess this speaking response:\n\n"${transcript}"`
    }
  ];

  return await secureOpenAIAssessment(messages, authData, {
    temperature: 0.2,
    max_tokens: 600
  });
};

/**
 * PTE Writing Assessment
 * Secure version for PTE-specific writing tasks
 */
export const assessPTEWriting = async (response, taskType, authData) => {
  const messages = [
    {
      role: 'system',
      content: `You are a PTE writing assessor. Evaluate this ${taskType} response based on PTE scoring criteria: Content, Form, Grammar, Vocabulary, and Spelling. Provide detailed feedback and scores.`
    },
    {
      role: 'user',
      content: `Please assess this PTE ${taskType} response:\n\n${response}`
    }
  ];

  return await secureOpenAIAssessment(messages, authData, {
    temperature: 0.3,
    max_tokens: 700
  });
};

/**
 * Audio Transcription (for speaking tests)
 */
export const transcribeAudio = async (audioFile, authData) => {
  try {
    const formData = new FormData();
    formData.append('file', audioFile);
    formData.append('model', 'whisper-1');

    const response = await fetch(`${OPENAI_PROXY_BASE_URL}/api/openai/audio/transcriptions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.accessToken}`,
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return {
      status: response.status,
      isError: false,
      data
    };

  } catch (error) {
    console.error('Audio transcription error:', error);
    return {
      status: null,
      isError: true,
      error
    };
  }
};

/**
 * Migration helper - Update your existing OpenAI calls
 * 
 * BEFORE (Exposed API Key):
 * const response = await fetch("https://api.openai.com/v1/chat/completions", {
 *   headers: {
 *     Authorization: `Bearer ${process.env.REACT_APP_OPEN_AI_SECRET}`,
 *     "Content-Type": "application/json",
 *   },
 *   method: "POST",
 *   body: JSON.stringify(gptBody),
 * });
 * 
 * AFTER (Secure Proxy):
 * const result = await secureOpenAIAssessment(messages, authData, options);
 * 
 */
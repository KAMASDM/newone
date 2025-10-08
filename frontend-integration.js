// Helper function for StudyStreak frontend integration
// Replace your existing openAI helper with this

const PROXY_BASE_URL = process.env.REACT_APP_OPENAI_PROXY_URL || 'https://your-netlify-app.netlify.app';

export const secureOpenAICall = async (gptBody, accessToken, userId) => {
  try {
    const response = await fetch(`${PROXY_BASE_URL}/api/openai/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...gptBody,
        user: userId, // Important for tracking
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Secure OpenAI API Error:', error);
    throw error;
  }
};

// Audio transcription helper
export const secureAudioTranscription = async (audioFile, accessToken, userId) => {
  try {
    const response = await fetch(`${PROXY_BASE_URL}/api/openai/audio/transcriptions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        file: audioFile,
        user: userId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Secure Audio API Error:', error);
    throw error;
  }
};

// Text-to-speech helper
export const secureTextToSpeech = async (text, accessToken, userId, voice = 'alloy') => {
  try {
    const response = await fetch(`${PROXY_BASE_URL}/api/openai/audio/speech`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: text,
        voice: voice,
        user: userId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Returns audio blob
    const audioBlob = await response.blob();
    return audioBlob;

  } catch (error) {
    console.error('Secure TTS API Error:', error);
    throw error;
  }
};
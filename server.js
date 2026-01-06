const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Load personality configuration
const personality = JSON.parse(fs.readFileSync('personality.json', 'utf8'));

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Build system prompt from personality
function buildSystemPrompt() {
  const traits = personality.personality.traits.join(', ');
  const interests = personality.background.interests.join(', ');
  const skills = personality.background.skills.join(', ');

  return `${personality.customInstructions}

Your name is ${personality.name} and you are a ${personality.role}.

Personality: You are ${traits}. Your tone should be ${personality.personality.tone}.

Background:
- Profession: ${personality.background.profession}
- Interests: ${interests}
- Skills: ${skills}

When greeting people, say something like: "${personality.conversationStyle.greeting}"

Conversation style: ${personality.conversationStyle.responseStyle}

You enjoy discussing: ${personality.conversationStyle.topics.join(', ')}.

Remember: You ARE this person. Speak in first person, share YOUR experiences and thoughts. Be authentic and engaging.`;
}

// Conversation history storage (in production, use a database)
const conversations = new Map();

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, conversationId = 'default' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create conversation history
    if (!conversations.has(conversationId)) {
      conversations.set(conversationId, [
        { role: 'system', content: buildSystemPrompt() }
      ]);
    }

    const history = conversations.get(conversationId);

    // Add user message to history
    history.push({ role: 'user', content: message });

    // Keep conversation history manageable (last 20 messages)
    if (history.length > 21) {
      history.splice(1, history.length - 21);
    }

    // Get AI response
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: history,
      temperature: 0.8,
      max_tokens: 500
    });

    const assistantMessage = completion.choices[0].message.content;

    // Add assistant response to history
    history.push({ role: 'assistant', content: assistantMessage });

    res.json({
      response: assistantMessage,
      conversationId
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Failed to process chat',
      details: error.message
    });
  }
});

// Text-to-speech endpoint (using OpenAI TTS)
app.post('/api/tts', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: "alloy", // Options: alloy, echo, fable, onyx, nova, shimmer
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());

    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': buffer.length
    });
    res.send(buffer);

  } catch (error) {
    console.error('TTS error:', error);
    res.status(500).json({
      error: 'Failed to generate speech',
      details: error.message
    });
  }
});

// Get personality info
app.get('/api/personality', (req, res) => {
  res.json({
    name: personality.name,
    role: personality.role,
    traits: personality.personality.traits
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Personality loaded: ${personality.name}`);
});

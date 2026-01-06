# Personal Website V2V Chatbot

A kick-ass personal website featuring a voice-to-voice (V2V) chatbot that speaks as if it's you! Built with modern web technologies and AI-powered conversation.

## Features

- **Voice-to-Voice Chat**: Talk naturally with your AI assistant using speech recognition and text-to-speech
- **Personalized Responses**: The chatbot speaks as YOU, with your personality, knowledge, and style
- **Modern UI/UX**: Sleek, responsive design with dark/light mode
- **Real-time Conversations**: Instant responses with typing indicators and smooth animations
- **Voice Visualization**: Animated sound bars during voice input
- **Conversation History**: Maintains context throughout the chat session
- **Customizable Personality**: Easy configuration through JSON file

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express
- **AI**: OpenAI GPT-4 for conversation, OpenAI TTS for voice
- **Speech**: Web Speech API for voice recognition
- **Styling**: Modern CSS with gradient animations and transitions

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- OpenAI API key (get one at https://platform.openai.com)
- Modern browser with Web Speech API support (Chrome, Edge, Safari)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=your_actual_api_key_here
PORT=3000
```

### 3. Customize Your Personality

Edit `personality.json` to define how the chatbot should speak as you:

```json
{
  "name": "Your Name",
  "role": "Your Role/Title",
  "personality": {
    "traits": ["trait1", "trait2", "trait3"],
    "tone": "your communication style"
  },
  "background": {
    "profession": "Your profession",
    "interests": ["interest1", "interest2"],
    "skills": ["skill1", "skill2"]
  },
  "conversationStyle": {
    "greeting": "Your greeting message",
    "responseStyle": "How you respond to people",
    "topics": ["topics you like to discuss"]
  }
}
```

### 4. Run the Application

Development mode with auto-restart:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### 5. Open in Browser

Navigate to `http://localhost:3000`

## Usage

### Voice Chat
1. Click the microphone button
2. Grant microphone permissions when prompted
3. Speak your message
4. The AI will respond in text and voice

### Text Chat
1. Type your message in the input field
2. Press Enter or click the send button
3. Receive instant responses

### Settings
- Click the gear icon in the top-right corner
- Toggle voice responses on/off
- Switch between dark/light mode
- Clear conversation history

## Project Structure

```
.
├── public/
│   ├── index.html       # Main HTML file
│   ├── styles.css       # Styling and animations
│   └── app.js           # Frontend JavaScript logic
├── server.js            # Express backend server
├── personality.json     # Chatbot personality configuration
├── package.json         # Node dependencies
├── .env.example         # Environment variables template
└── README.md           # This file
```

## API Endpoints

### POST /api/chat
Send a message and get AI response

**Request:**
```json
{
  "message": "Hello!",
  "conversationId": "conv_123"
}
```

**Response:**
```json
{
  "response": "Hey! Great to talk with you!",
  "conversationId": "conv_123"
}
```

### POST /api/tts
Convert text to speech

**Request:**
```json
{
  "text": "Hello, how are you?"
}
```

**Response:** Audio file (MP3)

### GET /api/personality
Get personality information

**Response:**
```json
{
  "name": "Your Name",
  "role": "Your Role",
  "traits": ["trait1", "trait2"]
}
```

## Customization

### Change AI Voice
Edit `server.js` line with TTS voice options:
```javascript
voice: "alloy" // Options: alloy, echo, fable, onyx, nova, shimmer
```

### Adjust AI Creativity
Edit `server.js` temperature setting:
```javascript
temperature: 0.8 // Range: 0.0 (focused) to 2.0 (creative)
```

### Modify UI Colors
Edit CSS variables in `public/styles.css`:
```css
:root {
  --primary-color: #6366f1;
  --primary-dark: #4f46e5;
  --primary-light: #818cf8;
  /* ... more colors */
}
```

## Browser Compatibility

- **Chrome/Edge**: Full support
- **Safari**: Full support
- **Firefox**: Text chat only (Web Speech API limited)
- **Mobile**: Best on Chrome/Safari mobile

## Troubleshooting

### Microphone Not Working
- Ensure HTTPS (required for speech recognition)
- Grant microphone permissions
- Check browser compatibility

### API Errors
- Verify OpenAI API key is correct
- Check API key has sufficient credits
- Ensure internet connection is stable

### Voice Not Playing
- Check browser audio permissions
- Verify speaker/headphone connection
- Try toggling voice responses in settings

## Performance Tips

- Conversation history is limited to 20 messages to optimize API calls
- Audio files are streamed and cleaned up automatically
- Use the "Clear Conversation" button to reset context

## Security Notes

- Never commit `.env` file to version control
- Keep your API key secure
- Consider rate limiting for production use
- Add authentication for public deployments

## Future Enhancements

- [ ] Support for multiple AI providers (Anthropic Claude, etc.)
- [ ] Custom voice cloning
- [ ] Multi-language support
- [ ] Conversation export/import
- [ ] Mobile app version
- [ ] Video chat integration

## License

MIT License - Feel free to use this for your personal website!

## Credits

Built with love using OpenAI's GPT-4 and TTS APIs.

## Support

For issues or questions, please open an issue on GitHub.

---

**Enjoy your kick-ass personal V2V chatbot!** 🚀

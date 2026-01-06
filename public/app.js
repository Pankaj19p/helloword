// API Configuration
const API_BASE = window.location.origin;

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const textInput = document.getElementById('textInput');
const sendButton = document.getElementById('sendButton');
const voiceButton = document.getElementById('voiceButton');
const statusText = document.getElementById('statusText');
const voiceVisualizer = document.getElementById('voiceVisualizer');
const profileName = document.getElementById('profileName');
const profileRole = document.getElementById('profileRole');
const avatarInitial = document.getElementById('avatarInitial');
const settingsToggle = document.getElementById('settingsToggle');
const settingsPanel = document.getElementById('settingsPanel');
const voiceToggle = document.getElementById('voiceToggle');
const darkModeToggle = document.getElementById('darkModeToggle');
const clearChatBtn = document.getElementById('clearChat');

// State
let isListening = false;
let recognition = null;
let conversationId = generateConversationId();
let autoPlayVoice = true;
let currentAudio = null;

// Initialize Speech Recognition
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        isListening = true;
        voiceButton.classList.add('listening');
        voiceVisualizer.classList.add('active');
        updateStatus('Listening...');
    };

    recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
            .map(result => result[0])
            .map(result => result.transcript)
            .join('');

        if (event.results[0].isFinal) {
            handleUserInput(transcript, 'voice');
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        stopListening();
        updateStatus(`Error: ${event.error}`);
    };

    recognition.onend = () => {
        stopListening();
    };
}

// Initialize
async function initialize() {
    try {
        const response = await fetch(`${API_BASE}/api/personality`);
        const data = await response.json();

        profileName.textContent = data.name;
        profileRole.textContent = data.role;
        avatarInitial.textContent = data.name.charAt(0).toUpperCase();

        updateStatus('Ready to chat');
    } catch (error) {
        console.error('Failed to load personality:', error);
        profileName.textContent = 'AI Assistant';
        updateStatus('Ready to chat');
    }
}

// Event Listeners
voiceButton.addEventListener('click', toggleVoiceRecognition);
sendButton.addEventListener('click', () => handleUserInput(textInput.value, 'text'));
textInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleUserInput(textInput.value, 'text');
    }
});

settingsToggle.addEventListener('click', () => {
    settingsPanel.classList.toggle('open');
});

voiceToggle.addEventListener('change', (e) => {
    autoPlayVoice = e.target.checked;
});

darkModeToggle.addEventListener('change', (e) => {
    document.body.classList.toggle('light-mode', !e.target.checked);
});

clearChatBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear the conversation?')) {
        clearConversation();
    }
});

// Voice Recognition Functions
function toggleVoiceRecognition() {
    if (!recognition) {
        alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
        return;
    }

    if (isListening) {
        stopListening();
    } else {
        startListening();
    }
}

function startListening() {
    try {
        recognition.start();
    } catch (error) {
        console.error('Error starting recognition:', error);
    }
}

function stopListening() {
    isListening = false;
    voiceButton.classList.remove('listening');
    voiceVisualizer.classList.remove('active');
    updateStatus('Ready to chat');
}

// Chat Functions
async function handleUserInput(message, source) {
    message = message.trim();
    if (!message) return;

    // Clear input
    textInput.value = '';

    // Add user message to chat
    addMessage(message, 'user');

    // Show typing indicator
    const typingId = showTypingIndicator();

    try {
        // Send to API
        const response = await fetch(`${API_BASE}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message,
                conversationId
            })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();

        // Remove typing indicator
        removeTypingIndicator(typingId);

        // Add assistant message
        addMessage(data.response, 'assistant');

        // Play voice response if enabled
        if (autoPlayVoice && source === 'voice') {
            await playVoiceResponse(data.response);
        }

        updateStatus('Ready to chat');

    } catch (error) {
        console.error('Chat error:', error);
        removeTypingIndicator(typingId);
        addMessage('Sorry, I encountered an error. Please try again.', 'assistant', true);
        updateStatus('Error occurred');
    }
}

function addMessage(text, sender, isError = false) {
    // Remove welcome message if it exists
    const welcomeMessage = chatMessages.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    if (isError) {
        bubbleDiv.style.background = 'var(--danger)';
        bubbleDiv.style.color = 'white';
    }
    bubbleDiv.textContent = text;

    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    bubbleDiv.appendChild(timeDiv);
    messageDiv.appendChild(bubbleDiv);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    messageDiv.id = 'typing-indicator-' + Date.now();

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';

    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.innerHTML = '<span></span><span></span><span></span>';

    bubbleDiv.appendChild(typingDiv);
    messageDiv.appendChild(bubbleDiv);
    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageDiv.id;
}

function removeTypingIndicator(id) {
    const indicator = document.getElementById(id);
    if (indicator) {
        indicator.remove();
    }
}

// Voice Response
async function playVoiceResponse(text) {
    try {
        updateStatus('Generating voice...');

        const response = await fetch(`${API_BASE}/api/tts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            throw new Error('TTS failed');
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);

        // Stop current audio if playing
        if (currentAudio) {
            currentAudio.pause();
            currentAudio = null;
        }

        currentAudio = new Audio(audioUrl);

        currentAudio.onplay = () => {
            updateStatus('Speaking...');
        };

        currentAudio.onended = () => {
            updateStatus('Ready to chat');
            URL.revokeObjectURL(audioUrl);
            currentAudio = null;
        };

        currentAudio.onerror = () => {
            updateStatus('Voice playback error');
            URL.revokeObjectURL(audioUrl);
            currentAudio = null;
        };

        await currentAudio.play();

    } catch (error) {
        console.error('TTS error:', error);
        updateStatus('Voice unavailable');
    }
}

// Utility Functions
function updateStatus(message) {
    statusText.textContent = message;
}

function generateConversationId() {
    return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function clearConversation() {
    conversationId = generateConversationId();
    chatMessages.innerHTML = `
        <div class="welcome-message">
            <div class="wave-animation">👋</div>
            <h2>Welcome to my personal AI assistant!</h2>
            <p>Click the microphone to start a voice conversation, or type a message below.</p>
        </div>
    `;
    updateStatus('Conversation cleared');
    setTimeout(() => updateStatus('Ready to chat'), 2000);
}

// Close settings panel when clicking outside
document.addEventListener('click', (e) => {
    if (!settingsPanel.contains(e.target) && !settingsToggle.contains(e.target)) {
        settingsPanel.classList.remove('open');
    }
});

// Initialize app
initialize();

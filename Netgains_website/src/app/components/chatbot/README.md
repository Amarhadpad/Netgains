# NetGains AI Chatbot Assistant

## Overview
An enterprise-grade AI chatbot interface for the NetGains B2B SaaS platform. The chatbot serves as a Product Assistant & Support Agent, helping users learn about products, compare solutions, and get answers about pricing and features.

## Features

### 🎯 Core Functionality
- **Product Knowledge**: Answers questions about all NetGains products (Google Workspace, Microsoft 365, DNSSync, SpamFence, DLP)
- **Smart Responses**: Context-aware responses based on user queries
- **Quick Prompts**: Suggested questions for easy exploration
- **Typing Indicators**: Visual feedback during AI response generation
- **Message History**: Persistent conversation within the session

### 🎨 Design Features
- **Floating Widget**: Unobtrusive bottom-right placement
- **Smooth Animations**: Motion/React powered transitions
- **Enterprise Styling**: Clean, professional look with NetGains branding
- **Responsive Layout**: Optimized for desktop (mobile full-screen ready)
- **Accessibility**: Proper ARIA labels and keyboard navigation

### 📱 UI Components

#### Closed State
- Circular floating button (64px × 64px)
- Sparkle icon with pulsing animation
- Hover tooltip: "Ask our AI Assistant"
- Gradient background (#1a73e8 to #1557b0)

#### Open State (380px × 600px)
- **Header**: AI avatar, title, minimize/close buttons
- **Chat Area**: Scrollable message history with user/AI bubbles
- **Quick Prompts**: 4 suggested questions (shown initially)
- **Input Area**: Text field with send button and voice icon (future)
- **Footer**: "Powered by AI" indicator

## Implementation

### Usage
The ChatWidget is automatically included in the main App component and appears on all pages.

```tsx
import { ChatWidget } from './components/chatbot/ChatWidget';

// In your App.tsx
<ChatWidget />
```

### Message Types
```tsx
interface Message {
  id: string;
  type: 'user' | 'ai';
  text: string;
  timestamp: Date;
}
```

### Customization

#### Quick Prompts
Edit the `quickPrompts` array in `ChatWidget.tsx`:
```tsx
const quickPrompts = [
  "What is DNSSync?",
  "Compare Microsoft 365 vs Google Workspace",
  // Add your own...
];
```

#### AI Responses
The `getAIResponse()` function contains the chatbot logic. Currently uses pattern matching, but can be replaced with actual AI API calls:

```tsx
const getAIResponse = (userText: string): string => {
  // Replace this with your AI API integration
  // Example: OpenAI, Anthropic, custom LLM, etc.
};
```

## Integration with Real AI

### Steps to Connect Live AI

1. **Install AI SDK** (if using streaming responses):
```bash
pnpm install ai openai
```

2. **Replace the simulated response** in `handleSendMessage`:
```tsx
// Current (simulated):
setTimeout(() => {
  const aiResponse = getAIResponse(text);
  // ...
}, 1500);

// Replace with real AI streaming:
const response = await fetch('/api/chat', {
  method: 'POST',
  body: JSON.stringify({ message: text })
});
const reader = response.body?.getReader();
// Stream response tokens...
```

3. **Add environment variables**:
```env
VITE_OPENAI_API_KEY=your_key_here
```

## Styling

### Color Scheme
- Primary Blue: `#1a73e8`
- Darker Blue: `#1557b0`
- White: `#ffffff`
- Gray backgrounds: `#f9fafb`, `#f3f4f6`

### Animations
- Entry/exit: Spring animation (stiffness: 300, damping: 30)
- Hover effects: Scale 1.05-1.1
- Typing indicator: Bouncing dots
- Pulse effect: 2s infinite

## Development Notes

### Future Enhancements
- [ ] Voice input integration
- [ ] Mobile full-screen slide-up mode
- [ ] Chat history persistence (localStorage/database)
- [ ] File upload support
- [ ] Multi-language support
- [ ] Sentiment analysis
- [ ] Agent handoff to human support
- [ ] Analytics tracking (user queries, satisfaction)

### Testing
Test the chatbot with these queries:
- "What is DNSSync?"
- "Compare Google Workspace and Microsoft 365"
- "How much does it cost?"
- "Which product is best for my business?"
- "Tell me about email security"

## Browser Support
- Chrome/Edge: ✅
- Firefox: ✅
- Safari: ✅
- Mobile browsers: ✅ (ready for full-screen implementation)

## Accessibility
- Keyboard navigation support
- Focus management
- Screen reader friendly
- WCAG 2.1 AA compliant

## License
Proprietary - NetGains Enterprise

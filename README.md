# AI Chat Application

A powerful AI chat application built with Next.js, TypeScript, and shadcnUI components. This application supports multiple AI providers including OpenAI, OpenRouter, Hugging Face, and Groq, with advanced features for customization and control.

![AI Chat App](https://via.placeholder.com/800x400?text=AI+Chat+Application)

## Features

### 🚀 Core Features
- **Multi-Provider Support**: OpenAI, OpenRouter, Hugging Face, Groq
- **Model Selection**: Dynamic model fetching with detailed information
- **Real-time Chat**: Streaming responses for supported providers
- **Session Management**: Persistent chat history with multiple conversations
- **Advanced Parameters**: Temperature, top-p, max tokens, frequency/presence penalties

### 🎨 User Interface
- **Modern Design**: Clean, professional interface using shadcnUI components
- **Three-Column Layout**: Sidebar navigation, chat area, and settings panel
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Neutral Theme**: Professional color scheme optimized for long sessions
- **Markdown Support**: Full markdown rendering with code highlighting and math support

### 🛠️ Advanced Features
- **System Prompts**: Custom AI persona and behavior configuration
- **File Attachments**: Upload and process documents and images
- **Voice Input**: Voice-to-text functionality for hands-free interaction
- **Text-to-Speech**: Listen to AI responses
- **Token Usage Tracking**: Monitor API usage and costs
- **API Key Management**: Secure local storage of provider credentials

### 📝 Content Support
- **Code Highlighting**: Syntax highlighting for multiple programming languages
- **Math Rendering**: LaTeX math expressions via KaTeX
- **Tables**: Rich table rendering with proper styling
- **Lists and Formatting**: Full markdown formatting support
- **Copy to Clipboard**: Easy copying of code blocks and content

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Markdown**: React Markdown with GFM and Math support
- **Code Highlighting**: React Syntax Highlighter with Prism
- **Math Rendering**: KaTeX
- **State Management**: React Hooks with localStorage persistence

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ai-chat-app.git
   cd ai-chat-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
npm start
```

## Configuration

### API Keys Setup

1. **Open the application** in your browser
2. **Click the API Configuration button** (key icon) in the header
3. **Enter your API keys** for supported providers:
   - **OpenAI**: Get your key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - **OpenRouter**: Get your key from [OpenRouter](https://openrouter.ai/keys)
   - **Groq**: Get your key from [Groq Console](https://console.groq.com/keys)
   - **Hugging Face**: Get your key from [Hugging Face Settings](https://huggingface.co/settings/tokens)

4. **Test connections** using the "Test" buttons
5. **Save configuration**

### Model Selection

1. **Click the model selector** in the header
2. **Browse available models** grouped by provider
3. **Use search** to find specific models
4. **View model details** including context length and pricing
5. **Select your preferred model** for the current conversation

## Usage Guide

### Starting a Conversation

1. **Configure API keys** for your preferred providers
2. **Click "New Chat"** to start a conversation
3. **Select a model** from the dropdown in the header
4. **Type your message** in the input field at the bottom
5. **Press Enter** or click the send button

### Advanced Features

#### System Prompts
- Configure AI behavior in the right sidebar
- Set custom instructions and persona
- Control response style and tone

#### Parameters
- **Temperature**: Control randomness (0.0 = focused, 2.0 = creative)
- **Top P**: Nucleus sampling for token selection
- **Max Tokens**: Maximum response length
- **Frequency Penalty**: Reduce repetitive responses
- **Presence Penalty**: Encourage new topics

#### File Attachments
- Click the paperclip icon in the chat input
- Upload supported files (PDF, TXT, MD, DOC, images)
- Files are processed based on provider capabilities

#### Voice Features
- **Voice Input**: Click the microphone to record speech
- **Text-to-Speech**: Click the speaker icon to hear responses

### Session Management

- **Create multiple conversations** using the "New Chat" button
- **Browse recent conversations** in the left sidebar
- **Search conversations** using the search box
- **Delete conversations** with the trash icon
- **Auto-save**: All conversations are saved locally

## API Provider Integration

### OpenAI
- Supports GPT-4, GPT-3.5-turbo
- Full streaming support
- Comprehensive model list

### OpenRouter
- Access to multiple AI models from various providers
- Competitive pricing
- Real-time model availability

### Groq
- Ultra-fast inference
- Llama 2 and Mixtral models
- Excellent for real-time applications

### Hugging Face
- Open-source models
- Free tier available
- Community-driven models

## Development

### Project Structure

```
src/
├── app/                 # Next.js App Router pages
├── components/          # React components
│   ├── ui/             # shadcnUI base components
│   ├── chat/           # Chat-related components
│   ├── sidebar/        # Sidebar components
│   └── settings/       # Settings components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and configurations
└── types/              # TypeScript type definitions
```

### Key Components

- **MainLayout**: Main application layout with three-column design
- **ChatContainer**: Chat interface with message display and input
- **ModelSelector**: Dynamic model selection with provider filtering
- **APIKeyModal**: Secure API key configuration
- **RightSidebar**: Advanced parameters and settings

### Customization

#### Adding New Providers
1. **Add provider configuration** in `src/lib/providers.ts`
2. **Update API service** in `src/lib/api.ts`
3. **Add UI components** for provider-specific features

#### Styling
- **Theme**: Modify CSS variables in `src/app/globals.css`
- **Colors**: Update Tailwind configuration in `tailwind.config.js`
- **Components**: Customize shadcnUI components in `src/components/ui/`

#### Features
- **New parameters**: Extend `ChatParameters` type and UI
- **File types**: Add support for additional file formats
- **Voice features**: Integrate with Web Speech API

## Security & Privacy

- **Local Storage**: API keys are stored locally in your browser
- **No Server Storage**: Keys are never transmitted to our servers
- **Direct API Calls**: Requests go directly from your browser to AI providers
- **HTTPS Only**: All communications use encrypted connections

## Performance

- **Streaming Responses**: Real-time content delivery for supported providers
- **Lazy Loading**: Components load on demand for faster initial page load
- **Caching**: API responses and models are cached locally
- **Optimized Bundles**: Code splitting and tree shaking for minimal bundle size

## Troubleshooting

### Common Issues

**API Keys Not Working**
- Verify keys are correct and have proper permissions
- Check provider quotas and billing status
- Test with the built-in connection tester

**Models Not Loading**
- Ensure API key is configured for the provider
- Check network connectivity
- Verify provider service status

**Streaming Not Working**
- Confirm provider supports streaming
- Check browser compatibility
- Disable browser extensions that might interfere

**Performance Issues**
- Clear browser cache and localStorage
- Check system resources and available memory
- Try disabling browser extensions

### Browser Compatibility

- **Chrome/Edge**: Full support
- **Firefox**: Full support  
- **Safari**: Full support with some limitations
- **Mobile Browsers**: Responsive design with touch optimizations

## Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Development Setup

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Lint code
npm run lint
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Report bugs and request features via GitHub Issues
- **Discussions**: Join our community discussions
- **Email**: Contact us at support@example.com

## Acknowledgments

- **shadcn/ui** for the excellent component library
- **Radix UI** for accessible primitives
- **Tailwind CSS** for the utility-first styling approach
- **Next.js** team for the amazing React framework
- **All AI providers** for making their APIs available

---

Built with ❤️ by **MiniMax Agent**
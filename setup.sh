#!/bin/bash

# AI Chat App Setup Script
echo "🚀 Setting up AI Chat Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Check if .env.local exists and create if not
if [ ! -f ".env.local" ]; then
    echo "📝 Creating .env.local file..."
    cat > .env.local << EOF
# AI Chat App Environment Variables
# Add your API keys here for local development

# OpenAI API Key
# OPENAI_API_KEY=your_openai_key_here

# OpenRouter API Key  
# OPENROUTER_API_KEY=your_openrouter_key_here

# Groq API Key
# GROQ_API_KEY=your_groq_key_here

# Hugging Face API Key
# HUGGINGFACE_API_KEY=your_huggingface_key_here
EOF
    echo "✅ Created .env.local file"
else
    echo "✅ .env.local file already exists"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Run 'npm run dev' to start the development server"
echo "2. Open http://localhost:3000 in your browser"
echo "3. Configure your API keys by clicking the API Configuration button"
echo ""
echo "Available commands:"
echo "  npm run dev     - Start development server"
echo "  npm run build   - Build for production"
echo "  npm start       - Start production server"
echo "  npm run lint    - Run ESLint"
echo ""
echo "Happy coding! 🚀"
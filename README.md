# Voice-Activated AI Assistant

A Node.js implementation of a voice-activated AI assistant with scheduling capabilities, inspired by the original Python version.

## Features

- 🗣️ Text-based command interface (with Web Speech API integration ready)
- 📅 Meeting scheduling with reminders
- ⏰ Custom reminders and recurring tasks
- 📧 Email check reminders
- 🔄 Background task scheduling
- 💬 Natural language command processing

## Available Commands

- **Schedule Meeting**: `"schedule meeting"` or `"schedule meeting in 2 hours"`
- **Set Reminders**: `"remind me to call John"` or `"remind me about emails"`
- **View Schedule**: `"show schedule"` or `"list tasks"`
- **Help**: `"help"` - Show available commands
- **Exit**: `"stop"`, `"quit"`, or `"exit"`

## Installation

```bash
npm install
```

## Usage

```bash
npm start
```

## Architecture

### Core Components

1. **VoiceAssistant Class**: Main assistant logic
2. **Command Handler**: Processes natural language commands
3. **Scheduler**: Manages recurring tasks and reminders
4. **Speech Interface**: Text-based with Web API integration ready

### Web Speech API Integration

For browser deployments, the `WebSpeechAssistant` class provides:
- Real speech recognition using `webkitSpeechRecognition`
- Text-to-speech using `SpeechSynthesisUtterance`
- Continuous listening capabilities

## Deployment Options

### Node.js Server
Run as a command-line application with text input.

### Web Application
Deploy with Web Speech API for actual voice interaction:
- Speech-to-text recognition
- Text-to-speech synthesis
- Real-time voice commands

## Extending the Assistant

Add new commands by extending the `handleCommand` method:

```javascript
else if (command.includes('weather')) {
  await this.getWeather();
}
```

## Technical Notes

- Uses `node-schedule` for task scheduling
- Readline interface for text input
- Graceful shutdown handling
- Error handling and recovery
- Modular architecture for easy extension

## Future Enhancements

- Calendar API integration (Google Calendar, Outlook)
- Voice biometrics for security
- Natural language processing improvements
- Database persistence for tasks
- Multi-language support
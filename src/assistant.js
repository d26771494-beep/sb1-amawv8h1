import readline from 'readline';
import schedule from 'node-schedule';
import { EmailHandler } from './email-handler.js';
import { MessageHandler } from './message-handler.js';
import { AppLauncher } from './app-launcher.js';

class VoiceAssistant {
  constructor() {
    this.isRunning = true;
    this.speechRate = 150;
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    this.emailHandler = new EmailHandler();
    this.messageHandler = new MessageHandler();
    this.appLauncher = new AppLauncher();

    this.init();
  }

  async init() {
    console.log('🤖 AI Assistant initializing...');
    await this.speak("AI Assistant ready. Type your command or say 'help' for available commands.");
    this.startListening();
  }

  // Simulate text-to-speech (in real implementation, use Web Speech API)
  async speak(text) {
    console.log(`🔊 Assistant: ${text}`);
    
    // Simulate speech delay based on text length and speech rate
    const wordsPerMinute = this.speechRate;
    const words = text.split(' ').length;
    const speakingTime = (words / wordsPerMinute) * 60 * 1000;
    
    await new Promise(resolve => setTimeout(resolve, Math.max(500, speakingTime)));
  }

  // Simulate speech recognition (in real implementation, use Web Speech API)
  listen() {
    return new Promise((resolve) => {
      console.log('\n👂 Listening for command...');
      this.rl.question('> ', (input) => {
        const command = input.toLowerCase().trim();
        console.log(`📝 You said: ${command}`);
        resolve(command);
      });
    });
  }

  async handleCommand(command) {
    if (!command) {
      await this.speak("Sorry, I didn't catch that. Please try again.");
      return true;
    }

    if (command.includes('write') && (command.includes('email') || command.includes('mail'))) {
      await this.handleEmailComposition();
    }

    else if (command.includes('send') && (command.includes('message') || command.includes('text'))) {
      await this.handleMessageSending();
    }

    else if (command.includes('open') || command.includes('launch') || command.includes('start')) {
      await this.handleAppLaunch(command);
    }

    else if (command.includes('list apps') || command.includes('show apps')) {
      await this.showAvailableApps();
    }

    else if (command.includes('show drafts') || command.includes('list drafts')) {
      await this.showEmailDrafts();
    }

    else if (command.includes('show messages')) {
      await this.showMessages();
    }

    else if (command.includes('schedule') && command.includes('meeting')) {
      await this.speak("Scheduling a meeting. What time would you like?");
      const timeInput = await this.listen();

      if (timeInput.includes('hour') || timeInput.includes(':')) {
        await this.scheduleMeeting(timeInput);
      } else {
        await this.speak("Please specify a valid time.");
      }
    }

    else if (command.includes('remind') && command.includes('email')) {
      await this.speak("Setting reminder to check emails every hour.");
      this.scheduleEmailReminder();
    }

    else if (command.includes('remind me')) {
      const reminder = command.replace('remind me to', '').trim();
      await this.speak(`Setting reminder: ${reminder}`);
      this.scheduleCustomReminder(reminder);
    }

    else if (command.includes('show schedule') || command.includes('list tasks')) {
      this.showScheduledTasks();
    }

    else if (command.includes('help')) {
      await this.showHelp();
    }

    else if (command.includes('stop') || command.includes('quit') || command.includes('exit')) {
      await this.speak("Shutting down. Goodbye!");
      return false;
    }

    else {
      await this.speak("Command not recognized. Say 'help' to see available commands.");
    }

    return true;
  }

  async handleEmailComposition() {
    await this.speak("Let's compose an email. Who is the recipient?");
    const recipient = await this.listen();

    await this.speak("What's the subject?");
    const subject = await this.listen();

    await this.speak("What would you like to say?");
    const body = await this.listen();

    const result = await this.emailHandler.composeEmail(recipient, subject, body);

    if (result.success) {
      console.log(this.emailHandler.formatEmailPreview(result.draft));
      await this.speak(`Email draft created for ${recipient}. Check the console for preview.`);
    } else {
      await this.speak(`Failed to create email: ${result.error}`);
    }
  }

  async handleMessageSending() {
    await this.speak("Who do you want to message?");
    const recipient = await this.listen();

    await this.speak("Which platform? Options are: SMS, WhatsApp, Slack, Discord, or Telegram.");
    const platformInput = await this.listen();
    const platform = this.messageHandler.parsePlatformFromCommand(platformInput);

    await this.speak("What's your message?");
    const content = await this.listen();

    const result = await this.messageHandler.sendMessage(recipient, content, platform);

    if (result.success) {
      console.log(this.messageHandler.formatMessagePreview(result.message));
      await this.speak(`Message draft created for ${recipient} on ${platform}.`);
    } else {
      await this.speak(`Failed to create message: ${result.error}`);
    }
  }

  async handleAppLaunch(command) {
    const appName = command
      .replace(/open|launch|start/gi, '')
      .trim();

    if (!appName) {
      await this.speak("Which application would you like to open?");
      const app = await this.listen();
      const result = await this.appLauncher.launchApp(app);

      if (result.success) {
        await this.speak(result.message);
      } else {
        await this.speak(result.error);
      }
    } else {
      const result = await this.appLauncher.launchApp(appName);

      if (result.success) {
        await this.speak(result.message);
      } else {
        await this.speak(result.error);
      }
    }
  }

  async showAvailableApps() {
    const result = await this.appLauncher.listApps();

    if (result.success) {
      console.log(this.appLauncher.formatAppList(result.apps));
      await this.speak(`Found ${result.apps.length} applications. Check the console for details.`);
    } else {
      await this.speak(`Failed to retrieve apps: ${result.error}`);
    }
  }

  async showEmailDrafts() {
    const result = await this.emailHandler.getDrafts();

    if (result.success) {
      if (result.drafts.length === 0) {
        await this.speak("You have no email drafts.");
      } else {
        console.log('\nEmail Drafts:\n');
        result.drafts.forEach(draft => {
          console.log(this.emailHandler.formatEmailPreview(draft));
        });
        await this.speak(`You have ${result.drafts.length} email draft(s). Check the console for details.`);
      }
    } else {
      await this.speak(`Failed to retrieve drafts: ${result.error}`);
    }
  }

  async showMessages() {
    const result = await this.messageHandler.getMessages();

    if (result.success) {
      if (result.messages.length === 0) {
        await this.speak("You have no messages.");
      } else {
        console.log('\nMessages:\n');
        result.messages.slice(0, 10).forEach(message => {
          console.log(this.messageHandler.formatMessagePreview(message));
        });
        await this.speak(`You have ${result.messages.length} message(s). Check the console for details.`);
      }
    } else {
      await this.speak(`Failed to retrieve messages: ${result.error}`);
    }
  }

  async scheduleMeeting(timeInput) {
    try {
      // Simple meeting scheduler (in production, integrate with calendar API)
      const now = new Date();
      let meetingTime;
      
      if (timeInput.includes('in') && timeInput.includes('hour')) {
        const hours = parseInt(timeInput.match(/\d+/)[0]);
        meetingTime = new Date(now.getTime() + hours * 60 * 60 * 1000);
      } else {
        // Default to 1 hour from now
        meetingTime = new Date(now.getTime() + 60 * 60 * 1000);
      }
      
      schedule.scheduleJob(meetingTime, () => {
        console.log('\n🔔 MEETING REMINDER: You have a meeting now!');
        this.speak("Meeting reminder: You have a meeting now!");
      });
      
      await this.speak(`Meeting scheduled for ${meetingTime.toLocaleTimeString()}.`);
    } catch (error) {
      await this.speak("Sorry, I couldn't schedule the meeting. Please try again.");
    }
  }

  scheduleEmailReminder() {
    // Schedule email reminder every hour
    const job = schedule.scheduleJob('0 * * * *', () => {
      console.log('\n📧 EMAIL REMINDER: Time to check your emails!');
      this.speak("Time to check emails!");
    });
    
    console.log('✅ Email reminder set for every hour.');
  }

  scheduleCustomReminder(reminder) {
    // Schedule reminder for 30 minutes from now (customizable)
    const reminderTime = new Date(Date.now() + 30 * 60 * 1000);
    
    schedule.scheduleJob(reminderTime, () => {
      console.log(`\n⏰ REMINDER: ${reminder}`);
      this.speak(`Reminder: ${reminder}`);
    });
    
    console.log(`✅ Reminder set for ${reminderTime.toLocaleTimeString()}: ${reminder}`);
  }

  showScheduledTasks() {
    const jobs = schedule.scheduledJobs;
    const jobCount = Object.keys(jobs).length;
    
    if (jobCount === 0) {
      console.log('📅 No scheduled tasks.');
      this.speak("You have no scheduled tasks.");
    } else {
      console.log(`📅 You have ${jobCount} scheduled task(s):`);
      Object.keys(jobs).forEach((jobName, index) => {
        const job = jobs[jobName];
        console.log(`  ${index + 1}. Next run: ${job.nextInvocation()}`);
      });
      this.speak(`You have ${jobCount} scheduled tasks. Check the console for details.`);
    }
  }

  async showHelp() {
    const helpText = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                    AI ASSISTANT COMMANDS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EMAIL COMMANDS:
• "write email" - Compose a new email
• "show drafts" or "list drafts" - View email drafts

MESSAGING COMMANDS:
• "send message" or "send text" - Send a message
• "show messages" - View message history
  Supported platforms: SMS, WhatsApp, Slack, Discord, Telegram

APPLICATION COMMANDS:
• "open [app name]" - Launch an application
• "launch [app name]" - Launch an application
• "start [app name]" - Launch an application
• "list apps" or "show apps" - View available apps

SCHEDULING COMMANDS:
• "schedule meeting" - Schedule a meeting
• "remind me to [task]" - Set a custom reminder
• "remind me about emails" - Set hourly email reminders
• "show schedule" or "list tasks" - View scheduled tasks

SYSTEM COMMANDS:
• "help" - Show this help message
• "stop", "quit", or "exit" - Shut down assistant

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EXAMPLES:
• "write email"
• "send message on WhatsApp"
• "open chrome"
• "launch spotify"
• "schedule meeting in 2 hours"
• "remind me to call John"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `;

    console.log(helpText);
    await this.speak("Available commands displayed in console. Try writing an email, sending a message, or opening an app.");
  }

  async startListening() {
    while (this.isRunning) {
      try {
        const command = await this.listen();
        this.isRunning = await this.handleCommand(command);
      } catch (error) {
        console.error('Error:', error);
        await this.speak("An error occurred. Please try again.");
      }
    }
    
    this.cleanup();
  }

  cleanup() {
    // Cancel all scheduled jobs
    schedule.gracefulShutdown();
    
    // Close readline interface
    this.rl.close();
    
    console.log('👋 Assistant shut down successfully.');
    process.exit(0);
  }
}

// Start the assistant
const assistant = new VoiceAssistant();

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Received shutdown signal...');
  assistant.cleanup();
});
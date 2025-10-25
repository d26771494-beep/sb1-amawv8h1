import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export class MessageHandler {
  constructor() {
    this.supportedPlatforms = ['SMS', 'WhatsApp', 'Slack', 'Discord', 'Telegram'];
  }

  async sendMessage(recipient, content, platform = 'SMS') {
    try {
      if (!this.supportedPlatforms.includes(platform)) {
        throw new Error(`Platform ${platform} is not supported`);
      }

      const { data, error } = await supabase
        .from('messages')
        .insert({
          recipient,
          content,
          platform,
          status: 'draft'
        })
        .select()
        .maybeSingle();

      if (error) throw error;

      await this.logCommand('message', true, { recipient, platform });
      return { success: true, message: data };
    } catch (error) {
      await this.logCommand('message', false, { error: error.message });
      return { success: false, error: error.message };
    }
  }

  async getMessages(platform = null) {
    try {
      let query = supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (platform) {
        query = query.eq('platform', platform);
      }

      const { data, error } = await query;

      if (error) throw error;
      return { success: true, messages: data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async markAsSent(messageId) {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ status: 'sent' })
        .eq('id', messageId);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async logCommand(actionType, success, details) {
    await supabase
      .from('command_history')
      .insert({
        command: `${actionType} command`,
        action_type: actionType,
        success,
        details
      });
  }

  parsePlatformFromCommand(command) {
    const lowercaseCommand = command.toLowerCase();

    for (const platform of this.supportedPlatforms) {
      if (lowercaseCommand.includes(platform.toLowerCase())) {
        return platform;
      }
    }

    return 'SMS';
  }

  formatMessagePreview(message) {
    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Platform: ${message.platform}
To: ${message.recipient}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${message.content}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Status: ${message.status}
Created: ${new Date(message.created_at).toLocaleString()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `;
  }
}

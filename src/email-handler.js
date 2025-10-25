import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export class EmailHandler {
  async composeEmail(recipient, subject, body) {
    try {
      const { data, error } = await supabase
        .from('email_drafts')
        .insert({
          recipient,
          subject,
          body,
          status: 'draft'
        })
        .select()
        .maybeSingle();

      if (error) throw error;

      await this.logCommand('email', true, { recipient, subject });
      return { success: true, draft: data };
    } catch (error) {
      await this.logCommand('email', false, { error: error.message });
      return { success: false, error: error.message };
    }
  }

  async getDrafts() {
    try {
      const { data, error } = await supabase
        .from('email_drafts')
        .select('*')
        .eq('status', 'draft')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { success: true, drafts: data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async markAsSent(draftId) {
    try {
      const { error } = await supabase
        .from('email_drafts')
        .update({ status: 'sent', updated_at: new Date().toISOString() })
        .eq('id', draftId);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async deleteDraft(draftId) {
    try {
      const { error } = await supabase
        .from('email_drafts')
        .update({ status: 'discarded', updated_at: new Date().toISOString() })
        .eq('id', draftId);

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

  formatEmailPreview(draft) {
    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
To: ${draft.recipient}
Subject: ${draft.subject}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${draft.body}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Draft ID: ${draft.id}
Created: ${new Date(draft.created_at).toLocaleString()}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `;
  }
}

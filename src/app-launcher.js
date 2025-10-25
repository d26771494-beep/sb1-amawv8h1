import { createClient } from '@supabase/supabase-js';
import { exec } from 'child_process';
import { promisify } from 'util';
import os from 'os';

const execAsync = promisify(exec);

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

export class AppLauncher {
  constructor() {
    this.platform = this.detectPlatform();
  }

  detectPlatform() {
    const platform = os.platform();
    if (platform === 'darwin') return 'macos';
    if (platform === 'win32') return 'windows';
    return 'linux';
  }

  async launchApp(appName) {
    try {
      const { data, error } = await supabase
        .from('app_shortcuts')
        .select('*')
        .eq('platform', this.platform)
        .eq('is_active', true);

      if (error) throw error;

      const app = data.find(app =>
        app.command_alias.some(alias =>
          appName.toLowerCase().includes(alias.toLowerCase())
        )
      );

      if (!app) {
        await this.logCommand('app_launch', false, {
          appName,
          error: 'Application not found'
        });
        return {
          success: false,
          error: `I couldn't find an application matching "${appName}". Try adding it with "add app shortcut".`
        };
      }

      await execAsync(app.launch_command);

      await this.logCommand('app_launch', true, {
        appName: app.app_name,
        command: app.launch_command
      });

      return {
        success: true,
        app: app.app_name,
        message: `Launched ${app.app_name}`
      };

    } catch (error) {
      await this.logCommand('app_launch', false, {
        appName,
        error: error.message
      });

      return {
        success: false,
        error: `Failed to launch ${appName}: ${error.message}`
      };
    }
  }

  async addAppShortcut(appName, aliases, launchCommand) {
    try {
      const { data, error } = await supabase
        .from('app_shortcuts')
        .insert({
          app_name: appName,
          command_alias: aliases,
          launch_command: launchCommand,
          platform: this.platform,
          is_active: true
        })
        .select()
        .maybeSingle();

      if (error) throw error;

      return {
        success: true,
        message: `Added shortcut for ${appName}`,
        shortcut: data
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async listApps() {
    try {
      const { data, error } = await supabase
        .from('app_shortcuts')
        .select('*')
        .eq('platform', this.platform)
        .eq('is_active', true)
        .order('app_name', { ascending: true });

      if (error) throw error;

      return { success: true, apps: data };

    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async toggleApp(appName, isActive) {
    try {
      const { error } = await supabase
        .from('app_shortcuts')
        .update({ is_active: isActive })
        .eq('app_name', appName)
        .eq('platform', this.platform);

      if (error) throw error;

      return {
        success: true,
        message: `${appName} ${isActive ? 'enabled' : 'disabled'}`
      };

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

  formatAppList(apps) {
    if (apps.length === 0) {
      return 'No applications configured for this platform.';
    }

    let output = '\nAvailable Applications:\n';
    output += '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';

    for (const app of apps) {
      output += `\n${app.app_name}\n`;
      output += `  Commands: ${app.command_alias.join(', ')}\n`;
      output += `  Status: ${app.is_active ? 'Active' : 'Inactive'}\n`;
    }

    output += '\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n';

    return output;
  }
}

import cron from 'node-cron';
import { monitorPolicyUpdates } from './policyMonitor.js';

export function schedulePolicyMonitoring() {
  // Run daily at 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('⏰ Scheduled policy monitoring task started');
    try {
      await monitorPolicyUpdates();
    } catch (error) {
      console.error('Error in scheduled monitoring:', error);
    }
  });

  console.log('📅 Policy monitoring scheduled: Daily at 9:00 AM');
}

export async function runManualMonitoring() {
  console.log('🔄 Manual policy monitoring triggered');
  return await monitorPolicyUpdates();
}

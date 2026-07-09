// Shared Resend email utility with logging + exponential-backoff retry

import { createClient } from 'npm:@supabase/supabase-js@2';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  emailType: string;
  referenceId?: string;
}

interface ResendResponse {
  id?: string;
  statusCode?: number;
  message?: string;
}

const MAX_RETRIES = 3;

export async function sendEmail(payload: EmailPayload): Promise<{ success: boolean; logId: string }> {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const resendKey  = Deno.env.get('RESEND_API_KEY') ?? '';
  const fromEmail  = Deno.env.get('RESEND_FROM_EMAIL') ?? 'noreply@example.com';

  // Validate email address
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(payload.to)) {
    console.error(`[resend] Invalid email: ${payload.to}`);
    return { success: false, logId: '' };
  }

  // Create log entry
  const { data: log, error: logErr } = await supabase
    .from('email_logs')
    .insert({
      email_type:   payload.emailType,
      recipient:    payload.to,
      subject:      payload.subject,
      status:       'pending',
      reference_id: payload.referenceId ?? null,
    })
    .select('id')
    .single();

  if (logErr || !log) {
    console.error('[resend] Failed to create log entry', logErr);
    return { success: false, logId: '' };
  }

  const logId = log.id as string;
  let lastError = '';
  let resendId  = '';

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      // Exponential backoff: 1s, 2s, 4s
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt - 1)));
      await supabase.from('email_logs').update({ status: 'retrying', retry_count: attempt }).eq('id', logId);
    }

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendKey}`,
          'Content-Type':  'application/json',
        },
        body: JSON.stringify({
          from:    fromEmail,
          to:      [payload.to],
          subject: payload.subject,
          html:    payload.html,
        }),
      });

      const body = await res.json() as ResendResponse;

      if (res.ok && body.id) {
        resendId = body.id;
        await supabase.from('email_logs').update({
          status:    'sent',
          resend_id: resendId,
          sent_at:   new Date().toISOString(),
          last_error: null,
        }).eq('id', logId);
        console.log(`[resend] Sent ${payload.emailType} to ${payload.to} — resend_id=${resendId}`);
        return { success: true, logId };
      }

      lastError = body.message ?? `HTTP ${res.status}`;
      console.warn(`[resend] Attempt ${attempt + 1} failed: ${lastError}`);
    } catch (err) {
      lastError = String(err);
      console.warn(`[resend] Attempt ${attempt + 1} exception: ${lastError}`);
    }
  }

  // All retries exhausted
  await supabase.from('email_logs').update({
    status:      'failed',
    last_error:  lastError,
    retry_count: MAX_RETRIES,
  }).eq('id', logId);

  return { success: false, logId };
}

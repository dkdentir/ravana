// send-appointment-reminders: cron function — runs every hour
// Sends 24h and 1h reminder emails for confirmed appointments (idempotent via email_logs)

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_RETRIES = 3;

async function sendEmailWithLog(supabase: ReturnType<typeof createClient>, payload: { to: string; subject: string; html: string; emailType: string; referenceId?: string }): Promise<{ success: boolean; logId: string }> {
  const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') ?? 'noreply@example.com';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.to)) return { success: false, logId: '' };
  const { data: log, error: logErr } = await supabase.from('email_logs').insert({ email_type: payload.emailType, recipient: payload.to, subject: payload.subject, status: 'pending', reference_id: payload.referenceId ?? null }).select('id').single();
  if (logErr || !log) return { success: false, logId: '' };
  const logId = log.id as string;
  let lastError = '';
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (attempt > 0) { await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt - 1))); await supabase.from('email_logs').update({ status: 'retrying', retry_count: attempt }).eq('id', logId); }
    try {
      const res = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: fromEmail, to: [payload.to], subject: payload.subject, html: payload.html }) });
      const b = await res.json() as { id?: string; message?: string };
      if (res.ok && b.id) { await supabase.from('email_logs').update({ status: 'sent', resend_id: b.id, sent_at: new Date().toISOString(), last_error: null }).eq('id', logId); return { success: true, logId }; }
      lastError = b.message ?? `HTTP ${res.status}`;
    } catch (err) { lastError = String(err); }
  }
  await supabase.from('email_logs').update({ status: 'failed', last_error: lastError, retry_count: MAX_RETRIES }).eq('id', logId);
  return { success: false, logId };
}

const STYLE = `<style>* { box-sizing: border-box; margin: 0; padding: 0; } body { direction: rtl; font-family: Tahoma, sans-serif; background: #f9f9f9; color: #1a1a2e; font-size: 15px; line-height: 1.7; } .wrapper { max-width: 600px; margin: 0 auto; background: #fff; } .header { background: #1a1a2e; color: #f5f5f5; padding: 32px 40px; } .header h1 { font-size: 20px; } .header p { font-size: 13px; color: #b0b8c8; } .body { padding: 32px 40px; } .body h2 { font-size: 17px; font-weight: 700; margin-bottom: 12px; } .body p { margin-bottom: 12px; color: #333; } .info-box { background: #f5f7fa; border-right: 3px solid #1a1a2e; padding: 14px 16px; margin: 20px 0; border-radius: 4px; } .info-box p { margin: 0; font-size: 14px; line-height: 1.8; } .footer { padding: 20px 40px; border-top: 1px solid #ebebeb; font-size: 12px; color: #999; text-align: center; } .btn { display: inline-block; background: #1a1a2e; color: #fff !important; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 14px; font-weight: 600; margin: 8px 0; }</style>`;
function wrap(content: string, siteUrl = '') { return `<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="UTF-8">${STYLE}</head><body><div class="wrapper"><div class="header"><h1>روانا</h1><p>پلتفرم روان‌شناسی و مشاوره</p></div>${content}<div class="footer"><p>ایمیل خودکار.</p></div></div></body></html>`; }
function persianDate(iso: string) { try { return new Date(iso).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }); } catch { return iso; } }

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const siteUrl = Deno.env.get('SITE_URL') ?? '';
    const now = new Date();

    const alreadySent = async (apptId: string, et: string) => {
      const { count } = await supabase.from('email_logs').select('id', { count: 'exact', head: true }).eq('reference_id', apptId).eq('email_type', et).eq('status', 'sent');
      return (count ?? 0) > 0;
    };

    const doSend = async (apptId: string, et: string, subject: string, bodyHtml: string) => {
      if (await alreadySent(apptId, et)) return;
      const { data: appt } = await supabase.from('appointments').select('user_id').eq('id', apptId).single();
      if (!appt) return;
      const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', appt.user_id).single();
      if (!profile?.email) return;
      await sendEmailWithLog(supabase, { to: profile.email, subject, html: bodyHtml, emailType: et, referenceId: apptId });
    };

    const win24s = new Date(now.getTime() + 23 * 3600000);
    const win24e = new Date(now.getTime() + 25 * 3600000);
    const { data: a24 } = await supabase.from('appointments').select('id, appointment_date, start_time, consultants(full_name), appointment_topics(name)').eq('status', 'confirmed').gte('appointment_date', win24s.toISOString().split('T')[0]).lte('appointment_date', win24e.toISOString().split('T')[0]).limit(50);

    const today = now.toISOString().split('T')[0];
    const t1s = new Date(now.getTime() + 50 * 60000).toTimeString().slice(0, 5);
    const t1e = new Date(now.getTime() + 70 * 60000).toTimeString().slice(0, 5);
    const { data: a1h } = await supabase.from('appointments').select('id, appointment_date, start_time, consultants(full_name), appointment_topics(name)').eq('status', 'confirmed').eq('appointment_date', today).gte('start_time', t1s).lte('start_time', t1e).limit(50);

    const results: string[] = [];

    for (const a of (a24 ?? [])) {
      const c = a.consultants as Record<string, unknown> | null;
      const t = a.appointment_topics as Record<string, unknown> | null;
      const consultant = (c?.full_name as string) ?? 'مشاور';
      const topic = (t?.name as string) ?? 'مشاوره';
      const dateStr = persianDate(a.appointment_date);
      const html = wrap(`<div class="body"><h2>یادآوری جلسه مشاوره</h2><p>جلسه مشاوره شما <strong>فردا</strong> برگزار می‌شود.</p><div class="info-box"><p>مشاور: <strong>${consultant}</strong></p><p>موضوع: <strong>${topic}</strong></p><p>تاریخ: <strong>${dateStr}</strong></p><p>ساعت: <strong>${a.start_time}</strong></p></div><p>برای لغو یا تغییر از پنل کاربری اقدام کنید.</p>${siteUrl ? `<a class="btn" href="${siteUrl}/dashboard">مشاهده نوبت</a>` : ''}</div>`, siteUrl);
      await doSend(a.id, 'appointment_reminder_24h', 'یادآوری: جلسه مشاوره فردا — روانا', html);
      results.push(`24h:${a.id}`);
    }

    for (const a of (a1h ?? [])) {
      const c = a.consultants as Record<string, unknown> | null;
      const consultant = (c?.full_name as string) ?? 'مشاور';
      const html = wrap(`<div class="body"><h2>جلسه مشاوره ۱ ساعت دیگر است</h2><p>جلسه مشاوره شما با <strong>${consultant}</strong> یک ساعت دیگر شروع می‌شود.</p><div class="info-box"><p>ساعت شروع: <strong>${a.start_time}</strong></p></div><p>در صورت مشکل با پشتیبانی تماس بگیرید.</p></div>`, siteUrl);
      await doSend(a.id, 'appointment_reminder_1h', 'یادآوری: جلسه مشاوره ۱ ساعت دیگر — روانا', html);
      results.push(`1h:${a.id}`);
    }

    return new Response(JSON.stringify({ processed: results.length, ids: results }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    console.error('[reminders]', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});

// send-appointment-email: triggered on appointment booking or status change
// POST { appointmentId: string, emailType?: 'confirmation'|'cancellation', newDate?, newStartTime?, reason? }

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

const STYLE = `<style>* { box-sizing: border-box; margin: 0; padding: 0; } body { direction: rtl; font-family: Tahoma, sans-serif; background: #f9f9f9; color: #1a1a2e; font-size: 15px; line-height: 1.7; } .wrapper { max-width: 600px; margin: 0 auto; background: #fff; } .header { background: #1a1a2e; color: #f5f5f5; padding: 32px 40px; } .header h1 { font-size: 20px; } .header p { font-size: 13px; color: #b0b8c8; } .body { padding: 32px 40px; } .body h2 { font-size: 17px; font-weight: 700; margin-bottom: 12px; } .body p { margin-bottom: 12px; color: #333; } .info-box { background: #f5f7fa; border-right: 3px solid #1a1a2e; padding: 14px 16px; margin: 20px 0; border-radius: 4px; } .info-box p { margin: 0; font-size: 14px; line-height: 1.8; } .footer { padding: 20px 40px; border-top: 1px solid #ebebeb; font-size: 12px; color: #999; text-align: center; } .btn { display: inline-block; background: #1a1a2e; color: #fff !important; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 14px; font-weight: 600; margin: 8px 0; } hr.d { border: none; border-top: 1px solid #ebebeb; margin: 20px 0; }</style>`;

function wrap(content: string, siteUrl = '') { return `<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="UTF-8">${STYLE}</head><body><div class="wrapper"><div class="header"><h1>روانا</h1><p>پلتفرم روان‌شناسی و مشاوره</p></div>${content}<div class="footer"><p>ایمیل خودکار — لطفاً پاسخ ندهید.</p>${siteUrl ? `<p><a href="${siteUrl}" style="color:#666">${siteUrl}</a></p>` : ''}</div></div></body></html>`; }

function persianDate(iso: string) { try { return new Date(iso).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }); } catch { return iso; } }

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (parseInt(req.headers.get('content-length') ?? '0', 10) > 1024) return new Response(JSON.stringify({ error: 'payload too large' }), { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  try {
    const body = await req.json() as { appointmentId?: string; emailType?: string; newDate?: string; newStartTime?: string; reason?: string };
    const appointmentId = body?.appointmentId?.trim();
    const emailType = body?.emailType ?? 'confirmation';
    if (!appointmentId) return new Response(JSON.stringify({ error: 'appointmentId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: appt, error: apptErr } = await supabase.from('appointments').select('id, user_id, appointment_date, start_time, end_time, consultants(full_name), appointment_topics(name)').eq('id', appointmentId).single();
    if (apptErr || !appt) return new Response(JSON.stringify({ error: 'appointment not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', appt.user_id).single();
    if (!profile?.email) return new Response(JSON.stringify({ error: 'user email not found' }), { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const siteUrl = Deno.env.get('SITE_URL') ?? '';
    const c = appt.consultants as Record<string, unknown> | null;
    const t = appt.appointment_topics as Record<string, unknown> | null;
    const name = profile.full_name ?? 'کاربر گرامی';
    const consultant = (c?.full_name as string) ?? 'مشاور';
    const topic = (t?.name as string) ?? 'مشاوره';
    const dateStr = persianDate(appt.appointment_date);

    let subject = '';
    let html = '';
    let logEmailType = 'appointment_confirmation';

    if (emailType === 'cancellation') {
      const isReschedule = Boolean(body.newDate);
      subject = isReschedule ? 'تغییر زمان جلسه مشاوره — روانا' : 'لغو نوبت مشاوره — روانا';
      logEmailType = 'appointment_cancellation';
      html = wrap(`<div class="body"><h2>${isReschedule ? 'زمان جلسه تغییر کرد' : 'نوبت مشاوره لغو شد'}</h2><p>با سلام، <strong>${name}</strong> عزیز،</p>${isReschedule ? `<p>نوبت مشاوره شما به زمان جدید تغییر یافت:</p><div class="info-box"><p>مشاور: <strong>${consultant}</strong></p><p>تاریخ جدید: <strong>${body.newDate ? persianDate(body.newDate) : ''}</strong></p><p>ساعت جدید: <strong>${body.newStartTime ?? ''}</strong></p></div>` : `<p>متأسفانه نوبت مشاوره شما لغو شد.</p><div class="info-box"><p>مشاور: <strong>${consultant}</strong></p><p>تاریخ: <strong>${dateStr}</strong></p>${body.reason ? `<p>دلیل: ${body.reason}</p>` : ''}</div>`}<p>برای رزرو نوبت جدید از پنل کاربری اقدام کنید.</p>${siteUrl ? `<a class="btn" href="${siteUrl}/appointment">رزرو نوبت جدید</a>` : ''}</div>`, siteUrl);
    } else {
      subject = 'تأیید نوبت مشاوره — روانا';
      html = wrap(`<div class="body"><h2>نوبت مشاوره شما ثبت شد ✓</h2><p>با سلام، <strong>${name}</strong> عزیز،</p><p>نوبت مشاوره شما با موفقیت ثبت شد:</p><div class="info-box"><p>مشاور: <strong>${consultant}</strong></p><p>موضوع: <strong>${topic}</strong></p><p>تاریخ: <strong>${dateStr}</strong></p><p>ساعت: <strong>${appt.start_time} تا ${appt.end_time}</strong></p></div><p>برای لغو یا تغییر وقت حداقل ۲۴ ساعت قبل از پنل کاربری اقدام کنید.</p>${siteUrl ? `<a class="btn" href="${siteUrl}/dashboard">مشاهده نوبت</a>` : ''}</div>`, siteUrl);
    }

    const { success, logId } = await sendEmailWithLog(supabase, { to: profile.email, subject, html, emailType: logEmailType, referenceId: appointmentId });
    return new Response(JSON.stringify({ success, logId }), { status: success ? 200 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    console.error('[send-appointment-email]', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});

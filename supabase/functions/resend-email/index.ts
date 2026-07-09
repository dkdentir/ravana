// resend-email: admin-triggered manual retry of a failed email
// POST { logId: string }  — requires admin JWT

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

  const authHeader = req.headers.get('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  const adminClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: { user }, error: authErr } = await adminClient.auth.getUser(authHeader.slice(7));
  if (authErr || !user) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  const { data: profile } = await adminClient.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const body = await req.json() as { logId?: string };
    const logId = body?.logId?.trim();
    if (!logId) return new Response(JSON.stringify({ error: 'logId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { data: log, error: logErr } = await adminClient.from('email_logs').select('*').eq('id', logId).single();
    if (logErr || !log) return new Response(JSON.stringify({ error: 'log not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const siteUrl = Deno.env.get('SITE_URL') ?? '';
    const refId = log.reference_id as string | null;
    let subject = '';
    let html = '';

    if (log.email_type === 'order_confirmation' && refId) {
      const { data: order } = await adminClient.from('orders').select('id, order_number, total_amount, shipping_amount, payment_ref, user_id, order_items(quantity, unit_price, products(title))').eq('id', refId).single();
      const { data: prof } = await adminClient.from('profiles').select('full_name').eq('id', order?.user_id).single();
      const items = (order?.order_items ?? []).map((i: Record<string, unknown>) => ({ title: (i.products as Record<string, unknown>)?.title as string ?? 'محصول', quantity: i.quantity as number, unitPrice: i.unit_price as number }));
      const itemRows = items.map(i => `<tr><td>${i.title}</td><td>${i.quantity}</td><td>${i.unitPrice.toLocaleString('fa-IR')} تومان</td><td>${(i.unitPrice * i.quantity).toLocaleString('fa-IR')} تومان</td></tr>`).join('');
      subject = `تأیید سفارش ${order?.order_number} — روانا`;
      html = wrap(`<div class="body"><h2>سفارش شما ثبت شد! ✓</h2><p>با سلام، <strong>${prof?.full_name ?? 'کاربر'}</strong> عزیز،</p><table style="width:100%;border-collapse:collapse;margin:20px 0"><thead><tr style="background:#f5f5f5"><th style="padding:10px;text-align:right;border-bottom:1px solid #ebebeb">محصول</th><th style="padding:10px;text-align:right;border-bottom:1px solid #ebebeb">تعداد</th><th style="padding:10px;text-align:right;border-bottom:1px solid #ebebeb">قیمت</th><th style="padding:10px;text-align:right;border-bottom:1px solid #ebebeb">جمع</th></tr></thead><tbody>${itemRows}</tbody><tfoot><tr style="font-weight:700"><td colspan="3" style="padding:10px">مجموع</td><td style="padding:10px">${(order?.total_amount ?? 0).toLocaleString('fa-IR')} تومان</td></tr></tfoot></table>${siteUrl ? `<a class="btn" href="${siteUrl}/dashboard">مشاهده سفارش</a>` : ''}</div>`, siteUrl);
    } else if (refId) {
      const { data: appt } = await adminClient.from('appointments').select('user_id, appointment_date, start_time, end_time, consultants(full_name), appointment_topics(name)').eq('id', refId).single();
      const { data: prof } = await adminClient.from('profiles').select('full_name').eq('id', appt?.user_id).single();
      const c = appt?.consultants as Record<string, unknown> | null;
      const t = appt?.appointment_topics as Record<string, unknown> | null;
      const consultant = (c?.full_name as string) ?? 'مشاور';
      const topic = (t?.name as string) ?? 'مشاوره';
      const dateStr = persianDate(appt?.appointment_date ?? '');
      const name = prof?.full_name ?? 'کاربر گرامی';
      subject = 'ایمیل مشاوره (ارسال مجدد) — روانا';
      html = wrap(`<div class="body"><h2>اطلاعات نوبت مشاوره</h2><p>با سلام، <strong>${name}</strong> عزیز،</p><div class="info-box"><p>مشاور: <strong>${consultant}</strong></p><p>موضوع: <strong>${topic}</strong></p><p>تاریخ: <strong>${dateStr}</strong></p><p>ساعت: <strong>${appt?.start_time} تا ${appt?.end_time}</strong></p></div>${siteUrl ? `<a class="btn" href="${siteUrl}/dashboard">مشاهده نوبت</a>` : ''}</div>`, siteUrl);
    }

    if (!subject) return new Response(JSON.stringify({ error: 'cannot re-render this email type' }), { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    await adminClient.from('email_logs').delete().eq('id', logId);
    const { success, logId: newLogId } = await sendEmailWithLog(adminClient, { to: log.recipient as string, subject, html, emailType: log.email_type as string, referenceId: refId ?? undefined });
    return new Response(JSON.stringify({ success, newLogId }), { status: success ? 200 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    console.error('[resend-email]', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});

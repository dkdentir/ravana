// send-order-email: triggered after an order is paid
// POST { orderId: string }

import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_RETRIES = 3;

async function sendEmailWithLog(
  supabase: ReturnType<typeof createClient>,
  payload: { to: string; subject: string; html: string; emailType: string; referenceId?: string },
): Promise<{ success: boolean; logId: string }> {
  const resendKey = Deno.env.get('RESEND_API_KEY') ?? '';
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') ?? 'noreply@example.com';

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(payload.to)) return { success: false, logId: '' };

  const { data: log, error: logErr } = await supabase
    .from('email_logs')
    .insert({ email_type: payload.emailType, recipient: payload.to, subject: payload.subject, status: 'pending', reference_id: payload.referenceId ?? null })
    .select('id').single();
  if (logErr || !log) return { success: false, logId: '' };

  const logId = log.id as string;
  let lastError = '';

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt - 1)));
      await supabase.from('email_logs').update({ status: 'retrying', retry_count: attempt }).eq('id', logId);
    }
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: fromEmail, to: [payload.to], subject: payload.subject, html: payload.html }),
      });
      const body = await res.json() as { id?: string; message?: string };
      if (res.ok && body.id) {
        await supabase.from('email_logs').update({ status: 'sent', resend_id: body.id, sent_at: new Date().toISOString(), last_error: null }).eq('id', logId);
        return { success: true, logId };
      }
      lastError = body.message ?? `HTTP ${res.status}`;
    } catch (err) {
      lastError = String(err);
    }
  }
  await supabase.from('email_logs').update({ status: 'failed', last_error: lastError, retry_count: MAX_RETRIES }).eq('id', logId);
  return { success: false, logId };
}

const BASE_STYLE = `<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { direction: rtl; font-family: Tahoma, sans-serif; background: #f9f9f9; color: #1a1a2e; font-size: 15px; line-height: 1.7; }
  .wrapper { max-width: 600px; margin: 0 auto; background: #ffffff; }
  .header { background: #1a1a2e; color: #f5f5f5; padding: 32px 40px; }
  .header h1 { font-size: 20px; font-weight: 700; }
  .header p  { font-size: 13px; color: #b0b8c8; margin-top: 4px; }
  .body { padding: 32px 40px; }
  .body h2 { font-size: 17px; font-weight: 700; margin-bottom: 12px; }
  .body p  { margin-bottom: 12px; color: #333; }
  .detail-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  .detail-table th, .detail-table td { text-align: right; padding: 10px 12px; border-bottom: 1px solid #ebebeb; font-size: 14px; }
  .detail-table th { background: #f5f5f5; font-weight: 600; color: #555; }
  .detail-table .total-row td { font-weight: 700; color: #1a1a2e; background: #f9f9f9; }
  .badge { display: inline-block; background: #1a1a2e; color: #fff; padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600; }
  .info-box { background: #f5f7fa; border-right: 3px solid #1a1a2e; padding: 14px 16px; margin: 20px 0; border-radius: 4px; }
  .info-box p { margin: 0; font-size: 14px; color: #444; }
  .footer { padding: 20px 40px; border-top: 1px solid #ebebeb; font-size: 12px; color: #999; text-align: center; }
  .btn { display: inline-block; background: #1a1a2e; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 14px; font-weight: 600; margin: 8px 0; }
</style>`;

function wrapEmail(content: string, siteUrl = ''): string {
  return `<!DOCTYPE html><html dir="rtl" lang="fa"><head><meta charset="UTF-8">${BASE_STYLE}</head><body>
<div class="wrapper">
  <div class="header"><h1>روانا</h1><p>پلتفرم روان‌شناسی و مشاوره</p></div>
  ${content}
  <div class="footer"><p>این ایمیل به‌صورت خودکار ارسال شده است.</p>${siteUrl ? `<p><a href="${siteUrl}" style="color:#666;">${siteUrl}</a></p>` : ''}</div>
</div></body></html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const contentLength = parseInt(req.headers.get('content-length') ?? '0', 10);
  if (contentLength > 512) return new Response(JSON.stringify({ error: 'payload too large' }), { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  try {
    const body = await req.json() as { orderId?: string };
    const orderId = body?.orderId?.trim();
    if (!orderId) return new Response(JSON.stringify({ error: 'orderId required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('id, order_number, total_amount, shipping_amount, payment_ref, user_id, order_items(quantity, unit_price, products(title))')
      .eq('id', orderId).single();

    if (orderErr || !order) return new Response(JSON.stringify({ error: 'order not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { data: profile } = await supabase.from('profiles').select('full_name, email').eq('id', order.user_id).single();
    if (!profile?.email) return new Response(JSON.stringify({ error: 'user email not found' }), { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const siteUrl = Deno.env.get('SITE_URL') ?? '';
    const items = (order.order_items ?? []).map((i: Record<string, unknown>) => ({
      title: (i.products as Record<string, unknown>)?.title as string ?? 'محصول',
      quantity: i.quantity as number,
      unitPrice: i.unit_price as number,
    }));

    const itemRows = items.map(i => `<tr><td>${i.title}</td><td>${i.quantity}</td><td>${i.unitPrice.toLocaleString('fa-IR')} تومان</td><td>${(i.unitPrice * i.quantity).toLocaleString('fa-IR')} تومان</td></tr>`).join('');
    const subject = `تأیید سفارش ${order.order_number} — روانا`;
    const html = wrapEmail(`<div class="body">
      <h2>سفارش شما ثبت شد! ✓</h2>
      <p>با سلام، <strong>${profile.full_name ?? 'کاربر گرامی'}</strong> عزیز،</p>
      <p>سفارش شما با موفقیت پرداخت و ثبت شد.</p>
      <div class="info-box"><p>شماره سفارش: <span class="badge">${order.order_number}</span></p><p style="margin-top:6px;">کد پیگیری: <strong>${order.payment_ref ?? '—'}</strong></p></div>
      <table class="detail-table"><thead><tr><th>محصول</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr></thead>
      <tbody>${itemRows}</tbody>
      <tfoot>${(order.shipping_amount ?? 0) > 0 ? `<tr><td colspan="3">هزینه ارسال</td><td>${(order.shipping_amount ?? 0).toLocaleString('fa-IR')} تومان</td></tr>` : ''}
      <tr class="total-row"><td colspan="3">مجموع</td><td>${order.total_amount.toLocaleString('fa-IR')} تومان</td></tr></tfoot></table>
      ${siteUrl ? `<a class="btn" href="${siteUrl}/dashboard">مشاهده سفارش</a>` : ''}
    </div>`, siteUrl);

    const { success, logId } = await sendEmailWithLog(supabase, { to: profile.email, subject, html, emailType: 'order_confirmation', referenceId: orderId });
    return new Response(JSON.stringify({ success, logId }), { status: success ? 200 : 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    console.error('[send-order-email]', err);
    return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});


const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Rate limiting: reject if Content-Length > 512 bytes
  const contentLength = parseInt(req.headers.get('content-length') ?? '0', 10);
  if (contentLength > 512) {
    return new Response(JSON.stringify({ error: 'payload too large' }), {
      status: 413,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json() as { orderId?: string };
    const orderId = body?.orderId?.trim();
    if (!orderId) {
      return new Response(JSON.stringify({ error: 'orderId required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Fetch order with items and user profile
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select(`
        id, order_number, total_amount, shipping_amount, payment_ref,
        user_id,
        order_items (
          quantity, unit_price,
          products ( title )
        )
      `)
      .eq('id', orderId)
      .single();

    if (orderErr || !order) {
      console.error('[send-order-email] Order not found', orderErr);
      return new Response(JSON.stringify({ error: 'order not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', order.user_id)
      .single();

    if (!profile?.email) {
      return new Response(JSON.stringify({ error: 'user email not found' }), {
        status: 422,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const siteUrl = Deno.env.get('SITE_URL') ?? '';

    const items = (order.order_items ?? []).map((i: Record<string, unknown>) => ({
      title:     (i.products as Record<string, unknown>)?.title as string ?? 'محصول',
      quantity:  i.quantity as number,
      unitPrice: i.unit_price as number,
    }));

    const { subject, html } = renderOrderConfirmation({
      orderNumber:    order.order_number,
      orderId:        order.id,
      customerName:   profile.full_name ?? 'کاربر گرامی',
      items,
      totalAmount:    order.total_amount,
      shippingAmount: order.shipping_amount ?? 0,
      paymentRef:     order.payment_ref ?? '—',
      siteUrl,
    });

    const { success, logId } = await sendEmail({
      to:          profile.email,
      subject,
      html,
      emailType:   'order_confirmation',
      referenceId: orderId,
    });

    return new Response(JSON.stringify({ success, logId }), {
      status: success ? 200 : 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('[send-order-email] Unexpected error', err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

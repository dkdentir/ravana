// Persian RTL email HTML templates (Minimal aesthetic, Vazir font)

const BASE_STYLE = `
  <style>
    @import url('https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/fonts/webfonts/Vazirmatn[wght].woff2');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      direction: rtl;
      font-family: 'Vazirmatn', 'Vazir', Tahoma, sans-serif;
      background: #f9f9f9;
      color: #1a1a2e;
      font-size: 15px;
      line-height: 1.7;
    }
    .wrapper { max-width: 600px; margin: 0 auto; background: #ffffff; }
    .header {
      background: #1a1a2e;
      color: #f5f5f5;
      padding: 32px 40px;
      text-align: right;
    }
    .header h1 { font-size: 20px; font-weight: 700; letter-spacing: 0; }
    .header p  { font-size: 13px; color: #b0b8c8; margin-top: 4px; }
    .body      { padding: 32px 40px; }
    .body h2   { font-size: 17px; font-weight: 700; margin-bottom: 12px; }
    .body p    { margin-bottom: 12px; color: #333; }
    .detail-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .detail-table th, .detail-table td {
      text-align: right;
      padding: 10px 12px;
      border-bottom: 1px solid #ebebeb;
      font-size: 14px;
    }
    .detail-table th { background: #f5f5f5; font-weight: 600; color: #555; }
    .detail-table .total-row td { font-weight: 700; color: #1a1a2e; background: #f9f9f9; }
    .badge {
      display: inline-block;
      background: #1a1a2e;
      color: #fff;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 13px;
      font-weight: 600;
    }
    .info-box {
      background: #f5f7fa;
      border-right: 3px solid #1a1a2e;
      padding: 14px 16px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .info-box p { margin: 0; font-size: 14px; color: #444; }
    .footer {
      padding: 20px 40px;
      border-top: 1px solid #ebebeb;
      font-size: 12px;
      color: #999;
      text-align: center;
    }
    .btn {
      display: inline-block;
      background: #1a1a2e;
      color: #ffffff !important;
      text-decoration: none;
      padding: 12px 24px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 600;
      margin: 8px 0;
    }
    .divider { border: none; border-top: 1px solid #ebebeb; margin: 20px 0; }
    @media (max-width: 600px) {
      .header, .body, .footer { padding: 20px; }
    }
  </style>
`;

function wrap(content: string, siteUrl: string = ''): string {
  return `<!DOCTYPE html>
<html dir="rtl" lang="fa">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">${BASE_STYLE}</head>
<body>
<div class="wrapper">
  <div class="header">
    <h1>روانا</h1>
    <p>پلتفرم روان‌شناسی و مشاوره</p>
  </div>
  ${content}
  <div class="footer">
    <p>این ایمیل به‌صورت خودکار ارسال شده است. لطفاً پاسخ ندهید.</p>
    ${siteUrl ? `<p><a href="${siteUrl}" style="color:#666;">${siteUrl}</a></p>` : ''}
    <p style="margin-top:8px;">© ۱۴۰۴ روانا. تمامی حقوق محفوظ است.</p>
  </div>
</div>
</body></html>`;
}

// ─── Order Confirmation ────────────────────────────────────────────────────────
export interface OrderEmailData {
  orderNumber: string;
  orderId: string;
  customerName: string;
  items: { title: string; quantity: number; unitPrice: number }[];
  totalAmount: number;
  shippingAmount: number;
  paymentRef: string;
  siteUrl?: string;
}

export function renderOrderConfirmation(d: OrderEmailData): { subject: string; html: string } {
  const subject = `تأیید سفارش ${d.orderNumber} — روانا`;
  const itemRows = d.items.map(item => `
    <tr>
      <td>${item.title}</td>
      <td>${item.quantity}</td>
      <td>${item.unitPrice.toLocaleString('fa-IR')} تومان</td>
      <td>${(item.unitPrice * item.quantity).toLocaleString('fa-IR')} تومان</td>
    </tr>`).join('');

  const html = wrap(`
    <div class="body">
      <h2>سفارش شما ثبت شد! ✓</h2>
      <p>با سلام، <strong>${d.customerName}</strong> عزیز،</p>
      <p>سفارش شما با موفقیت پرداخت و ثبت شد. جزئیات سفارش در زیر آمده است:</p>

      <div class="info-box">
        <p>شماره سفارش: <span class="badge">${d.orderNumber}</span></p>
        <p style="margin-top:6px;">کد پیگیری پرداخت: <strong>${d.paymentRef}</strong></p>
      </div>

      <table class="detail-table">
        <thead>
          <tr><th>محصول</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
        <tfoot>
          ${d.shippingAmount > 0 ? `<tr><td colspan="3">هزینه ارسال</td><td>${d.shippingAmount.toLocaleString('fa-IR')} تومان</td></tr>` : ''}
          <tr class="total-row">
            <td colspan="3">مجموع قابل پرداخت</td>
            <td>${d.totalAmount.toLocaleString('fa-IR')} تومان</td>
          </tr>
        </tfoot>
      </table>

      <p>برای پیگیری سفارش به پنل کاربری خود مراجعه کنید.</p>
      ${d.siteUrl ? `<a class="btn" href="${d.siteUrl}/dashboard">مشاهده سفارش</a>` : ''}
    </div>`, d.siteUrl);

  return { subject, html };
}

// ─── Appointment Confirmation ─────────────────────────────────────────────────
export interface AppointmentEmailData {
  appointmentId: string;
  customerName: string;
  consultantName: string;
  topicName: string;
  appointmentDate: string;   // Persian-formatted date string
  startTime: string;
  endTime: string;
  siteUrl?: string;
}

export function renderAppointmentConfirmation(d: AppointmentEmailData): { subject: string; html: string } {
  const subject = `تأیید نوبت مشاوره — روانا`;
  const html = wrap(`
    <div class="body">
      <h2>نوبت مشاوره شما ثبت شد ✓</h2>
      <p>با سلام، <strong>${d.customerName}</strong> عزیز،</p>
      <p>نوبت مشاوره شما با موفقیت ثبت شد. لطفاً جزئیات زیر را یادداشت کنید:</p>

      <div class="info-box">
        <p>مشاور: <strong>${d.consultantName}</strong></p>
        <p>موضوع: <strong>${d.topicName}</strong></p>
        <p>تاریخ: <strong>${d.appointmentDate}</strong></p>
        <p>ساعت: <strong>${d.startTime} تا ${d.endTime}</strong></p>
      </div>

      <p>در صورت نیاز به لغو یا تغییر وقت، لطفاً حداقل ۲۴ ساعت قبل از جلسه از طریق پنل کاربری اقدام کنید.</p>
      ${d.siteUrl ? `<a class="btn" href="${d.siteUrl}/dashboard">مشاهده نوبت</a>` : ''}
    </div>`, d.siteUrl);

  return { subject, html };
}

// ─── Appointment Reminder (24h) ───────────────────────────────────────────────
export function renderAppointmentReminder24h(d: AppointmentEmailData): { subject: string; html: string } {
  const subject = `یادآوری: جلسه مشاوره فردا — روانا`;
  const html = wrap(`
    <div class="body">
      <h2>یادآوری جلسه مشاوره</h2>
      <p>با سلام، <strong>${d.customerName}</strong> عزیز،</p>
      <p>جلسه مشاوره شما <strong>فردا</strong> برگزار می‌شود. لطفاً از حضور به موقع اطمینان حاصل کنید.</p>

      <div class="info-box">
        <p>مشاور: <strong>${d.consultantName}</strong></p>
        <p>موضوع: <strong>${d.topicName}</strong></p>
        <p>تاریخ: <strong>${d.appointmentDate}</strong></p>
        <p>ساعت: <strong>${d.startTime} تا ${d.endTime}</strong></p>
      </div>

      <hr class="divider">
      <p>برای لغو یا تغییر وقت، از پنل کاربری اقدام کنید. تغییرات کمتر از ۲ ساعت مانده به جلسه امکان‌پذیر نیست.</p>
      ${d.siteUrl ? `<a class="btn" href="${d.siteUrl}/dashboard">مشاهده نوبت</a>` : ''}
    </div>`, d.siteUrl);

  return { subject, html };
}

// ─── Appointment Reminder (1h) ────────────────────────────────────────────────
export function renderAppointmentReminder1h(d: AppointmentEmailData): { subject: string; html: string } {
  const subject = `یادآوری: جلسه مشاوره ۱ ساعت دیگر — روانا`;
  const html = wrap(`
    <div class="body">
      <h2>جلسه مشاوره شما ۱ ساعت دیگر است</h2>
      <p>با سلام، <strong>${d.customerName}</strong> عزیز،</p>
      <p>جلسه مشاوره شما <strong>یک ساعت دیگر</strong> شروع می‌شود. آماده باشید!</p>

      <div class="info-box">
        <p>مشاور: <strong>${d.consultantName}</strong></p>
        <p>موضوع: <strong>${d.topicName}</strong></p>
        <p>ساعت شروع: <strong>${d.startTime}</strong></p>
      </div>

      <p>در صورت بروز مشکل با پشتیبانی تماس بگیرید.</p>
    </div>`, d.siteUrl);

  return { subject, html };
}

// ─── Appointment Cancellation ─────────────────────────────────────────────────
export interface CancellationEmailData extends AppointmentEmailData {
  reason?: string;
  newDate?: string;
  newStartTime?: string;
}

export function renderAppointmentCancellation(d: CancellationEmailData): { subject: string; html: string } {
  const isReschedule = Boolean(d.newDate);
  const subject = isReschedule
    ? `تغییر زمان جلسه مشاوره — روانا`
    : `لغو نوبت مشاوره — روانا`;

  const html = wrap(`
    <div class="body">
      <h2>${isReschedule ? 'زمان جلسه مشاوره تغییر کرد' : 'نوبت مشاوره لغو شد'}</h2>
      <p>با سلام، <strong>${d.customerName}</strong> عزیز،</p>
      ${isReschedule
        ? `<p>نوبت مشاوره شما به زمان جدید زیر تغییر یافت:</p>
           <div class="info-box">
             <p>مشاور: <strong>${d.consultantName}</strong></p>
             <p>تاریخ جدید: <strong>${d.newDate}</strong></p>
             <p>ساعت جدید: <strong>${d.newStartTime}</strong></p>
           </div>`
        : `<p>متأسفانه نوبت مشاوره شما لغو شد.</p>
           <div class="info-box">
             <p>مشاور: <strong>${d.consultantName}</strong></p>
             <p>تاریخ: <strong>${d.appointmentDate}</strong></p>
             ${d.reason ? `<p>دلیل: ${d.reason}</p>` : ''}
           </div>`
      }
      <p>برای رزرو نوبت جدید می‌توانید از پنل کاربری اقدام کنید.</p>
      ${d.siteUrl ? `<a class="btn" href="${d.siteUrl}/appointment">رزرو نوبت جدید</a>` : ''}
    </div>`, d.siteUrl);

  return { subject, html };
}

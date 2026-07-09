import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, Tag, Phone, FileText, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import MainLayout from '@/components/layouts/MainLayout';
import { getConsultants, getAppointmentTopics, getConsultantAvailability, createAppointment } from '@/services/api';
import type { Consultant, AppointmentTopic, AppointmentAvailability } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { getDayName, formatTime } from '@/lib/utils';
import { toast } from 'sonner';

// Fire-and-forget: trigger appointment confirmation email via Edge Function
async function triggerAppointmentEmail(appointmentId: string) {
  try {
    await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-appointment-email`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ appointmentId, emailType: 'confirmation' }),
      },
    );
  } catch {
    // Email failure must not block the booking flow
  }
}

const STEPS = ['انتخاب مشاور', 'انتخاب زمان', 'موضوع و جزئیات', 'تأیید نهایی'];

const AppointmentPage: React.FC = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [topics, setTopics] = useState<AppointmentTopic[]>([]);
  const [availability, setAvailability] = useState<AppointmentAvailability[]>([]);
  const [loading, setLoading] = useState(false);

  // Form state
  const [selectedConsultant, setSelectedConsultant] = useState<Consultant | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<AppointmentTopic | null>(null);
  const [phone, setPhone] = useState(profile?.phone || '');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    Promise.all([getConsultants(), getAppointmentTopics()]).then(([c, t]) => {
      setConsultants(c);
      setTopics(t);
    });
  }, []);

  useEffect(() => {
    if (selectedConsultant) {
      getConsultantAvailability(selectedConsultant.id).then(setAvailability);
    }
  }, [selectedConsultant]);

  // Get available slots for selected date
  const getAvailableSlots = () => {
    if (!selectedDate) return [];
    const dayOfWeek = new Date(selectedDate).getDay();
    return availability.filter(a => a.day_of_week === dayOfWeek);
  };

  const availableSlots = getAvailableSlots();

  // Min date = tomorrow
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  const handleSubmit = async () => {
    if (!user || !selectedConsultant || !selectedDate || !selectedSlot) {
      toast.error('لطفاً همه موارد را تکمیل کنید');
      return;
    }
    setLoading(true);
    const { data: newAppt, error } = await createAppointment({
      user_id: user.id,
      consultant_id: selectedConsultant.id,
      topic_id: selectedTopic?.id || null,
      appointment_date: selectedDate,
      start_time: selectedSlot.start,
      end_time: selectedSlot.end,
      user_phone: phone,
      notes: notes || null,
      status: 'pending',
    });
    setLoading(false);
    if (error) {
      toast.error('خطا در ثبت نوبت');
      return;
    }
    // Trigger appointment confirmation email (non-blocking)
    if (newAppt?.id) triggerAppointmentEmail(newAppt.id);
    setSubmitted(true);
  };

  if (submitted) return (
    <MainLayout>
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-success" />
        <h2 className="text-2xl font-bold mb-3">نوبت شما ثبت شد!</h2>
        <p className="text-muted-foreground mb-6">
          نوبت شما با {selectedConsultant?.name} در تاریخ {selectedDate} ساعت {selectedSlot?.start.slice(0, 5)} ثبت شد.<br />
          پس از تأیید مشاور، اطلاعرسانی می‌شود.
        </p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => navigate('/dashboard')}>مشاهده نوبت‌ها</Button>
          <Button variant="outline" onClick={() => { setSubmitted(false); setStep(0); setSelectedConsultant(null); setSelectedDate(''); setSelectedSlot(null); }}>رزرو جدید</Button>
        </div>
      </div>
    </MainLayout>
  );

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-2">رزرو نوبت مشاوره</h1>
        <p className="text-muted-foreground text-sm mb-6">در چند قدم ساده نوبت خود را ثبت کنید</p>

        {/* Steps indicator */}
        <div className="flex items-center mb-8 overflow-x-auto pb-2">
          {STEPS.map((s, idx) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 shrink-0 ${idx <= step ? 'text-foreground' : 'text-muted-foreground'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  idx < step ? 'bg-primary text-primary-foreground' :
                  idx === step ? 'bg-primary text-primary-foreground' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {idx < step ? '✓' : idx + 1}
                </div>
                <span className="text-xs whitespace-nowrap">{s}</span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-3 min-w-4 ${idx < step ? 'bg-primary' : 'bg-border'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step 0: Choose consultant */}
        {step === 0 && (
          <div>
            <h2 className="font-semibold mb-4 flex items-center gap-2"><User className="w-5 h-5" /> انتخاب مشاور</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {consultants.map(c => (
                <Card
                  key={c.id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-hover ${selectedConsultant?.id === c.id ? 'border-primary ring-1 ring-primary' : 'border-border'}`}
                  onClick={() => setSelectedConsultant(c)}
                >
                  <CardContent className="p-4 flex gap-4">
                    <div className="shrink-0">
                      {c.avatar_url ? (
                        <img src={c.avatar_url} alt={c.name} className="w-16 h-16 rounded-full object-cover" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-xl font-bold">
                          {c.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{c.name}</p>
                      {c.title && <p className="text-xs text-muted-foreground mt-0.5">{c.title}</p>}
                      {c.bio && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{c.bio}</p>}
                      {c.specializations && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {c.specializations.map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <Button disabled={!selectedConsultant} onClick={() => setStep(1)}>
                ادامه
              </Button>
            </div>
          </div>
        )}

        {/* Step 1: Date & Time */}
        {step === 1 && (
          <div>
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Clock className="w-5 h-5" /> انتخاب تاریخ و ساعت</h2>

            <div className="space-y-2 mb-6">
              <Label>انتخاب تاریخ</Label>
              <Input
                type="date"
                min={minDateStr}
                value={selectedDate}
                onChange={e => { setSelectedDate(e.target.value); setSelectedSlot(null); }}
                className="ltr max-w-xs"
              />
            </div>

            {selectedDate && (
              <div>
                <p className="text-sm font-medium mb-3">
                  ساعت‌های موجود ({getDayName(new Date(selectedDate).getDay())})
                </p>
                {availableSlots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">در این روز ساعت موجودی وجود ندارد. روز دیگری انتخاب کنید.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {availableSlots.map(slot => (
                      <button
                        key={slot.id}
                        onClick={() => setSelectedSlot({ start: slot.start_time, end: slot.end_time })}
                        className={`px-4 py-2 text-sm border rounded-md transition-colors ${
                          selectedSlot?.start === slot.start_time
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'border-border hover:bg-muted'
                        }`}
                      >
                        {slot.start_time.slice(0, 5)} — {slot.end_time.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep(0)}>بازگشت</Button>
              <Button disabled={!selectedDate || !selectedSlot} onClick={() => setStep(2)}>ادامه</Button>
            </div>
          </div>
        )}

        {/* Step 2: Topic & Details */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-semibold flex items-center gap-2"><Tag className="w-5 h-5" /> موضوع و جزئیات</h2>

            <div>
              <Label className="mb-3 block">انتخاب موضوع مشاوره</Label>
              <div className="grid grid-cols-2 gap-2">
                {topics.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTopic(t)}
                    className={`p-3 text-right text-sm border rounded-md transition-colors ${
                      selectedTopic?.id === t.id ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">شماره موبایل <span className="text-destructive">*</span></Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="09123456789"
                className="ltr max-w-xs"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">توضیحات اضافی (اختیاری)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="هر توضیحی که فکر می‌کنید مفید است بنویسید..."
                rows={3}
              />
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>بازگشت</Button>
              <Button disabled={!phone} onClick={() => setStep(3)}>ادامه</Button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && selectedConsultant && selectedSlot && (
          <div>
            <h2 className="font-semibold mb-4 flex items-center gap-2"><CheckCircle className="w-5 h-5" /> تأیید نهایی</h2>

            <Card className="mb-6">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-4 border-b border-border pb-4">
                  {selectedConsultant.avatar_url ? (
                    <img src={selectedConsultant.avatar_url} className="w-14 h-14 rounded-full object-cover" alt="" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center font-bold">{selectedConsultant.name.charAt(0)}</div>
                  )}
                  <div>
                    <p className="font-semibold">{selectedConsultant.name}</p>
                    <p className="text-sm text-muted-foreground">{selectedConsultant.title}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">تاریخ</p>
                    <p className="font-medium">{selectedDate}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">ساعت</p>
                    <p className="font-medium">{selectedSlot.start.slice(0, 5)} — {selectedSlot.end.slice(0, 5)}</p>
                  </div>
                  {selectedTopic && (
                    <div>
                      <p className="text-muted-foreground mb-1">موضوع</p>
                      <p className="font-medium">{selectedTopic.title}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground mb-1">شماره موبایل</p>
                    <p className="font-medium ltr">{phone}</p>
                  </div>
                </div>

                {notes && (
                  <div className="border-t border-border pt-3">
                    <p className="text-muted-foreground text-sm mb-1">توضیحات</p>
                    <p className="text-sm">{notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {!user ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground mb-3">برای ثبت نوبت باید وارد شوید</p>
                <Button onClick={() => navigate('/login')}>ورود به حساب</Button>
              </div>
            ) : (
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep(2)}>بازگشت</Button>
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? 'در حال ثبت...' : 'ثبت نهایی نوبت'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default AppointmentPage;

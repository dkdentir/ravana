import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AdminLayout from '@/components/layouts/AdminLayout';
import { createProduct, updateProduct, getProductById, getAllCategoriesAdmin } from '@/services/api';
import { supabase } from '@/db/supabase';
import type { Category } from '@/types/types';
import { generateSlug } from '@/lib/utils';
import { toast } from 'sonner';

interface ProductForm {
  title: string;
  slug: string;
  description: string;
  price: number;
  original_price: number | null;
  product_type: 'physical' | 'article' | 'video';
  category_id: string;
  image_url: string;
  stock_quantity: number | null;
  page_count: number | null;
  duration_minutes: number | null;
  author: string;
  publisher: string;
  publish_year: number | null;
  weight_grams: number | null;
  is_active: boolean;
  is_featured: boolean;
  is_special_offer: boolean;
  chapters: { title: string; description: string; sort_order: number }[];
  specs: { spec_key: string; spec_value: string; sort_order: number }[];
}

const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id && id !== 'new';
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [pdfMain, setPdfMain] = useState<File | null>(null);
  const [pdfPreview, setPdfPreview] = useState<File | null>(null);

  const { register, handleSubmit, watch, setValue, control, reset, formState: { errors } } = useForm<ProductForm>({
    defaultValues: {
      product_type: 'article',
      is_active: true,
      is_featured: false,
      is_special_offer: false,
      chapters: [],
      specs: [],
    }
  });

  const { fields: chapterFields, append: appendChapter, remove: removeChapter } = useFieldArray({ control, name: 'chapters' });
  const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({ control, name: 'specs' });

  const productType = watch('product_type');
  const titleVal = watch('title');

  useEffect(() => { getAllCategoriesAdmin().then(setCategories); }, []);

  useEffect(() => {
    if (!isEdit) return;
    getProductById(id!).then(({ data }) => {
      if (data) {
        reset({
          title: data.title,
          slug: data.slug,
          description: data.description || '',
          price: data.price,
          original_price: data.original_price,
          product_type: data.product_type,
          category_id: data.category_id || '',
          image_url: data.image_url || '',
          stock_quantity: data.stock_quantity,
          page_count: data.page_count,
          duration_minutes: data.duration_minutes,
          author: data.author || '',
          publisher: data.publisher || '',
          publish_year: data.publish_year,
          weight_grams: data.weight_grams,
          is_active: data.is_active,
          is_featured: data.is_featured,
          is_special_offer: data.is_special_offer,
          chapters: data.product_chapters?.map(c => ({ title: c.title, description: c.description || '', sort_order: c.sort_order })) || [],
          specs: data.product_specs?.map(s => ({ spec_key: s.spec_key, spec_value: s.spec_value, sort_order: s.sort_order })) || [],
        });
        setImagePreview(data.image_url || '');
      }
      setLoading(false);
    });
  }, [id, isEdit]);

  useEffect(() => {
    if (!isEdit && titleVal) {
      setValue('slug', generateSlug(titleVal));
    }
  }, [titleVal, isEdit]);

  const uploadFile = async (file: File, bucket: string, path: string) => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (error) throw error;
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
    return urlData.publicUrl;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: ProductForm) => {
    setSaving(true);
    try {
      let imageUrl = data.image_url;
      if (imageFile) {
        imageUrl = await uploadFile(imageFile, 'products', `images/${Date.now()}-${imageFile.name}`);
      }

      const payload = {
        ...data,
        image_url: imageUrl || null,
        category_id: data.category_id || null,
        original_price: data.original_price || null,
        stock_quantity: data.stock_quantity || null,
        page_count: data.page_count || null,
        duration_minutes: data.duration_minutes || null,
        publish_year: data.publish_year || null,
        weight_grams: data.weight_grams || null,
        author: data.author || null,
        publisher: data.publisher || null,
      };

      // Remove chapters/specs from payload (managed separately)
      const { chapters, specs, ...productPayload } = payload;

      let productId = id;
      if (isEdit) {
        await updateProduct(id!, productPayload);
      } else {
        const { data: newProduct } = await createProduct(productPayload);
        productId = (newProduct as any)?.id;
      }

      if (productId) {
        // Save chapters
        await supabase.from('product_chapters').delete().eq('product_id', productId);
        if (chapters.length > 0) {
          await supabase.from('product_chapters').insert(
            chapters.map((c, i) => ({ ...c, product_id: productId, sort_order: i + 1 }))
          );
        }
        // Save specs
        await supabase.from('product_specs').delete().eq('product_id', productId);
        if (specs.length > 0) {
          await supabase.from('product_specs').insert(
            specs.map((s, i) => ({ ...s, product_id: productId, sort_order: i + 1 }))
          );
        }
        // Upload PDFs for articles
        if (pdfMain && productId) {
          const pdfUrl = await uploadFile(pdfMain, 'products', `pdfs/${productId}-main.pdf`);
          await supabase.from('product_attachments').upsert({
            product_id: productId,
            attachment_type: 'main_pdf',
            file_url: pdfUrl,
            file_name: pdfMain.name,
            sort_order: 1,
          });
        }
        if (pdfPreview && productId) {
          const previewUrl = await uploadFile(pdfPreview, 'products', `pdfs/${productId}-preview.pdf`);
          await supabase.from('product_attachments').upsert({
            product_id: productId,
            attachment_type: 'preview_pdf',
            file_url: previewUrl,
            file_name: pdfPreview.name,
            sort_order: 2,
          });
        }
      }

      toast.success(isEdit ? 'محصول بروزرسانی شد' : 'محصول ایجاد شد');
      navigate('/admin/products');
    } catch (err) {
      toast.error('خطا در ذخیره محصول');
      console.error(err);
    }
    setSaving(false);
  };

  if (loading) return <AdminLayout><div className="flex items-center justify-center h-48 text-muted-foreground">در حال بارگذاری...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="max-w-4xl space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/products')} className="gap-2">
            <ArrowRight className="w-4 h-4" />
          </Button>
          <h1 className="text-xl font-bold">{isEdit ? 'ویرایش محصول' : 'محصول جدید'}</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Basic info */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">اطلاعات پایه</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>نوع محصول</Label>
                  <Select value={productType} onValueChange={v => setValue('product_type', v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="article">مقاله</SelectItem>
                      <SelectItem value="video">فیلم آموزشی</SelectItem>
                      <SelectItem value="physical">کالای فیزیکی</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>دسته‌بندی</Label>
                  <Select value={watch('category_id') || ''} onValueChange={v => setValue('category_id', v)}>
                    <SelectTrigger><SelectValue placeholder="انتخاب دسته‌بندی" /></SelectTrigger>
                    <SelectContent>
                      {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>عنوان محصول <span className="text-destructive">*</span></Label>
                <Input {...register('title', { required: 'عنوان الزامی است' })} />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Slug (آدرس یکتا)</Label>
                <Input {...register('slug', { required: 'الزامی است' })} className="ltr" />
              </div>

              <div className="space-y-2">
                <Label>توضیحات</Label>
                <Textarea {...register('description')} rows={3} />
              </div>
            </CardContent>
          </Card>

          {/* Price */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">قیمت‌گذاری</CardTitle></CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>قیمت (تومان) <span className="text-destructive">*</span></Label>
                <Input type="number" min="0" {...register('price', { required: true, valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label>قیمت اصلی (قبل از تخفیف)</Label>
                <Input type="number" min="0" {...register('original_price', { valueAsNumber: true })} placeholder="اختیاری" />
              </div>
              {productType === 'physical' && (
                <div className="space-y-2">
                  <Label>تعداد موجودی</Label>
                  <Input type="number" min="0" {...register('stock_quantity', { valueAsNumber: true })} />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Media */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">تصویر و فایل‌ها</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>تصویر محصول</Label>
                <div className="flex gap-4 items-start">
                  {imagePreview && (
                    <img src={imagePreview} alt="" className="w-20 h-20 object-cover rounded-md border border-border" />
                  )}
                  <div className="flex-1">
                    <Input type="file" accept="image/*" onChange={handleImageChange} className="mb-2" />
                    <p className="text-xs text-muted-foreground">یا آدرس تصویر را وارد کنید:</p>
                    <Input
                      {...register('image_url')}
                      placeholder="https://..."
                      className="ltr mt-1"
                      onChange={e => { register('image_url').onChange(e); setImagePreview(e.target.value); }}
                    />
                  </div>
                </div>
              </div>

              {productType === 'article' && (
                <>
                  <div className="space-y-2">
                    <Label>فایل PDF اصلی (محصول)</Label>
                    <Input type="file" accept=".pdf" onChange={e => setPdfMain(e.target.files?.[0] || null)} />
                  </div>
                  <div className="space-y-2">
                    <Label>فایل PDF پیش‌نمایش (اختیاری)</Label>
                    <Input type="file" accept=".pdf" onChange={e => setPdfPreview(e.target.files?.[0] || null)} />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Type-specific fields */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {productType === 'article' ? 'مشخصات مقاله' : productType === 'video' ? 'مشخصات فیلم' : 'مشخصات کالا'}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              {productType === 'article' && (
                <>
                  <div className="space-y-2">
                    <Label>تعداد صفحات</Label>
                    <Input type="number" min="0" {...register('page_count', { valueAsNumber: true })} />
                  </div>
                  <div className="space-y-2">
                    <Label>نویسنده</Label>
                    <Input {...register('author')} />
                  </div>
                  <div className="space-y-2">
                    <Label>ناشر</Label>
                    <Input {...register('publisher')} />
                  </div>
                  <div className="space-y-2">
                    <Label>سال انتشار</Label>
                    <Input type="number" {...register('publish_year', { valueAsNumber: true })} />
                  </div>
                </>
              )}
              {productType === 'video' && (
                <>
                  <div className="space-y-2">
                    <Label>مدت زمان (دقیقه)</Label>
                    <Input type="number" min="0" {...register('duration_minutes', { valueAsNumber: true })} />
                  </div>
                  <div className="space-y-2">
                    <Label>مدرس</Label>
                    <Input {...register('author')} />
                  </div>
                </>
              )}
              {productType === 'physical' && (
                <>
                  <div className="space-y-2">
                    <Label>وزن (گرم)</Label>
                    <Input type="number" min="0" {...register('weight_grams', { valueAsNumber: true })} />
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Chapters (articles) */}
          {productType === 'article' && (
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base">فهرست فصل‌ها</CardTitle>
                <Button type="button" size="sm" variant="outline" onClick={() => appendChapter({ title: '', description: '', sort_order: chapterFields.length + 1 })}>
                  <Plus className="w-4 h-4 ml-1" /> افزودن فصل
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {chapterFields.map((field, idx) => (
                  <div key={field.id} className="flex gap-3 items-start">
                    <div className="flex-1 grid md:grid-cols-2 gap-2">
                      <Input placeholder={`عنوان فصل ${idx + 1}`} {...register(`chapters.${idx}.title`)} />
                      <Input placeholder="توضیحات (اختیاری)" {...register(`chapters.${idx}.description`)} />
                    </div>
                    <Button type="button" size="sm" variant="ghost" className="text-destructive h-9 w-9 p-0" onClick={() => removeChapter(idx)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                {chapterFields.length === 0 && <p className="text-sm text-muted-foreground">هنوز فصلی اضافه نشده</p>}
              </CardContent>
            </Card>
          )}

          {/* Specs (physical) */}
          {productType === 'physical' && (
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base">مشخصات فنی</CardTitle>
                <Button type="button" size="sm" variant="outline" onClick={() => appendSpec({ spec_key: '', spec_value: '', sort_order: specFields.length + 1 })}>
                  <Plus className="w-4 h-4 ml-1" /> افزودن مشخصه
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {specFields.map((field, idx) => (
                  <div key={field.id} className="flex gap-3 items-center">
                    <Input placeholder="نام مشخصه (مثلاً: رنگ)" {...register(`specs.${idx}.spec_key`)} />
                    <Input placeholder="مقدار" {...register(`specs.${idx}.spec_value`)} />
                    <Button type="button" size="sm" variant="ghost" className="text-destructive h-9 w-9 p-0" onClick={() => removeSpec(idx)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Settings */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">تنظیمات نمایش</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { field: 'is_active' as const, label: 'فعال', desc: 'محصول در سایت نمایش داده شود' },
                  { field: 'is_featured' as const, label: 'ویژه', desc: 'در بخش محصولات ویژه نمایش داده شود' },
                  { field: 'is_special_offer' as const, label: 'پیشنهاد ویژه', desc: 'در بخش تخفیفات نمایش داده شود' },
                ].map(item => (
                  <div key={item.field} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch
                      checked={watch(item.field) || false}
                      onCheckedChange={v => setValue(item.field, v)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3 pb-6">
            <Button type="button" variant="outline" onClick={() => navigate('/admin/products')}>انصراف</Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'در حال ذخیره...' : isEdit ? 'بروزرسانی' : 'ایجاد محصول'}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminProductFormPage;

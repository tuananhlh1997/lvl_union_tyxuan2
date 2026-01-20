# Hướng dẫn Setup Tự động Xóa Dữ liệu Sau 6 Tháng

## ✅ Đã thực hiện

### 1. Cấu trúc Database
- ✅ Thêm cột `recruitment_status`: Theo dõi trạng thái (pending/hired/rejected)
- ✅ Thêm cột `auto_delete_date`: Tự động tính = created_at + 6 tháng
- ✅ Thêm cột `is_deleted`: Soft delete (không xóa hẳn ngay)
- ✅ Thêm cột `deleted_at`: Thời gian xóa
- ✅ Thêm cột `deletion_reason`: Lý do xóa

### 2. Functions
- ✅ `set_auto_delete_date()`: Tự động set ngày xóa khi insert
- ✅ `auto_soft_delete_expired_records()`: Soft delete dữ liệu hết hạn
- ✅ `hard_delete_soft_deleted_records()`: Hard delete sau 30 ngày

## 📋 Cách Setup

### Bước 1: Chạy SQL Script
```sql
-- Chạy file add_auto_delete_policy.sql trên Supabase
```

### Bước 2: Setup Cron Job trên Supabase

#### Option 1: Sử dụng pg_cron (Recommended)
```sql
-- Enable pg_cron extension
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Tạo cron job chạy mỗi ngày lúc 2:00 AM
SELECT cron.schedule(
  'auto-delete-expired-recruitment-data',
  '0 2 * * *', -- Mỗi ngày lúc 2:00 AM
  $$SELECT auto_soft_delete_expired_records()$$
);

-- Tạo cron job hard delete mỗi tuần
SELECT cron.schedule(
  'hard-delete-old-data',
  '0 3 * * 0', -- Mỗi Chủ nhật lúc 3:00 AM
  $$SELECT hard_delete_soft_deleted_records()$$
);
```

#### Option 2: Sử dụng Supabase Edge Functions
Tạo Edge Function chạy theo schedule:
```typescript
// supabase/functions/auto-delete/index.ts
import { createClient } from '@supabase/supabase-js'

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data, error } = await supabase.rpc('auto_soft_delete_expired_records')
  
  return new Response(
    JSON.stringify({ deleted_count: data, error }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

#### Option 3: Sử dụng External Cron Service
- Vercel Cron Jobs
- GitHub Actions
- AWS EventBridge

### Bước 3: Monitoring

#### Query kiểm tra dữ liệu sắp hết hạn:
```sql
SELECT 
  person_name, 
  cccd, 
  created_at, 
  auto_delete_date,
  recruitment_status,
  EXTRACT(DAY FROM (auto_delete_date - NOW())) as days_until_deletion
FROM public.data_recruitment_preview
WHERE is_deleted = FALSE
  AND recruitment_status != 'hired'
  AND auto_delete_date <= NOW() + INTERVAL '30 days'
ORDER BY auto_delete_date;
```

#### Query thống kê:
```sql
SELECT 
  recruitment_status,
  COUNT(*) as total,
  COUNT(CASE WHEN is_deleted = TRUE THEN 1 END) as deleted_count,
  COUNT(CASE WHEN auto_delete_date <= NOW() THEN 1 END) as expired_count
FROM public.data_recruitment_preview
GROUP BY recruitment_status;
```

## 🔄 Quy trình Xóa Dữ liệu

1. **Ngày 0**: Người dùng nộp hồ sơ → `created_at`, `auto_delete_date = created_at + 6 tháng`
2. **Trong 6 tháng**: HR cập nhật `recruitment_status`:
   - `hired`: Được tuyển → KHÔNG xóa
   - `rejected`: Không tuyển → Sẽ xóa sau 6 tháng
   - `pending`: Chưa quyết định → Sẽ xóa sau 6 tháng
3. **Sau 6 tháng**: Cron job chạy → Soft delete (set `is_deleted = TRUE`)
4. **Sau 30 ngày nữa**: Hard delete khỏi database

## ⚠️ Lưu ý Quan trọng

1. **Backup trước khi xóa**: Nên backup dữ liệu trước khi hard delete
2. **Thông báo người dùng**: Gửi email thông báo trước khi xóa
3. **Audit log**: Lưu log các record đã xóa
4. **Compliance**: Đảm bảo tuân thủ PDPA/GDPR

## 📊 Dashboard Monitoring

Tạo view để theo dõi:
```sql
CREATE OR REPLACE VIEW recruitment_data_status AS
SELECT 
  DATE(created_at) as date,
  recruitment_status,
  COUNT(*) as total,
  COUNT(CASE WHEN is_deleted = TRUE THEN 1 END) as deleted,
  COUNT(CASE WHEN auto_delete_date <= NOW() THEN 1 END) as expired
FROM public.data_recruitment_preview
GROUP BY DATE(created_at), recruitment_status
ORDER BY date DESC;
```

## 🔧 Manual Operations

### Đánh dấu người được tuyển (KHÔNG xóa):
```sql
UPDATE public.data_recruitment_preview
SET 
  recruitment_status = 'hired',
  recruitment_decision_date = NOW()
WHERE cccd = '001234567890';
```

### Chạy xóa thủ công:
```sql
-- Soft delete
SELECT auto_soft_delete_expired_records();

-- Hard delete
SELECT hard_delete_soft_deleted_records();
```

### Khôi phục dữ liệu đã soft delete:
```sql
UPDATE public.data_recruitment_preview
SET 
  is_deleted = FALSE,
  deleted_at = NULL,
  deletion_reason = NULL
WHERE cccd = '001234567890';
```

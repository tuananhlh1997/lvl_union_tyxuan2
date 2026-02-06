# Hướng dẫn Setup Chat với Supabase

## 1. Tạo Supabase Project (FREE)

1. Truy cập: https://supabase.com
2. Đăng ký/Đăng nhập
3. Tạo project mới (chọn region gần nhất)
4. Lấy URL và ANON KEY từ Settings > API

## 2. Tạo Tables

Vào SQL Editor và chạy các câu lệnh sau:

```sql
-- Bảng messages (tin nhắn)
CREATE TABLE messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng online_users (user đang online)
CREATE TABLE online_users (
  user_id TEXT PRIMARY KEY,
  user_name TEXT NOT NULL,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index để query nhanh hơn
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_online_users_last_seen ON online_users(last_seen);

-- Enable Realtime cho messages
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
```

## 3. Cấu hình Row Level Security (RLS)

```sql
-- Bật RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE online_users ENABLE ROW LEVEL SECURITY;

-- Policy cho messages: Cho phép tất cả (vì đã có auth từ app)
CREATE POLICY "Allow all for messages" ON messages FOR ALL USING (true);

-- Policy cho online_users: Cho phép tất cả
CREATE POLICY "Allow all for online_users" ON online_users FOR ALL USING (true);
```

## 4. Cấu hình .env

Cập nhật file `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## 5. Tự động xóa tin nhắn cũ (Optional)

Tạo function để xóa tin nhắn cũ hơn 1 ngày:

```sql
-- Function xóa tin nhắn cũ
CREATE OR REPLACE FUNCTION delete_old_messages()
RETURNS void AS $$
BEGIN
  DELETE FROM messages 
  WHERE created_at < NOW() - INTERVAL '1 day';
END;
$$ LANGUAGE plpgsql;

-- Tạo cron job chạy mỗi ngày lúc 00:00
-- (Cần enable pg_cron extension trong Supabase Dashboard)
SELECT cron.schedule(
  'delete-old-messages',
  '0 0 * * *',
  'SELECT delete_old_messages();'
);
```

## 6. Test

1. Mở 2 tab/window khác nhau
2. Đăng nhập 2 user khác nhau
3. Chat với nhau
4. Tin nhắn sẽ real-time sync

## Tính năng

✅ Real-time chat giữa 2 users
✅ Hiển thị users đang online
✅ Lưu lịch sử chat
✅ Tự động xóa tin nhắn cũ hơn 1 ngày
✅ Unread message count
✅ Responsive UI

## Giới hạn FREE tier

- 500MB database
- 2GB bandwidth/tháng
- 50,000 monthly active users
- Realtime connections: 200 concurrent

**Đủ cho hệ thống HR nhỏ!**


## 7. Update Schema cho Typing & Read Status

Chạy SQL sau để thêm các field mới:

```sql
-- Thêm is_read vào messages
ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;

-- Thêm typing status vào online_users
ALTER TABLE online_users ADD COLUMN IF NOT EXISTS is_typing BOOLEAN DEFAULT false;
ALTER TABLE online_users ADD COLUMN IF NOT EXISTS typing_to TEXT;

-- Index cho is_read
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON messages(is_read);

-- Enable Realtime cho online_users
ALTER PUBLICATION supabase_realtime ADD TABLE online_users;
```

## Tính năng mới

✅ **Typing indicator**: Hiển thị "Đang soạn tin..." khi user đang gõ
✅ **Read status**: 
  - ✓ = Đã gửi
  - ✓✓ = Đã xem
✅ **Auto mark as read**: Tự động đánh dấu đã đọc khi mở chat

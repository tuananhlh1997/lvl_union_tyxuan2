# Hướng dẫn chạy Backend EasyOCR

## Bước 1: Cài đặt Python
- Tải Python 3.8+ từ: https://www.python.org/downloads/
- Tick "Add Python to PATH" khi cài

## Bước 2: Cài đặt thư viện
```bash
cd backend
pip install -r requirements.txt
```

## Bước 3: Chạy Backend
```bash
python main.py
```
Backend sẽ chạy tại: http://localhost:8000

## Bước 4: Chạy Frontend (terminal mới)
```bash
npm run dev
```

## Lưu ý:
- Lần đầu chạy EasyOCR sẽ tải model (~100MB), mất 2-3 phút
- Backend phải chạy trước khi dùng frontend
- MIỄN PHÍ 100%, không giới hạn requests

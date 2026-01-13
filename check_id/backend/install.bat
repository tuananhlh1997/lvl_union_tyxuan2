@echo off
echo Installing EasyOCR Backend...
echo.

echo Step 1: Installing PyTorch (CPU version)...
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu

echo.
echo Step 2: Installing other dependencies...
pip install easyocr fastapi uvicorn python-multipart Pillow

echo.
echo Installation complete!
echo Run: python main.py
pause

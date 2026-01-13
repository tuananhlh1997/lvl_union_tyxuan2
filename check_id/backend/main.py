# Backend Python với EasyOCR - MIỄN PHÍ 100%
# Cài đặt: pip install easyocr fastapi uvicorn python-multipart pillow

from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import easyocr
import re
from PIL import Image
import io
import base64

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

reader = easyocr.Reader(['vi', 'en'], gpu=False)

def extract_cccd_info(text: str):
    data = {}
    
    id_match = re.search(r'(\d{12})', text)
    if id_match:
        data['id'] = id_match.group(1)
    
    mrz_match = re.search(r'IDVNM(\d{12})', text)
    if mrz_match:
        data['id'] = mrz_match.group(1)
    
    name_match = re.search(r'([A-Z]+)<<([A-Z<]+)', text)
    if name_match:
        last_name = name_match.group(1)
        first_name = name_match.group(2).replace('<', ' ').strip()
        data['name'] = f"{last_name} {first_name}"
    
    dob_gender_match = re.search(r'(\d{6})([MF])', text)
    if dob_gender_match:
        yy, mm, dd = dob_gender_match.group(1)[:2], dob_gender_match.group(1)[2:4], dob_gender_match.group(1)[4:6]
        year = f"19{yy}" if int(yy) > 50 else f"20{yy}"
        data['dob'] = f"{dd}/{mm}/{year}"
        data['gender'] = 'Nam' if dob_gender_match.group(2) == 'M' else 'Nữ'
    
    if 'VNM' in text or 'VIETNAM' in text.upper():
        data['nationality'] = 'Việt Nam'
    
    return data

@app.post("/ocr/cccd")
async def ocr_cccd_base64(data: dict):
    image_data = base64.b64decode(data['image'].split(',')[1])
    image = Image.open(io.BytesIO(image_data))
    
    results = reader.readtext(image)
    full_text = ' '.join([text for (bbox, text, prob) in results])
    
    cccd_data = extract_cccd_info(full_text)
    
    return {
        "success": True,
        "data": cccd_data,
        "raw_text": full_text
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

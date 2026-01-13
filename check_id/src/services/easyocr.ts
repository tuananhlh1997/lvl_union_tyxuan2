// EasyOCR Backend Service - MIỄN PHÍ 100%

export interface EasyOCRResponse {
  id: string;
  name: string;
  dob: string;
  gender: string;
  nationality: string;
}

const BACKEND_URL = 'http://localhost:8000';

export const readCCCDWithEasyOCR = async (imageBase64: string): Promise<EasyOCRResponse> => {
  const response = await fetch(`${BACKEND_URL}/ocr/cccd`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image: imageBase64,
    }),
  });

  const result = await response.json();
  
  if (result.success) {
    return result.data;
  }
  
  throw new Error('EasyOCR Error');
};

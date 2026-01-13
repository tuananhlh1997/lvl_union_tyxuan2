// FPT.AI eKYC API - 1000 requests/tháng MIỄN PHÍ
// Đăng ký: https://ekyc.fpt.ai/

const FPT_API_KEY = 's1fMKslDdSrz2X6vH3x0GDqkDNCdOm2w';

export interface FPTCCCDResponse {
  id: string;
  name: string;
  dob: string;
  gender: string;
  nationality: string;
  home: string;
  address: string;
  doe: string;
}

export const readCCCDWithFPT = async (imageBase64: string): Promise<FPTCCCDResponse> => {
  const response = await fetch('https://api.fpt.ai/vision/idr/vnm', {
    method: 'POST',
    headers: {
      'api-key': FPT_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image: imageBase64.split(',')[1],
    }),
  });

  const result = await response.json();
  
  if (result.errorCode === 0) {
    const data = result.data[0];
    return {
      id: data.id || '',
      name: data.name || '',
      dob: data.dob || '',
      gender: data.sex || '',
      nationality: data.nationality || '',
      home: data.home || '',
      address: data.address || '',
      doe: data.doe || '',
    };
  }
  
  throw new Error(result.errorMessage || 'FPT API Error');
};

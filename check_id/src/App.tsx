import { useState, useRef } from 'react';
import { readCCCDWithEasyOCR } from './services/easyocr';

interface CCCDData {
  id: string;
  name: string;
  dob: string;
  gender: string;
  nationality: string;
  origin: string;
  residence: string;
  expiry: string;
}

function App() {
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [cccdData, setCccdData] = useState<Partial<CCCDData>>({});
  const [rawText, setRawText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeCamera, setActiveCamera] = useState<'front' | 'back' | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const extractCCCDInfo = (text: string): Partial<CCCDData> => {
    const data: Partial<CCCDData> = {};
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    
    // Tìm MRZ (Machine Readable Zone) - dòng mã vạch
    const mrzMatch = text.match(/([A-Z0-9<]{30,})/g);
    if (mrzMatch) {
      for (const mrz of mrzMatch) {
        // Tìm số CCCD trong MRZ: IDVNM + 12 số
        const idInMrz = mrz.match(/IDVNM(\d{12})/);
        if (idInMrz) data.id = idInMrz[1];
        
        // Tìm tên trong MRZ: Họ<<Tên<Tên_Đệm
        const nameInMrz = mrz.match(/([A-Z]+)<<([A-Z<]+)/);
        if (nameInMrz) {
          const lastName = nameInMrz[1];
          const firstName = nameInMrz[2].replace(/<+/g, ' ').trim();
          data.name = `${lastName} ${firstName}`.replace(/\s+/g, ' ');
        }
        
        // Tìm ngày sinh và giới tính: YYMMDD + giới tính (M/F)
        const dobGenderMatch = mrz.match(/(\d{6})([MF])/);
        if (dobGenderMatch) {
          const yy = dobGenderMatch[1].substring(0, 2);
          const mm = dobGenderMatch[1].substring(2, 4);
          const dd = dobGenderMatch[1].substring(4, 6);
          const year = parseInt(yy) > 50 ? `19${yy}` : `20${yy}`;
          data.dob = `${dd}/${mm}/${year}`;
          data.gender = dobGenderMatch[2] === 'M' ? 'Nam' : 'Nữ';
        }
      }
    }
    
    // Fallback: Tìm số CCCD (12 chữ số)
    if (!data.id) {
      const idMatch = text.match(/(\d{12})/g);
      if (idMatch) data.id = idMatch[0];
    }

    // Fallback: Tìm ngày sinh
    if (!data.dob) {
      const dobMatch = text.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/g);
      if (dobMatch && dobMatch[0]) data.dob = dobMatch[0];
    }

    // Tìm giới tính
    if (!data.gender) {
      if (/\bnam\b/i.test(text)) data.gender = 'Nam';
      else if (/\bnữ\b|\bfemale\b/i.test(text)) data.gender = 'Nữ';
    }

    // Tìm quốc tịch
    if (/việt.*nam|vietnam|VNM/i.test(text)) data.nationality = 'Việt Nam';

    // Tìm ngày hết hạn
    const allDates = text.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/g);
    if (allDates && allDates.length > 1) {
      data.expiry = allDates[allDates.length - 1];
    }

    return data;
  };

  const processImage = async (imageUrl: string, side: 'front' | 'back') => {
    setIsProcessing(true);
    try {
      const result = await readCCCDWithEasyOCR(imageUrl);
      
      console.log('EasyOCR Result:', result);
      setRawText(JSON.stringify(result, null, 2));
      
      setCccdData(prev => ({ ...prev, ...result }));
    } catch (error) {
      console.error('OCR Error:', error);
      alert('Lỗi: Đảm bảo backend Python đang chạy (chạy backend/start.bat)');
    }
    setIsProcessing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        if (side === 'front') {
          setFrontImage(imageUrl);
        } else {
          setBackImage(imageUrl);
        }
        processImage(imageUrl, side);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async (side: 'front' | 'back') => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setActiveCamera(side);
      }
    } catch (error) {
      console.error('Camera Error:', error);
      alert('Không thể truy cập camera');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && activeCamera) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const imageUrl = canvas.toDataURL('image/jpeg');
      
      if (activeCamera === 'front') {
        setFrontImage(imageUrl);
      } else {
        setBackImage(imageUrl);
      }
      
      stopCamera();
      processImage(imageUrl, activeCamera);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setActiveCamera(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">Đọc CCCD OCR</h1>
        
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Mặt trước */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Mặt trước</h2>
            {frontImage ? (
              <img src={frontImage} alt="CCCD mặt trước" className="w-full rounded mb-4" />
            ) : (
              <div className="w-full h-48 bg-gray-200 rounded mb-4 flex items-center justify-center">
                <span className="text-gray-500">Chưa có ảnh</span>
              </div>
            )}
            <div className="flex gap-2">
              <label className="flex-1 bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600 text-center">
                Upload
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'front')} className="hidden" />
              </label>
              <button onClick={() => startCamera('front')} className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                Chụp
              </button>
            </div>
          </div>

          {/* Mặt sau */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Mặt sau</h2>
            {backImage ? (
              <img src={backImage} alt="CCCD mặt sau" className="w-full rounded mb-4" />
            ) : (
              <div className="w-full h-48 bg-gray-200 rounded mb-4 flex items-center justify-center">
                <span className="text-gray-500">Chưa có ảnh</span>
              </div>
            )}
            <div className="flex gap-2">
              <label className="flex-1 bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600 text-center">
                Upload
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'back')} className="hidden" />
              </label>
              <button onClick={() => startCamera('back')} className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
                Chụp
              </button>
            </div>
          </div>
        </div>

        {/* Camera Modal */}
        {activeCamera && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full">
              <video ref={videoRef} autoPlay className="w-full rounded mb-4" />
              <div className="flex gap-4">
                <button onClick={capturePhoto} className="flex-1 bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600">
                  Chụp ảnh
                </button>
                <button onClick={stopCamera} className="flex-1 bg-red-500 text-white px-6 py-3 rounded hover:bg-red-600">
                  Hủy
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Kết quả OCR */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Thông tin CCCD</h2>
          {isProcessing ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">Đang xử lý...</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex border-b pb-2">
                <span className="font-semibold w-40">Số CCCD:</span>
                <span>{cccdData.id || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-semibold w-40">Họ và tên:</span>
                <span>{cccdData.name || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-semibold w-40">Ngày sinh:</span>
                <span>{cccdData.dob || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-semibold w-40">Giới tính:</span>
                <span>{cccdData.gender || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-semibold w-40">Quốc tịch:</span>
                <span>{cccdData.nationality || '-'}</span>
              </div>
              <div className="flex border-b pb-2">
                <span className="font-semibold w-40">Có giá trị đến:</span>
                <span>{cccdData.expiry || '-'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Text OCR gốc để debug */}
        {rawText && (
          <div className="bg-white rounded-lg shadow-md p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Text OCR gốc (để debug)</h2>
            <pre className="bg-gray-100 p-4 rounded text-sm whitespace-pre-wrap">{rawText}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

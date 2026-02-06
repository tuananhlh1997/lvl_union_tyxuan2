import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Lottie from 'lottie-react';
import { ProtectedRoute } from '@/app/components/ProtectedRoute';

function LoadingPageContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [animationData, setAnimationData] = useState<any>(null);
  const isCDRoute = location.pathname.startsWith('/CD');

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    // Load animation data
    fetch('/shoe.json')
      .then(res => res.json())
      .then(data => {
        // Filter out unwanted layer
        data.layers = data.layers.filter((layer: any) => layer.nm !== 'bacground Outlines');
        setAnimationData(data);
      })
      .catch(error => {
        console.error('Error loading animation:', error);
      });

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const redirectPath = isCDRoute ? '/CD' : '/home';
      navigate(redirectPath);
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate, isCDRoute]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-white">
      {animationData && (
        <Lottie
          animationData={animationData}
          loop={true}
          autoplay={true}
          style={{ width: 384, height: 384 }} // w-96 h-96 = 384px
        />
      )}
    </div>
  );
}

export default function LoadingPage() {
  return (
    <ProtectedRoute>
      <LoadingPageContent />
    </ProtectedRoute>
  );
}
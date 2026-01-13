import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import lottie from 'lottie-web';
import { ProtectedRoute } from '@/app/components/ProtectedRoute';

function LoadingPageContent() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<any>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    
    fetch('/shoe.json')
      .then(res => res.json())
      .then(data => {
        if (containerRef.current) {
          if (animationRef.current) {
            animationRef.current.destroy();
          }
          containerRef.current.innerHTML = '';
          data.layers = data.layers.filter((layer: any) => layer.nm !== 'bacground Outlines');
          animationRef.current = lottie.loadAnimation({
            container: containerRef.current,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData: data,
          });
        }
      });

    return () => {
      document.body.style.overflow = 'auto';
      if (animationRef.current) {
        animationRef.current.destroy();
      }
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/');
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white">
      <div ref={containerRef} className="w-96 h-96" />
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

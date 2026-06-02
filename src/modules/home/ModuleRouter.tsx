import React from 'react';
import { Spin } from 'antd';
import { LayoutDashboard } from 'lucide-react';
import { componentMap } from './componentMap';

interface ModuleRouterProps {
  currentKey: string;
  homeDashboard: React.ReactNode;
}

const ModuleRouter: React.FC<ModuleRouterProps> = ({ currentKey, homeDashboard }) => {
  if (currentKey === 'dashboard') {
    return <div className="h-full w-full">{homeDashboard}</div>;
  }

  const Component = componentMap[currentKey];

  if (!Component) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 text-gray-400 h-full w-full">
        <LayoutDashboard size={48} className="mx-auto mb-4 opacity-20" />
        <p>Module "{currentKey}" chưa được đăng ký</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <React.Suspense fallback={
        <div className="flex items-center justify-center h-full w-full bg-white">
          <Spin /><div className="ml-3 text-blue-600 font-medium">Đang tải...</div>
        </div>
      }>
        <Component key={currentKey} />
      </React.Suspense>
    </div>
  );
};

export default React.memo(ModuleRouter);

import React from 'react';
import { LayoutDashboard } from 'lucide-react';

interface AppSiderProps {
  currentApp: string;
  appItems: any[];
  onAppClick: (key: string) => void;
  activeThemeColor: string;
}

export const AppSider: React.FC<AppSiderProps> = ({
  currentApp,
  appItems,
  onAppClick,
  activeThemeColor
}) => {
  return (
    <div className="flex flex-col items-center py-4 bg-gray-100 border-r border-gray-200 z-[50] shrink-0 w-[64px] transition-colors overflow-y-auto no-scrollbar">
      <div className="flex flex-col gap-3 w-full items-center">
        <div
          onClick={() => onAppClick('')}
          className={`flex flex-col items-center justify-center w-[54px] h-[56px] rounded-xl cursor-pointer group relative transition-all duration-200 ${currentApp === '' ? 'bg-white shadow-md' : 'hover:bg-gray-200/50'
            }`}
        >
          <LayoutDashboard size={20} className={currentApp === '' ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'} />
          <span className={`text-[9px] font-bold mt-1 px-1 text-center leading-tight uppercase tracking-tighter ${currentApp === '' ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`}>HOME</span>
          {currentApp === '' && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-blue-600" />}
        </div>
        {appItems.map((app) => {
          const isActive = currentApp === app.key;
          return (
            <div
              key={app.key}
              onClick={() => onAppClick(app.key)}
              className={`flex flex-col items-center justify-center w-[54px] h-[56px] rounded-xl cursor-pointer group relative transition-all duration-200 ${isActive ? 'bg-white shadow-md' : 'hover:bg-gray-200/50'
                }`}
            >
              <div className={isActive ? '' : 'text-gray-400 group-hover:text-gray-600'} style={{ color: isActive ? activeThemeColor : undefined }}>
                {React.isValidElement(app.icon) && React.cloneElement(app.icon as React.ReactElement<any>, { size: 20, style: { fontSize: 20 } })}
              </div>
              <span
                className={`text-[9px] font-bold mt-1 px-1 text-center leading-tight uppercase tracking-tighter ${isActive ? '' : 'text-gray-400 group-hover:text-gray-600'}`}
                style={{ color: isActive ? activeThemeColor : undefined }}
              >
                {app.label}
              </span>
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full" style={{ background: activeThemeColor }} />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-auto pt-4 flex flex-col items-center gap-1 opacity-30 hover:opacity-60 transition-opacity cursor-default">
        <span className="text-[8px] font-black tracking-widest uppercase">v1.0.0</span>
      </div>
    </div>
  );
};

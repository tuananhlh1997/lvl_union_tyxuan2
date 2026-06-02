import React from 'react';
import { Button, Tooltip } from 'antd';
import { Menu as MenuIcon, LayoutDashboard, MessageSquare, X } from 'lucide-react';

interface HomeTabBarProps {
  isSidebarOpen: boolean;
  onSidebarOpen: () => void;
  currentKey: string;
  visitedKeys: string[];
  searchableItems: any[];
  onAppClick: (key: string) => void;
  onMenuClick: (item: any, appKey: string) => void;
  onCloseTab: (key: string) => void;
  onCloseAll: () => void;
  t: any;
}

export const HomeTabBar: React.FC<HomeTabBarProps> = ({
  isSidebarOpen,
  onSidebarOpen,
  currentKey,
  visitedKeys,
  searchableItems,
  onAppClick,
  onMenuClick,
  onCloseTab,
  onCloseAll,
  t
}) => {
  return (
    <div className="h-[38px] bg-white border-b border-gray-200 flex items-center px-2 gap-1 overflow-x-auto no-scrollbar shrink-0 z-10">
      {!isSidebarOpen && (
        <Button
          type="text" size="small" icon={<MenuIcon size={15} />}
          className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md flex items-center justify-center h-7 w-7 transition-colors shrink-0 mr-1"
          onClick={onSidebarOpen}
        />
      )}

      {visitedKeys.filter(k => k !== 'dashboard').length > 0 && (
        <div
          onClick={() => onAppClick('')}
          className={`flex items-center h-[30px] px-3 rounded-md cursor-pointer transition-all duration-200 shrink-0 gap-2 ${currentKey === 'dashboard'
            ? 'bg-blue-50 text-blue-600 border border-blue-100'
            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
            }`}
        >
          <LayoutDashboard size={14} />
          <span className="text-[12px] font-medium whitespace-nowrap uppercase tracking-wider">{t.home.homeMenu}</span>
        </div>
      )}

      {visitedKeys.filter(k => k !== 'dashboard').map((key) => {
        const isActive = currentKey === key;
        const searchItem = searchableItems.find(i => i.key === key);
        const menuLabel = searchItem?.label || key;
        const icon = searchItem?.icon || <MessageSquare size={14} />;

        return (
          <div
            key={key}
            className={`group flex items-center h-[30px] px-3 rounded-md cursor-pointer transition-all duration-200 shrink-0 gap-2 relative border ${isActive
              ? 'bg-white border-gray-200 text-blue-600 shadow-sm'
              : 'bg-transparent border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`}
            onClick={() => {
              if (searchItem) onMenuClick(searchItem.rawItem, searchItem.appKey);
            }}
          >
            <div className={`transition-colors ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>
              {React.isValidElement(icon) ? React.cloneElement(icon as any, { size: 14 }) : <MessageSquare size={14} />}
            </div>
            <span className="text-[12px] font-medium whitespace-nowrap">{menuLabel}</span>
            <div
              className="w-4 h-4 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors opacity-0 group-hover:opacity-100"
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(key);
              }}
            >
              <X size={10} />
            </div>
            {isActive && (
              <div className="absolute bottom-[-1px] left-2 right-2 h-[2px] bg-blue-500 rounded-t-full" />
            )}
          </div>
        );
      })}

      {visitedKeys.filter(k => k !== 'dashboard').length > 0 && (
        <div className="ml-auto shrink-0 flex items-center gap-1 border-l border-gray-100 pl-1 mr-1">
          <Tooltip title={t.home.closeAllTabs}>
            <Button
              type="text" size="small"
              className="text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md flex items-center justify-center h-7 px-2 transition-colors shrink-0 group/closeall"
              onClick={onCloseAll}
            >
              <X size={13} className="group-hover/closeall:rotate-90 transition-transform duration-200" />
              <span className="text-[11px] font-semibold ml-1.5 uppercase tracking-tighter">{t.home.closeAll}</span>
            </Button>
          </Tooltip>
        </div>
      )}
    </div>
  );
};

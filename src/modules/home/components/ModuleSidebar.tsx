import React from 'react';
import { Button } from 'antd';
import { ChevronLeft, ChevronDown } from 'lucide-react';

interface ModuleSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentApp: string;
  appTitle: string;
  moduleItems: any[];
  currentKey: string;
  expandedKeys: string[];
  onToggleExpand: (key: string) => void;
  onMenuClick: (item: any, appKey: string) => void;
  activeThemeColor: string;
  t: any;
}

export const ModuleSidebar: React.FC<ModuleSidebarProps> = ({
  isOpen,
  onClose,
  currentApp,
  appTitle,
  moduleItems,
  currentKey,
  expandedKeys,
  onToggleExpand,
  onMenuClick,
  activeThemeColor,
  t
}) => {
  return (
    <div
      className="sidebar-panel h-full bg-white border-r border-gray-200 flex flex-col z-[40] shrink-0 transition-all duration-300 ease-in-out"
      style={{
        width: isOpen ? 240 : 0,
        opacity: isOpen ? 1 : 0,
        overflow: 'hidden',
      }}
    >
      <div className="h-[38px] px-5 flex items-center justify-between shrink-0 bg-white transition-colors border-b border-gray-100" style={{ minWidth: 240 }}>
        <span className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: activeThemeColor }}>
          {currentApp === '' ? t.dashboard.dashboard : appTitle}
        </span>
        <Button
          type="text" size="small" icon={<ChevronLeft size={14} />}
          className="w-5 h-5 p-0 flex items-center justify-center text-gray-400 hover:text-gray-500 hover:bg-gray-50 rounded-md transition-colors"
          onClick={onClose}
        />
      </div>

      <div className="flex-1 overflow-y-auto py-3 px-2 no-scrollbar" style={{ minWidth: 240 }}>
        {currentApp === '' && (
          <div className="px-3 py-4 text-center">
            <p className="text-[11px] text-gray-400 font-medium">{t.home.selectModuleToStart}</p>
          </div>
        )}

        {currentApp !== '' && (
          <div>
            {moduleItems.map((mod) => {
              const hasChildren = mod.children && mod.children.length > 0;
              const isExpanded = expandedKeys.includes(mod.key);
              const isActive = currentKey === mod.key || (mod.children?.some((c: any) => c.key === currentKey));

              return (
                <div key={mod.key}>
                  <div
                    onClick={() => hasChildren ? onToggleExpand(mod.key) : onMenuClick(mod.rawItem, currentApp)}
                    className={`flex items-center justify-between px-4 py-[7px] cursor-pointer text-[13px] border-l-[3px] rounded-r transition-colors ${isActive
                      ? 'font-semibold bg-blue-50 border-current'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800 border-transparent'
                      }`}
                    style={{ color: isActive ? activeThemeColor : undefined }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="shrink-0 w-4 h-4 flex items-center justify-center" style={{ color: isActive ? activeThemeColor : '#9ca3af' }}>
                        {React.isValidElement(mod.icon) && React.cloneElement(mod.icon as React.ReactElement<any>, { size: 15, style: { fontSize: 15 } })}
                      </div>
                      <span className="truncate">{mod.label}</span>
                    </div>
                    {hasChildren && (
                      <ChevronDown
                        size={13} className="text-gray-400 shrink-0 ml-1"
                        style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }}
                      />
                    )}
                  </div>

                  {hasChildren && (
                    <div style={{ maxHeight: isExpanded ? `${(mod.children?.length || 0) * 36}px` : '0px', overflow: 'hidden', transition: 'max-height 0.2s ease' }}>
                      <div className="ml-6 border-l border-gray-200 py-0.5">
                        {mod.children!.map((child: any) => {
                          const isChildActive = currentKey === child.key;
                          return (
                            <div
                              key={child.key}
                              onClick={() => onMenuClick(child.rawItem, currentApp)}
                              className={`pl-3 pr-3 py-[6px] text-[12px] cursor-pointer transition-colors rounded-r ${isChildActive
                                ? 'font-semibold bg-blue-50/50'
                                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                                }`}
                              style={{ color: isChildActive ? activeThemeColor : undefined }}
                            >
                              <span className="truncate block">{child.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

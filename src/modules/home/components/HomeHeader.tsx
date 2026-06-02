import React from 'react';
import { Layout, Avatar, Dropdown, Tooltip } from 'antd';
import { Search, ChevronDown } from 'lucide-react';
import cdLogoImage from '@/assets/images/cdlogo.jpg';
import type { Language } from '@/shared/i18n/translations';

const { Header } = Layout;

interface HomeHeaderProps {
  currentApp: string;
  appItems: any[];
  onAppClick: (key: string) => void;
  onSearchOpen: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  displayName: string;
  roleName: string;
  initials: string;
  onLogout: () => void;
  onShowContact: () => void;
  activeThemeColor: string;
  t: any;
}

const FlagIcon = ({ code, width = 20 }: { code: string; width?: number }) => {
  if (code === 'vi') {
    return (
      <svg width={width} viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">
        <rect fill="#da251d" width="900" height="600" />
        <polygon fill="#ffcd00" points="450,113 487,226 606,226 510,296 547,409 450,339 353,409 390,296 294,226 413,226" />
      </svg>
    );
  }
  return (
    <svg width={width} viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg">
      <clipPath id="s">
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id="t">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath="url(#s)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#t)" stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
};

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  currentApp,
  appItems,
  onAppClick,
  onSearchOpen,
  language,
  onChangeLanguage,
  displayName,
  roleName,
  initials,
  onLogout,
  onShowContact,
  activeThemeColor,
  t
}) => {
  return (
    <Header
      className="sticky top-0 z-[100] flex items-center px-4 transition-colors border-b border-gray-200 shadow-sm"
      style={{ background: '#ffffff', height: 46, lineHeight: '46px', padding: '0 16px' }}
    >
      <div className="flex items-center mr-6 shrink-0 gap-3 cursor-pointer" onClick={() => onAppClick('')}>
        <div className="relative">
          <img src={cdLogoImage} alt="Logo" className="h-[28px] object-contain rounded" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[13px] font-bold text-gray-900 leading-none">HRM</span>
          <span className="text-[9px] font-semibold text-blue-600 uppercase tracking-wider leading-none">{t.auth.cdPageTitle || 'Công Đoàn'}</span>
        </div>
      </div>

      <div className="hidden md:flex items-center">
        <div className="w-px h-4 bg-gray-300 mr-3" />
        <span className="text-gray-600 font-semibold text-[13px]">
          {currentApp === '' ? t.dashboard.systemManagement : (appItems.find(a => a.key === currentApp)?.label.toUpperCase() || t.dashboard.dashboard)}
        </span>
      </div>

      <div className="flex-1 flex justify-center px-4">
        <div
          className="max-w-[400px] w-full flex items-center h-[30px] bg-gray-100 rounded px-3 cursor-pointer hover:bg-gray-200 transition-all duration-200 border border-transparent hover:border-gray-300"
          style={{ lineHeight: '1' }}
          onClick={onSearchOpen}
        >
          <Search size={13} className="text-gray-500 mr-2" />
          <span className="text-[12px] text-gray-500 flex-1">{t.dashboard.searchPlaceholder}</span>
          <div className="flex items-center gap-0.5 ml-2 opacity-60">
            <span className="text-[10px] text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200 font-sans font-medium">Ctrl</span>
            <span className="text-[10px] text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-200 font-sans font-medium">K</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 ml-4 shrink-0">
        <Tooltip title={language === 'vi' ? 'English' : 'Tiếng Việt'}>
          <div
            onClick={() => onChangeLanguage(language === 'vi' ? 'en' : 'vi')}
            className="flex items-center cursor-pointer p-1 rounded hover:bg-gray-100 transition-colors"
          >
            <FlagIcon code={language} width={22} />
          </div>
        </Tooltip>

        <Dropdown menu={{
          items: [
            { key: 'contact', label: t.home.itSupport, onClick: onShowContact },
            { type: 'divider' },
            { key: 'logout', label: t?.home?.logout, danger: true, onClick: onLogout }
          ]
        }} trigger={['click']} placement="bottomRight">
          <div className="flex items-center gap-2 cursor-pointer pl-3 border-l border-gray-200 py-1 px-2 hover:bg-gray-50 rounded">
            <Avatar size={26} style={{ backgroundColor: activeThemeColor, color: '#fff', fontSize: 11, fontWeight: 600 }}>
              {initials}
            </Avatar>
            <div className="hidden lg:flex flex-col leading-tight">
              <span className="text-[12px] font-semibold text-gray-800">{displayName}</span>
              <span className="text-[10px] text-gray-500">{roleName}</span>
            </div>
            <ChevronDown size={11} className="text-gray-400" />
          </div>
        </Dropdown>
      </div>
    </Header>
  );
};

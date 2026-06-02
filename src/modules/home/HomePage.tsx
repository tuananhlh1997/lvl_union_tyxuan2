import React, { useState, useCallback, useMemo, useEffect, startTransition, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Spin, Typography } from 'antd';

import { useLanguage } from '@/shared/i18n/useLanguage';
import { useAuthStore } from '../auth/authStore';
import { useMenus, type MenuItem } from '../menu/api';
import ModuleRouter from './ModuleRouter';
import {
  DatabaseOutlined, TeamOutlined, AuditOutlined, MenuFoldOutlined,
  DashboardOutlined, SafetyCertificateOutlined, HistoryOutlined,
  IdcardOutlined, HeartOutlined, TrophyOutlined, UnorderedListOutlined,
  NodeIndexOutlined, CalendarOutlined, TeamOutlined as UsersIcon,
  WalletOutlined, StarOutlined, FileExcelOutlined
} from '@ant-design/icons';
import { Menu as MenuIcon, LayoutDashboard } from 'lucide-react';

// Components
import { HomeHeader } from './components/HomeHeader';
import { AppSider } from './components/AppSider';
import { ModuleSidebar } from './components/ModuleSidebar';
import { SearchModal } from './components/SearchModal';
import { ContactModal } from './components/ContactModal';

import './HomePage.css';

const ConnectionMonitor = lazy(() => import('@/shared/ConnectionMonitor').then(m => ({ default: m.ConnectionMonitor })));
const ExcelConfigPanel = lazy(() => import('@/shared/components/ExcelConfigPanel').then(m => ({ default: m.ExcelConfigPanel })));

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

const THEME_COLOR = '#1677ff';

const IT_CONTACTS = [
  { id: '78917', name: 'BIỆN CÔNG KHOA', email: 'khoait@tyxuan2.com.vn', role: 'leader' },
  { id: '86230', name: 'LÊ HOÀNG TUẤN ANH', email: 'tuananhlh@tyxuan2.com.vn', role: 'member' },
  { id: 'B119310', name: 'TRẦN LÂM', email: 'tranlam@tyxuan2.com.vn', role: 'member' },
];

export default function HomePage() {
  const [currentKey, setCurrentKey] = useState<string>('dashboard');
  const [currentApp, setCurrentApp] = useState<string>('');
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showContactInfo, setShowContactInfo] = useState(false);

  const { language, t, changeLanguage } = useLanguage();
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.clearAuth);

  const { data: rawMenus = [], isLoading } = useMenus(language);

  const activeThemeColor = THEME_COLOR;
  const displayName = user?.fullName || t?.home?.user || 'User';
  const roleName = user?.isAdmin ? t?.home?.admin || 'Admin' : t?.home?.employee || 'Employee';
  const initials = displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const getMenuName = useCallback((menu: MenuItem) => {
    return language === 'en' ? (menu.menuNameEn || menu.menuName) : menu.menuName;
  }, [language]);

  const iconMap: Record<string, React.ReactNode> = useMemo(() => ({
    'DM': <DatabaseOutlined />,
    'NS': <TeamOutlined />,
    'CD': <AuditOutlined />,
    'CN': <MenuFoldOutlined />,
    'TK': <DashboardOutlined />,
    'HT': <SafetyCertificateOutlined />,
    'HT-LOG': <HistoryOutlined />,
    'CN-CNHS': <IdcardOutlined />,
    'CN-CLDV': <HeartOutlined />,
    'CN-KT': <TrophyOutlined />,
    'TK-DSDV': <UnorderedListOutlined />,
    'TK-MQHHNCC': <NodeIndexOutlined />,
    'TK-BCHDCD': <CalendarOutlined />,
    'TK-BCHTNK': <UsersIcon />,
    'CN-LDSDP': <WalletOutlined />,
    'CN-KNDV': <StarOutlined />,
    'TK-CHXL': <FileExcelOutlined />,
  }), []);

  const { appItems, allModules, searchableItems } = useMemo(() => {
    const apps = rawMenus
      .filter(m => m.menuLevel === 1 && m.isActive !== false && m.menuId !== 'HT')
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const formattedAppItems = apps.map(app => ({
      key: app.menuId,
      icon: iconMap[app.menuId] || <LayoutDashboard size={20} />,
      label: getMenuName(app),
      rawItem: app
    }));

    const modulesData: Record<string, { title: string; items: any[] }> = {};
    const searchable: any[] = [];

    apps.forEach(app => {
      const appChildren = app.children?.filter(c => c.isActive !== false).sort((a, b) => a.sortOrder - b.sortOrder) || [];
      const appTitle = getMenuName(app);

      const formatModule = (mod: MenuItem) => {
        const modChildren = mod.children?.filter(c => c.isActive !== false).sort((a, b) => a.sortOrder - b.sortOrder) || [];

        searchable.push({ key: mod.menuId, label: getMenuName(mod), appKey: app.menuId, appLabel: appTitle, rawItem: mod, icon: iconMap[mod.menuId] });
        modChildren.forEach(child => {
          searchable.push({ key: child.menuId, label: getMenuName(child), appKey: app.menuId, appLabel: appTitle, rawItem: child });
        });

        return {
          key: mod.menuId,
          label: getMenuName(mod),
          icon: iconMap[mod.menuId] || <MenuIcon size={15} />,
          rawItem: mod,
          children: modChildren.length > 0 ? modChildren.map(c => ({
            key: c.menuId,
            label: getMenuName(c),
            rawItem: c
          })) : undefined
        };
      };

      modulesData[app.menuId] = {
        title: appTitle.toUpperCase(),
        items: appChildren.map(formatModule),
      };
    });

    // Create Excel Config App Item
    const excelAppItem = {
      key: 'TK-CHXL', // Using this key to map to the component
      label: 'EXCEL',
      icon: <FileExcelOutlined />,
      isStandalone: true
    };

    formattedAppItems.push(excelAppItem as any);

    return { appItems: formattedAppItems, allModules: modulesData, searchableItems: searchable };
  }, [rawMenus, getMenuName, iconMap, t]);

  const currentModuleData = (allModules && currentApp && allModules[currentApp])
    ? allModules[currentApp]
    : { title: '', items: [] };

  const filteredSearchItems = useMemo(() => {
    if (!searchQuery.trim()) return searchableItems;
    const q = searchQuery.toLowerCase();
    return searchableItems.filter(item =>
      item.label.toLowerCase().includes(q) || item.appLabel.toLowerCase().includes(q)
    );
  }, [searchableItems, searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleMenuClick = useCallback((item: MenuItem, appKey?: string) => {
    if (item.path || item.menuId) {
      const key = item.menuId;
      startTransition(() => {
        setCurrentKey(key);
      });
      if (appKey && currentApp !== appKey) {
        setCurrentApp(appKey);
      }
    }
  }, [currentApp]);

  const handleSearchSelect = (item: any) => {
    startTransition(() => {
      setCurrentApp(item.appKey);
      setCurrentKey(item.key);
      setIsSidebarOpen(true);
    });
    setIsSearchOpen(false);
    setSearchQuery('');
    if (allModules[item.appKey]) {
      const parent = allModules[item.appKey].items.find((m: any) =>
        m.children?.some((c: any) => c.key === item.key)
      );
      if (parent && !expandedKeys.includes(parent.key)) {
        setExpandedKeys(prev => [...prev, parent.key]);
      }
    }
  };

  const handleAppClick = (appKey: string) => {
    startTransition(() => {
      if (appKey === 'TK-CHXL') {
        setCurrentApp(appKey);
        setCurrentKey('TK-CHXL');
        setIsSidebarOpen(false);
        return;
      }
      setCurrentApp(appKey);
      setIsSidebarOpen(true);
      if (appKey === '') {
        setCurrentKey('dashboard');
      }
    });
  };

  const toggleExpand = useCallback((key: string) => {
    setExpandedKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  }, []);

  const handleLogout = async () => {
    sessionStorage.removeItem('hr_session_active');
    await logout();
    navigate('/login');
  };

  const getCurrentGreeting = useCallback(() => {
    const hours = new Date().getHours();
    if (hours < 12) return t?.home?.greetingMorning || 'Chào buổi sáng';
    if (hours < 18) return t?.home?.greetingAfternoon || 'Chào buổi chiều';
    return t?.home?.greetingEvening || 'Chào buổi tối';
  }, [t]);



  return (
    <Layout className="h-screen overflow-hidden bg-[#f3f4f6]">
      <Suspense fallback={null}>
        <ConnectionMonitor />
      </Suspense>

      <HomeHeader
        currentApp={currentApp}
        appItems={appItems}
        onAppClick={handleAppClick}
        onSearchOpen={() => setIsSearchOpen(true)}
        language={language}
        onChangeLanguage={changeLanguage}
        displayName={displayName}
        roleName={roleName}
        initials={initials}
        onLogout={handleLogout}
        onShowContact={() => setShowContactInfo(true)}
        activeThemeColor={activeThemeColor}
        t={t}
      />

      <Layout style={{ flexDirection: 'row', height: 'calc(100vh - 46px)' }} className="bg-transparent overflow-hidden">
        <AppSider
          currentApp={currentApp}
          appItems={appItems}
          onAppClick={handleAppClick}
          activeThemeColor={activeThemeColor}
        />

        <ModuleSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          currentApp={currentApp}
          appTitle={currentModuleData.title}
          moduleItems={currentModuleData.items}
          currentKey={currentKey}
          expandedKeys={expandedKeys}
          onToggleExpand={toggleExpand}
          onMenuClick={handleMenuClick}
          activeThemeColor={activeThemeColor}
          t={t}
        />

        <Layout className="min-w-0 flex-1 flex flex-col overflow-hidden bg-gray-100 transition-colors">
          <Content className="flex-1 overflow-hidden relative min-h-0">
            <ModuleRouter
              currentKey={currentKey}
              homeDashboard={
                <div className="h-full flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-red-50">
                  <div className="absolute inset-0 z-0">
                    <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1440 800">
                      <path d="M0,800 L0,680 Q240,650 480,670 Q720,700 960,660 Q1200,620 1440,660 L1440,800 Z" fill="#1677ff" fillOpacity="0.03" />
                      <path d="M0,800 L0,720 Q300,690 600,730 Q900,770 1200,740 Q1350,720 1440,740 L1440,800 Z" fill="#1677ff" fillOpacity="0.05" />
                    </svg>
                  </div>
                  <div className="relative z-10 text-center animate-in">
                    <Title level={5} className="!text-blue-600 !mb-2 uppercase tracking-widest">{getCurrentGreeting()}</Title>
                    <Title level={1} className="!text-gray-900 !mt-0 !mb-4">{user?.fullName || 'User'}</Title>
                    <Paragraph className="text-gray-500 text-lg">
                      {t?.home?.welcomeMessage || 'Chào mừng bạn đến với'} <span className="font-bold text-blue-600">{t?.home?.cdSystemName || 'Hệ thống Công Đoàn'}</span>
                    </Paragraph>
                    <Text type="secondary" className="block mt-8 italic">{t?.home?.selectMenuToStart || 'Chọn chức năng từ menu để bắt đầu'}</Text>
                  </div>
                </div>
              }
            />
          </Content>
        </Layout>
      </Layout>

      {isLoading && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-white/60 backdrop-blur-sm transition-colors">
          <Spin />
        </div>
      )}

      <SearchModal
        isOpen={isSearchOpen}
        onCancel={() => { setIsSearchOpen(false); setSearchQuery(''); }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filteredItems={filteredSearchItems}
        selectedIndex={selectedIndex}
        onSelect={handleSearchSelect}
        setSelectedIndex={setSelectedIndex}
        t={t}
      />

      <ContactModal
        isOpen={showContactInfo}
        onCancel={() => setShowContactInfo(false)}
        contacts={IT_CONTACTS}
        t={t}
      />

      <Suspense fallback={null}>
        <ExcelConfigPanel />
      </Suspense>
    </Layout>
  );
}

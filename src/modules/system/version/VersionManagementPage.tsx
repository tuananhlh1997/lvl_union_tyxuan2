import { useState, useEffect, useMemo } from 'react';
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components';
import type { ColDef } from 'ag-grid-community';
import { Button } from '@/components/ui/button';
import { RotateCcw, Trash2, RefreshCw, Info, CheckCircle, Users, Building2 } from 'lucide-react';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from '@/components/ui/use-toast';
import dayjs from 'dayjs';
import { fetchVersion } from '@/config/appVersion';

interface VersionInfo {
    version: string;
    buildDate?: string;
    buildTime?: string;
    backupDate?: string;
    copyright?: string;
    folder?: string;
}

interface VersionData {
    success: boolean;
    versions: VersionInfo[];
    currentVersion: VersionInfo | null;
}

type AppType = 'hr' | 'cd';

// Custom styles for version table with 36px row height
const VERSION_TABLE_STYLE = `
  .version-grid .ag-row {
    height: 36px !important;
    min-height: 36px !important;
    max-height: 36px !important;
  }
  .version-grid .ag-cell {
    line-height: 36px !important;
    display: flex !important;
    align-items: center !important;
    padding: 0 8px !important;
  }
  .version-grid .ag-cell > * {
    line-height: normal !important;
  }
`

export default function VersionManagementPage() {
    const [selectedApp, setSelectedApp] = useState<AppType>('hr');
    const [data, setData] = useState<VersionData>({ success: false, versions: [], currentVersion: null });
    const [hrVersion, setHrVersion] = useState<VersionInfo | null>(null);
    const [cdVersion, setCdVersion] = useState<VersionInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [isRollbackOpen, setIsRollbackOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedVersion, setSelectedVersion] = useState<VersionInfo | null>(null);
    const [versionToDelete, setVersionToDelete] = useState<string | null>(null);

    // Fetch current versions for both HR and CD
    const fetchCurrentVersions = async () => {
        const [hr, cd] = await Promise.all([
            fetchVersion('hr'),
            fetchVersion('cd')
        ]);
        setHrVersion({ version: hr.version, buildDate: hr.buildDate, copyright: hr.copyright });
        setCdVersion({ version: cd.version, buildDate: cd.buildDate, copyright: cd.copyright });
    };

    const fetchVersions = async () => {
        setLoading(true);

        // Fetch current versions
        await fetchCurrentVersions();

        // DEV MODE: Use Mock Data immediately  
        if (import.meta.env.DEV) {
            console.log('DEV Mode: Using mock data for versions');
            const currentVer = selectedApp === 'hr' ? hrVersion : cdVersion;
            setTimeout(() => {
                setData({
                    success: true,
                    currentVersion: currentVer,
                    versions: selectedApp === 'hr' ? [
                        { version: '1.0.20', buildDate: '2026-02-06', backupDate: '2026-02-06T11:25:00Z', folder: 'v1.0.20' },
                        { version: '1.0.19', buildDate: '2026-02-05', backupDate: '2026-02-06T10:00:00Z', folder: 'v1.0.19' },
                        { version: '1.0.18', buildDate: '2026-02-04', backupDate: '2026-02-05T14:30:00Z', folder: 'v1.0.18' },
                    ] : [
                        { version: '2.0.5', buildDate: '2026-02-06', backupDate: '2026-02-06T09:00:00Z', folder: 'v2.0.5' },
                        { version: '2.0.4', buildDate: '2026-02-05', backupDate: '2026-02-05T16:00:00Z', folder: 'v2.0.4' },
                    ]
                });
                setLoading(false);
            }, 500);
            return;
        }

        try {
            // Fetch dynamic versions list from server API (not static file)
            const response = await fetch(`/version-api/list?app=${selectedApp}`);


            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

            const result = await response.json();
            setData(result);
        } catch (error: any) {
            console.error('Error fetching versions:', error);
            toast({
                title: "Lỗi tải dữ liệu",
                description: error.message || "Không thể tải thông tin phiên bản",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCurrentVersions();
    }, []);

    useEffect(() => {
        fetchVersions();
    }, [selectedApp]);

    const [isRollingBack, setIsRollingBack] = useState(false);
    const [rollbackSuccess, setRollbackSuccess] = useState(false);


    const handleRollback = async () => {
        if (!selectedVersion) return;

        // Đóng dialog confirm và hiện loading overlay
        setIsRollbackOpen(false);
        setIsRollingBack(true);

        if (import.meta.env.DEV) {
            setTimeout(() => {
                toast({
                    title: "Dev Mode",
                    description: `Simulated rollback to ${selectedVersion.version}`,
                });
                setIsRollingBack(false);
            }, 2000);
            return;
        }

        try {
            const response = await fetch('/version-api/rollback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ version: selectedVersion.version })
            });

            const result = await response.json();

            if (result.success) {
                setRollbackSuccess(true);
                // Đợi 3s để người dùng thấy tích xanh rồi mới reload
                setTimeout(() => window.location.reload(), 3000);
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            console.error('Rollback error:', error);
            toast({
                title: "Lỗi Rollback",
                description: error.message,
                variant: "destructive",
            });
            setIsRollingBack(false); // Chỉ mở lại thao tác khi lỗi
        } finally {
            setSelectedVersion(null);
        }
    };

    const handleDelete = async () => {
        if (!versionToDelete) return;

        if (import.meta.env.DEV) {
            toast({ title: "Dev Mode", description: `Deleted v${versionToDelete}` });
            setIsDeleteOpen(false);
            setVersionToDelete(null);
            return;
        }

        try {
            const response = await fetch(`/version-api/delete/${versionToDelete}`, { method: 'DELETE' });
            const result = await response.json();

            if (result.success) {
                toast({ title: "Đã xóa", description: `Đã xóa backup v${versionToDelete}` });
                fetchVersions();
            } else {
                throw new Error(result.error || 'Không thể xóa phiên bản');
            }
        } catch (error: any) {
            console.error(error);
            toast({ title: "Lỗi", description: error.message, variant: "destructive" });
        } finally {
            setIsDeleteOpen(false);
            setVersionToDelete(null);
        }
    };

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return '-';
        try {
            return dayjs(dateStr).format('DD/MM/YYYY HH:mm:ss');
        } catch {
            return dateStr;
        }
    };

    const columns: ColDef<VersionInfo>[] = useMemo(() => [
        {
            field: 'version',
            headerName: 'Phiên bản',
            width: 130,
            cellRenderer: (params: any) => {
                const isRunning = params.value === data.currentVersion?.version;
                return (
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-blue-600">v{params.value}</span>
                        {isRunning && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-green-100 text-green-700">
                                Running
                            </span>
                        )}
                    </div>
                );
            }
        },
        {
            field: 'buildDate',
            headerName: 'Ngày Build',
            width: 120,
        },
        {
            field: 'backupDate',
            headerName: 'Thời gian Backup',
            width: 170,
            valueFormatter: (params) => formatDate(params.value)
        },
        {
            headerName: 'Trạng thái',
            width: 100,
            cellRenderer: () => (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                    Stable
                </span>
            )
        },
        {
            headerName: 'Hành động',
            width: 180,
            cellRenderer: (params: any) => {
                const isRunning = params.data.version === data.currentVersion?.version;
                return (
                    <div className="flex items-center gap-1">
                        {!isRunning && (
                            <Button
                                size="sm"
                                className="!px-2 !py-1 !h-6 !text-[10px] !bg-orange-500 hover:!bg-orange-600 !text-white"
                                onClick={() => {
                                    setSelectedVersion(params.data);
                                    setIsRollbackOpen(true);
                                }}
                            >
                                <RotateCcw className="h-3 w-3 mr-1" />
                                Rollback
                            </Button>
                        )}
                        <Button
                            size="sm"
                            variant="ghost"
                            className="!px-1.5 !py-1 !h-6 !text-red-500 hover:!text-red-700 hover:!bg-red-50"
                            onClick={() => {
                                setVersionToDelete(params.data.version);
                                setIsDeleteOpen(true);
                            }}
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                );
            }
        },
    ], [data.currentVersion]);

    return (
        <>
            <style>{TABLE_HEADER_STYLE}</style>
            <style>{VERSION_TABLE_STYLE}</style>
            <div className="flex flex-col h-full bg-white relative">
                {/* Version Cards - Show both HR and CD */}
                <div className="grid grid-cols-2 gap-4 mb-3">
                    {/* HR Version Card */}
                    <div
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${selectedApp === 'hr'
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 bg-gray-50 hover:border-blue-300'
                            }`}
                        onClick={() => setSelectedApp('hr')}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${selectedApp === 'hr' ? 'bg-blue-500' : 'bg-gray-400'}`}>
                                <Users className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-gray-700">HR System</span>
                                    {selectedApp === 'hr' && (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-blue-500 text-white">
                                            Đang xem
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-lg font-bold text-blue-600">
                                        v{hrVersion?.version || 'Loading...'}
                                    </span>
                                    {hrVersion?.buildDate && (
                                        <span className="text-[10px] text-gray-400">
                                            Build: {hrVersion.buildDate}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CD Version Card */}
                    <div
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${selectedApp === 'cd'
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 bg-gray-50 hover:border-red-300'
                            }`}
                        onClick={() => setSelectedApp('cd')}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${selectedApp === 'cd' ? 'bg-red-500' : 'bg-gray-400'}`}>
                                <Building2 className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-gray-700">Công Đoàn</span>
                                    {selectedApp === 'cd' && (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-red-500 text-white">
                                            Đang xem
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-lg font-bold text-red-600">
                                        v{cdVersion?.version || 'Loading...'}
                                    </span>
                                    {cdVersion?.buildDate && (
                                        <span className="text-[10px] text-gray-400">
                                            Build: {cdVersion.buildDate}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Header with actions */}
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${selectedApp === 'hr' ? 'bg-blue-100' : 'bg-red-100'
                            }`}>
                            {selectedApp === 'hr' ? (
                                <Users className="w-4 h-4 text-blue-600" />
                            ) : (
                                <Building2 className="w-4 h-4 text-red-600" />
                            )}
                            <span className={`text-xs font-semibold ${selectedApp === 'hr' ? 'text-blue-600' : 'text-red-600'
                                }`}>
                                Quản lý backup: {selectedApp === 'hr' ? 'HR System' : 'Công Đoàn'}
                            </span>
                        </div>
                    </div>
                    <Button
                        onClick={fetchVersions}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                        disabled={loading || isRollingBack}
                    >
                        <RefreshCw className={`h-3.5 w-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Đang tải...' : 'Làm mới'}
                    </Button>
                </div>

                {/* Versions Table */}
                {data.versions.length > 0 ? (
                    <div className="flex-1 min-h-[400px] flex flex-col version-grid">
                        <StandardDataTable
                            rowData={data.versions}
                            columnDefs={columns}
                            paginationPageSize={50}
                            rowHeight={36}
                        />
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <p>{loading ? 'Đang tải...' : 'Chưa có bản backup nào'}</p>
                    </div>
                )}
            </div>

            {/* Rollback Confirmation Dialog */}
            <AlertDialog open={isRollbackOpen} onOpenChange={setIsRollbackOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-600">
                            Xác nhận Rollback
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <div className="text-sm text-gray-500">
                                Bạn sắp quay lại <strong>v{selectedVersion?.version}</strong>.
                                <br /><br />
                                Hành động này sẽ:
                                <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                                    <li>Dừng hệ thống tạm thời</li>
                                    <li>Khôi phục code frontend về phiên bản cũ</li>
                                    <li>Tự động backup phiên bản hiện tại</li>
                                </ul>
                            </div>
                        </AlertDialogDescription>

                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isRollingBack}>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault(); // Prevent auto close
                                handleRollback();
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white"
                            disabled={isRollingBack}
                        >
                            {isRollingBack ? 'Đang xử lý...' : 'Tiến hành Rollback'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-red-600">
                            Xác nhận Xóa
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc muốn xóa bản backup <strong>v{versionToDelete}</strong>?
                            <br /><br />
                            Hành động này không thể hoàn tác. Bạn sẽ không thể rollback về phiên bản này sau khi xóa.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                handleDelete();
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            Xóa
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>


            {/* Global Blocking Overlay during Rollback */}
            {isRollingBack && (
                <div className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center backdrop-blur-sm">
                    <div className="bg-white p-8 rounded-lg shadow-xl flex flex-col items-center gap-5 max-w-sm w-full mx-4">
                        {rollbackSuccess ? (
                            <>
                                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                                    <CheckCircle className="h-10 w-10 text-green-600" />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-lg font-semibold text-gray-900">Rollback thành công!</h3>
                                    <p className="text-sm text-gray-500 mt-1">Đang tải lại trang...</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                                    <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-lg font-semibold text-gray-900">Đang thực hiện Rollback</h3>
                                    <p className="text-sm text-gray-500 mt-1">Vui lòng chờ...</p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

import { useState, useEffect, useMemo } from 'react';
import { StandardDataTable, TABLE_HEADER_STYLE } from '@/shared/components';
import type { ColDef } from 'ag-grid-community';
import { Button } from '@/components/ui/button';
import { RotateCcw, Trash2, RefreshCw, Info } from 'lucide-react';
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
    const [data, setData] = useState<VersionData>({ success: false, versions: [], currentVersion: null });
    const [loading, setLoading] = useState(false);
    const [isRollbackOpen, setIsRollbackOpen] = useState(false);
    const [selectedVersion, setSelectedVersion] = useState<VersionInfo | null>(null);

    const fetchVersions = async () => {
        setLoading(true);

        // DEV MODE: Use Mock Data immediately
        if (import.meta.env.DEV) {
            console.log('DEV Mode: Using mock data for versions');
            setTimeout(() => {
                setData({
                    success: true,
                    currentVersion: { version: '1.0.21', buildDate: '2026-02-06', buildTime: '2026-02-06T11:30:00Z', copyright: '© IT HR B Team' },
                    versions: [
                        { version: '1.0.20', buildDate: '2026-02-06', backupDate: '2026-02-06T11:25:00Z', folder: 'v1.0.20' },
                        { version: '1.0.19', buildDate: '2026-02-05', backupDate: '2026-02-06T10:00:00Z', folder: 'v1.0.19' },
                        { version: '1.0.18', buildDate: '2026-02-04', backupDate: '2026-02-05T14:30:00Z', folder: 'v1.0.18' },
                    ]
                });
                setLoading(false);
            }, 500);
            return;
        }

        try {
            // Fetch file static versions-list.json (được tạo bởi deploy script)
            const response = await fetch(`/versions-list.json?t=${new Date().getTime()}`);

            const contentType = response.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("File versions-list.json không tồn tại. Vui lòng deploy lại.");
            }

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
        fetchVersions();
    }, []);

    const handleRollback = async () => {
        if (!selectedVersion) return;

        if (import.meta.env.DEV) {
            toast({
                title: "Dev Mode",
                description: `Simulated rollback to ${selectedVersion.version}`,
            });
            setIsRollbackOpen(false);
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
                toast({
                    title: "Rollback thành công!",
                    description: `Đang khởi động lại v${selectedVersion.version}. Trang sẽ tự tải lại...`,
                });
                setTimeout(() => window.location.reload(), 5000);
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            toast({
                title: "Lỗi Rollback",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setIsRollbackOpen(false);
            setSelectedVersion(null);
        }
    };

    const handleDelete = async (version: string) => {
        if (!confirm(`Xóa bản backup v${version}?`)) return;

        if (import.meta.env.DEV) {
            toast({ title: "Dev Mode", description: `Deleted v${version}` });
            return;
        }

        try {
            const response = await fetch(`/version-api/delete/${version}`, { method: 'DELETE' });
            const result = await response.json();

            if (result.success) {
                toast({ title: "Đã xóa", description: `Đã xóa backup v${version}` });
                fetchVersions();
            }
        } catch (error) {
            console.error(error);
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
                            onClick={() => handleDelete(params.data.version)}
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
            <div className="flex flex-col h-full bg-white">
                {/* Header with current version info */}
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-200">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Info className="w-4 h-4 text-blue-600" />
                            <span className="text-xs text-gray-500">Phiên bản hiện tại:</span>
                            <span className="text-sm font-bold text-blue-600">
                                v{data.currentVersion?.version || 'Unknown'}
                            </span>
                        </div>
                        {data.currentVersion?.buildDate && (
                            <div className="text-xs text-gray-400">
                                Build: {data.currentVersion.buildDate}
                            </div>
                        )}
                        {data.currentVersion?.buildTime && (
                            <div className="text-xs text-gray-400">
                                Deploy: {formatDate(data.currentVersion.buildTime)}
                            </div>
                        )}
                    </div>
                    <Button
                        onClick={fetchVersions}
                        size="sm"
                        className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                        disabled={loading}
                    >
                        <RefreshCw className={`h-3.5 w-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Đang tải...' : 'Làm mới'}
                    </Button>
                </div>

                {/* Versions Table */}
                {data.versions.length > 0 ? (
                    <div className="version-grid flex-1 overflow-hidden rounded-lg border border-gray-200">
                        <StandardDataTable
                            rowData={data.versions}
                            columnDefs={columns}
                            paginationPageSize={20}
                            rowHeight={36}
                            showWrapper={false}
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
                        <AlertDialogDescription>
                            Bạn sắp quay lại <strong>v{selectedVersion?.version}</strong>.
                            <br /><br />
                            Hành động này sẽ:
                            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                                <li>Dừng hệ thống tạm thời</li>
                                <li>Khôi phục code frontend về phiên bản cũ</li>
                                <li>Tự động backup phiên bản hiện tại</li>
                            </ul>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleRollback}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            Tiến hành Rollback
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

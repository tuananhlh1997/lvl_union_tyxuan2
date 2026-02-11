import { useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RefreshCcw, Home, AlertTriangle } from 'lucide-react';

export function GlobalError() {
    const error = useRouteError();
    console.error(error);

    let title = "Đã có lỗi xảy ra";
    let message = "Hệ thống gặp sự cố không mong muốn. Vui lòng thử lại sau.";
    let isChunkError = false;

    if (isRouteErrorResponse(error)) {
        if (error.status === 404) {
            title = "Không tìm thấy trang";
            message = "Trang bạn đang tìm kiếm không tồn tại.";
        } else if (error.status === 401) {
            title = "Chưa đăng nhập";
            message = "Vui lòng đăng nhập để tiếp tục.";
        } else if (error.status === 503) {
            title = "Dịch vụ không khả dụng";
            message = "Hệ thống đang bảo trì. Vui lòng quay lại sau.";
        }
    } else if (error instanceof Error) {
        // Check for chunk load error (version mismatch after deployment)
        if (error.message.includes('Failed to fetch dynamically imported module') ||
            error.message.includes('Importing a module script failed')) {
            title = "Phiên bản mới khả dụng";
            message = "Hệ thống đã được cập nhật phiên bản mới. Vui lòng tải lại trang để áp dụng các thay đổi.";
            isChunkError = true;
        } else {
            message = error.message;
        }
    }

    const handleReload = () => {
        window.location.reload();
    };

    const handleHome = () => {
        window.location.href = '/';
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
            <Card className="w-full max-w-md shadow-lg border-red-100">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                        {isChunkError ? (
                            <RefreshCcw className="h-8 w-8 text-red-600 animate-spin-slow" /> // animate-spin-slow requires custom config or just animate-spin
                        ) : (
                            <AlertTriangle className="h-8 w-8 text-red-600" />
                        )}
                    </div>
                    <CardTitle className="text-xl text-red-700">{title}</CardTitle>
                    <CardDescription className="pt-2 text-base">
                        {message}
                    </CardDescription>
                </CardHeader>
                <CardContent className="text-center text-sm text-gray-500">
                    {(!isChunkError && !isRouteErrorResponse(error)) && (
                        <p className="rounded bg-gray-100 p-2 font-mono text-xs text-left overflow-auto max-h-32">
                            {String(error)}
                        </p>
                    )}
                </CardContent>
                <CardFooter className="flex justify-center gap-4">
                    <Button variant="default" onClick={handleReload} className="gap-2 bg-red-600 hover:bg-red-700">
                        <RefreshCcw className="h-4 w-4" />
                        {isChunkError ? "Cập nhật ngay" : "Thử lại"}
                    </Button>
                    {!isChunkError && (
                        <Button variant="outline" onClick={handleHome} className="gap-2">
                            <Home className="h-4 w-4" />
                            Trang chủ
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
}

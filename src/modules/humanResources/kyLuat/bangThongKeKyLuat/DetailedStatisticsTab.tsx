import React, { useState, useEffect, useMemo } from "react";
import { useSessionStorage } from '@/shared/useSessionStorage'
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useDetailedStatistics, useTypeStatistics, useFactoryStatistics, useExportStatisticsExcel } from "./hooks";
import type { DetailedStatisticsItem, TypeStatisticsItem, FactoryStatisticsItem } from "./api";
import { StandardDataTable, TABLE_HEADER_STYLE } from "@/shared/components";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry, AllCommunityModule, CellSpanModule, themeQuartz } from "ag-grid-community";
import type { ColDef } from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule, CellSpanModule]);

export default function DetailedStatisticsTab() {

  const { toast } = useToast();
  const statisticsMutation = useDetailedStatistics();
  const typeStatisticsMutation = useTypeStatistics();
  const factoryStatisticsMutation = useFactoryStatistics();
  const exportMutation = useExportStatisticsExcel();
  const [month, setMonth] = useSessionStorage('statistics_month', '', false);
  const [year, setYear] = useSessionStorage('statistics_year', '', false);
  const [statisticsData, setStatisticsData] = useSessionStorage('statistics_detailed', '[]', false);
  const [typeStatisticsData, setTypeStatisticsData] = useSessionStorage('statistics_type', '[]', false);
  const [factoryStatisticsData, setFactoryStatisticsData] = useSessionStorage('statistics_factory', '[]', false);
  
  const statistics = useMemo(() => typeof statisticsData === 'string' ? JSON.parse(statisticsData) : statisticsData, [statisticsData]);
  const typeStatistics = useMemo(() => typeof typeStatisticsData === 'string' ? JSON.parse(typeStatisticsData) : typeStatisticsData, [typeStatisticsData]);
  const factoryStatistics = useMemo(() => typeof factoryStatisticsData === 'string' ? JSON.parse(factoryStatisticsData) : factoryStatisticsData, [factoryStatisticsData]);

  useEffect(() => {
    if (!month || !year) {
      const today = new Date();
      if (!month) setMonth(String(today.getMonth() + 1));
      if (!year) setYear(String(today.getFullYear()));
    }
  }, []);

  const handleSearch = async () => {

    if (!month || !year) {
      toast({
        title: "Lỗi",
        description: "Vui lòng chọn tháng và năm",
        variant: "destructive",
      });
      return;
    }

    try {
      const [detailedResponse, typeResponse, factoryResponse] = await Promise.all([
        statisticsMutation.mutateAsync({
          month: parseInt(month),
          year: parseInt(year),
        }),
        typeStatisticsMutation.mutateAsync({
          month: parseInt(month),
          year: parseInt(year),
        }),
        factoryStatisticsMutation.mutateAsync({
          month: parseInt(month),
          year: parseInt(year),
        }),
      ]);
      const detailedData = detailedResponse.data?.sort((a, b) => (a.hinhthuc || '').localeCompare(b.hinhthuc || '')) || [];
      const typeData = typeResponse.data || [];
      const factoryData = factoryResponse.data || [];
      setStatisticsData(JSON.stringify(detailedData));
      setTypeStatisticsData(JSON.stringify(typeData));
      setFactoryStatisticsData(JSON.stringify(factoryData));
    } catch (err) {
      toast({
        title: "Lỗi",
        description: "Tìm kiếm thất bại",
        variant: "destructive",
      });
    }
  };



  const handleExportExcel = async () => {
    if (statistics.length === 0 && typeStatistics.length === 0 && factoryStatistics.length === 0) {
      toast({
        title: "Lỗi",
        description: "Không có dữ liệu để xuất",
        variant: "destructive",
      });
      return;
    }

    try {
      await exportMutation.mutateAsync({
        detailedData: statistics,
        typeData: typeStatistics,
        factoryData: factoryStatistics,
        month: parseInt(month),
        year: parseInt(year),
      });
      toast({
        title: "Thành công",
        description: "Xuất Excel thành công",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Lỗi",
        description: "Xuất Excel thất bại",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatPercentage = (percentage: string | number): string => {
    const num = typeof percentage === 'string' ? parseFloat(percentage) : percentage;
    return isNaN(num) ? String(percentage) : `${Math.round(num * 10) / 10}%`;
  };

  const getRowSpanCount = (params: any) => {
    if (params.node.rowIndex === 0) return 1;
    const currentHinhthuc = params.data.hinhthuc;
    const prevHinhthuc = params.api.getDisplayedRowAtIndex(params.node.rowIndex - 1)?.data?.hinhthuc;
    if (currentHinhthuc === prevHinhthuc) return 0;
    let count = 1;
    for (let i = params.node.rowIndex + 1; i < params.api.getDisplayedRowCount(); i++) {
      const nextData = params.api.getDisplayedRowAtIndex(i)?.data;
      if (nextData?.hinhthuc === currentHinhthuc) count++;
      else break;
    }
    return count;
  };

  const detailedColumns: ColDef<DetailedStatisticsItem>[] = [
    { 
      field: "hinhthuc", 
      headerName: "Hình thức", 
      width: 280,
      cellClass: "ag-center-aligned",
      headerClass: "ag-center-aligned",
      spanRows: true,
      cellRenderer: (params: any) => {
        const text = params.value || '';
        const parts = text.split(' ');
        if (parts.length > 1) {
          const vietnamese = parts.slice(0, -1).join(' ');
          const chinese = parts[parts.length - 1];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', whiteSpace: 'normal' }}>
              <div>{vietnamese}</div>
              <div>{chinese}</div>
            </div>
          );
        }
        return text;
      }
    },
    { field: "stt", headerName: "STT", width: 60, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned" },
    { field: "hoten", headerName: "Họ tên", width: 180 },
    { field: "sothe", headerName: "Số thẻ", width: 100 },
    { field: "donvi", headerName: "Đơn vị", width: 120 },
    { field: "ngaykl", headerName: "Ngày KL", width: 100, valueFormatter: (params: any) => formatDate(params.value) },
    { field: "lydo", headerName: "Lý do", width: 800 },
    { field: "phantram", headerName: "Phần trăm", width: 100, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned", valueFormatter: (params: any) => formatPercentage(params.value) },
  ];

  const typeColumns: ColDef<TypeStatisticsItem>[] = [
    { field: "stt", headerName: "STT", width: 60, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned" },
    { field: "discipline_Name", headerName: "Hình thức kỷ luật", width: 150 },
    { field: "tong", headerName: "Tổng", width: 80, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned" },
    { field: "phantram", headerName: "Phần trăm", width: 100, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned", valueFormatter: (params: any) => formatPercentage(params.value) },
  ];

  const factoryColumns: ColDef<FactoryStatisticsItem>[] = [
    { field: "stt", headerName: "STT", width: 60, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned" },
    { field: "factory", headerName: "Xưởng", width: 150 },
    { field: "soluong", headerName: "Số lượng", width: 100, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned" },
    { field: "phantram", headerName: "Phần trăm", width: 100, cellClass: "ag-center-aligned", headerClass: "ag-center-aligned", valueFormatter: (params: any) => formatPercentage(params.value) },
  ];

  return (
    <>
      <style>{TABLE_HEADER_STYLE}</style>
      <div className="flex flex-col gap-1 overflow-hidden h-full">
        <div className="flex gap-1.5 items-center">
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-gray-700">Tháng:</label>
            <input
              type="number"
              min="1"
              max="12"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 w-20 border-gray-300 focus:ring-gray-400"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-gray-700">Năm:</label>
            <input
              type="number"
              min="2000"
              max="2099"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="px-2 py-1.5 border rounded text-xs focus:outline-none focus:ring-1 w-24 border-gray-300 focus:ring-gray-400"
            />
          </div>
          <div className="flex gap-1">
            <Button
              onClick={handleSearch}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
              disabled={statisticsMutation.isPending || typeStatisticsMutation.isPending || factoryStatisticsMutation.isPending}
            >
              {statisticsMutation.isPending || typeStatisticsMutation.isPending || factoryStatisticsMutation.isPending ? "Đang tìm..." : "Tìm kiếm"}
            </Button>
            <Button
              onClick={handleExportExcel}
              size="sm"
              className="!px-2 !py-1 !h-8 !text-xs !bg-green-600 hover:!bg-green-700 !text-white"
              disabled={exportMutation.isPending || (statistics.length === 0 && typeStatistics.length === 0 && factoryStatistics.length === 0)}
            >
              {exportMutation.isPending ? "Đang xuất..." : "Xuất Excel"}
            </Button>
          </div>
        </div>

        <div className="rounded-lg shadow border bg-white border-gray-200">
          <div className="px-3 py-2 border-b bg-blue-600">
            <h3 className="text-sm font-bold text-white">Thống kê chi tiết</h3>
          </div>
          <div style={{ height: '350px' }} className="ag-theme-quartz">
            <AgGridReact
              rowData={statistics}
              columnDefs={detailedColumns}
              defaultColDef={{ resizable: true, sortable: true }}
              headerHeight={36}
              theme={themeQuartz.withParams({})}
              enableCellSpan={true}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 flex-1 overflow-hidden">
          <div className="rounded-lg shadow border bg-white border-gray-200 flex flex-col">
            <div className="px-3 py-2 border-b bg-blue-600">
              <h3 className="text-sm font-bold text-white">Thống kê theo hình thức kỷ luật</h3>
            </div>
            <div className="flex-1 overflow-hidden">
              <StandardDataTable
                rowData={typeStatistics}
                columnDefs={typeColumns}
                emptyMessage="Không có dữ liệu"
                pagination={false}
                showWrapper={false}
              />
            </div>
          </div>

          <div className="rounded-lg shadow border bg-white border-gray-200 flex flex-col">
            <div className="px-3 py-2 border-b bg-blue-600">
              <h3 className="text-sm font-bold text-white">Thống kê theo xưởng</h3>
            </div>
            <div className="flex-1 overflow-hidden">
              <StandardDataTable
                rowData={factoryStatistics}
                columnDefs={factoryColumns}
                emptyMessage="Không có dữ liệu"
                pagination={false}
                showWrapper={false}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

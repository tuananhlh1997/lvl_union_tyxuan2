import React from "react";
import { DatePicker } from "@/components/ui/date_picker";

interface DateRangeFilterProps {
  getAll: boolean;
  onGetAllChange: (value: boolean) => void;
  fromDate: string;
  onFromDateChange: (value: string) => void;
  toDate: string;
  onToDateChange: (value: string) => void;
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  getAll,
  onGetAllChange,
  fromDate,
  onFromDateChange,
  toDate,
  onToDateChange,
}) => {
  return (
    <>
      <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-gray-300 bg-gray-50 h-8">
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            checked={getAll}
            onChange={() => onGetAllChange(true)}
            className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
          />
          <span className="text-xs font-medium text-gray-700">Tất cả</span>
        </label>
        <div className="w-px h-4 bg-gray-300"></div>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            checked={!getAll}
            onChange={() => onGetAllChange(false)}
            className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
          />
          <span className="text-xs font-medium text-gray-700">Khoảng thời gian</span>
        </label>
      </div>
      {!getAll && (
        <>
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-gray-700 whitespace-nowrap">Từ:</label>
            <div className="w-40">
              <DatePicker
                value={fromDate}
                onValueChange={onFromDateChange}
              />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-medium text-gray-700 whitespace-nowrap">Đến:</label>
            <div className="w-40">
              <DatePicker
                value={toDate}
                onValueChange={onToDateChange}
              />
            </div>
          </div>
        </>
      )}
    </>
  );
};

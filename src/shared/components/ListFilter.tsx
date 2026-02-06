import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CustomFilterProps } from "ag-grid-react";
import { useGridFilter } from "ag-grid-react";

export interface ListFilterProps extends CustomFilterProps {
  /** Danh sách options tùy chỉnh. Nếu không truyền sẽ lấy unique values từ data */
  options?: { value: any; label: string }[];
  /** Cho phép search trong danh sách */
  showSearch?: boolean;
  /** Placeholder cho ô search */
  searchPlaceholder?: string;
  /** Chiều cao tối đa của danh sách (px) */
  maxHeight?: number;
  /** Hiển thị số lượng items được chọn */
  showSelectedCount?: boolean;
  /** Debounce time cho search (ms) */
  debounceMs?: number;
}

const ListFilter: React.FC<ListFilterProps> = ({
  options: customOptions,
  showSearch = true,
  searchPlaceholder = "Tìm kiếm...",
  maxHeight = 250,
  showSelectedCount = true,
  debounceMs = 150,
  colDef,
  api,
  model,
  onModelChange,
}) => {
  const [selectedValues, setSelectedValues] = useState<Set<any>>(() => {
    if (model && model.values) {
      return new Set(model.values);
    }
    return new Set();
  });
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Sync with external model changes
  useEffect(() => {
    if (model && model.values) {
      setSelectedValues(new Set(model.values));
    } else if (!model) {
      setSelectedValues(new Set());
    }
  }, [model]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [searchText, debounceMs]);

  // Check if filter passes for a given node
  const doesFilterPass = useCallback(
    (params: { node: any; data: any }) => {
      if (selectedValues.size === 0) return true;

      const field = colDef?.field;
      if (!field) return true;

      const value = params.data[field];
      return selectedValues.has(value);
    },
    [selectedValues, colDef?.field]
  );

  // Register filter with AG Grid using the hook
  useGridFilter({
    doesFilterPass,
  });

  // Lấy danh sách unique values từ data nếu không có customOptions
  const uniqueOptions = useMemo(() => {
    if (customOptions) {
      return customOptions;
    }

    const field = colDef?.field;
    if (!field || !api) return [];

    const valuesSet = new Set<any>();
    api.forEachNode((node) => {
      if (node.data && node.data[field] !== undefined && node.data[field] !== null) {
        valuesSet.add(node.data[field]);
      }
    });

    return Array.from(valuesSet)
      .sort((a, b) => {
        if (typeof a === "string" && typeof b === "string") {
          return a.localeCompare(b, "vi");
        }
        return String(a).localeCompare(String(b));
      })
      .map((value) => ({
        value,
        label: String(value),
      }));
  }, [customOptions, colDef?.field, api]);

  // Filter options theo search text
  const filteredOptions = useMemo(() => {
    if (!debouncedSearch.trim()) return uniqueOptions;
    const searchLower = debouncedSearch.toLowerCase().trim();
    return uniqueOptions.filter((opt) =>
      opt.label.toLowerCase().includes(searchLower)
    );
  }, [uniqueOptions, debouncedSearch]);

  // Check if all filtered items are selected
  const isAllSelected = useMemo(() => {
    if (filteredOptions.length === 0) return false;
    return filteredOptions.every((opt) => selectedValues.has(opt.value));
  }, [filteredOptions, selectedValues]);

  const isSomeSelected = useMemo(() => {
    return filteredOptions.some((opt) => selectedValues.has(opt.value));
  }, [filteredOptions, selectedValues]);

  // Update model when selection changes
  const updateModel = useCallback(
    (newSelectedValues: Set<any>) => {
      if (newSelectedValues.size === 0) {
        onModelChange(null);
      } else {
        onModelChange({ values: Array.from(newSelectedValues) });
      }
    },
    [onModelChange]
  );

  // Toggle single value
  const handleToggleValue = useCallback(
    (value: any) => {
      const newSet = new Set(selectedValues);
      if (newSet.has(value)) {
        newSet.delete(value);
      } else {
        newSet.add(value);
      }
      setSelectedValues(newSet);
      updateModel(newSet);
    },
    [selectedValues, updateModel]
  );

  // Toggle all filtered values
  const handleToggleAll = useCallback(() => {
    const newSet = new Set(selectedValues);
    if (isAllSelected) {
      // Unselect all filtered options
      filteredOptions.forEach((opt) => newSet.delete(opt.value));
    } else {
      // Select all filtered options
      filteredOptions.forEach((opt) => newSet.add(opt.value));
    }
    setSelectedValues(newSet);
    updateModel(newSet);
  }, [isAllSelected, filteredOptions, selectedValues, updateModel]);

  // Clear all selections
  const handleClearAll = useCallback(() => {
    setSelectedValues(new Set());
    updateModel(new Set());
  }, [updateModel]);

  return (
    <div className="p-2 min-w-[200px] bg-white">
      {/* Search Input */}
      {showSearch && (
        <div className="mb-2">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      {/* Header with Select All & Clear */}
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-200">
        <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-1 py-0.5 rounded">
          <input
            type="checkbox"
            checked={isAllSelected}
            ref={(input) => {
              if (input) {
                input.indeterminate = isSomeSelected && !isAllSelected;
              }
            }}
            onChange={handleToggleAll}
            className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-xs font-medium text-gray-700">
            Chọn tất cả
          </span>
        </label>
        {selectedValues.size > 0 && (
          <button
            onClick={handleClearAll}
            className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Selected Count */}
      {showSelectedCount && selectedValues.size > 0 && (
        <div className="mb-2 text-xs text-gray-500">
          Đã chọn: {selectedValues.size} / {uniqueOptions.length}
        </div>
      )}

      {/* Options List */}
      <div
        className="overflow-y-auto"
        style={{ maxHeight: `${maxHeight}px` }}
      >
        {filteredOptions.length === 0 ? (
          <div className="text-xs text-gray-400 text-center py-4">
            Không tìm thấy kết quả
          </div>
        ) : (
          <div className="space-y-0.5">
            {filteredOptions.map((option, index) => (
              <label
                key={`${option.value}-${index}`}
                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 px-1 py-1 rounded"
              >
                <input
                  type="checkbox"
                  checked={selectedValues.has(option.value)}
                  onChange={() => handleToggleValue(option.value)}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span
                  className="text-xs text-gray-700 truncate"
                  title={option.label}
                >
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

ListFilter.displayName = "ListFilter";

export default ListFilter;

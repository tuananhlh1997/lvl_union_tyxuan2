import { useState, useMemo } from 'react';
import { Button, Checkbox, Dropdown } from 'antd';
import { Columns } from 'lucide-react';

export function useColumnVisibility(initialColumns: any[]) {
  // State keeps track of which column keys are currently hidden
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);

  // Filter the actual columns passed to the Table
  const visibleColumns = useMemo(() => {
    return initialColumns.filter((col: any) => {
      const colKey = col.key || col.dataIndex;
      return !hiddenKeys.includes(colKey);
    });
  }, [initialColumns, hiddenKeys]);

  // Handle checking/unchecking
  const toggleColumn = (key: string) => {
    setHiddenKeys(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  // We return a function that generates React Elements (not a Component) 
  // to avoid React fully tearing down and remounting the Dropdown on every toggle.
  // Using popupRender instead of MenuProps stops the menu from auto-closing on click.
  // Using dropdownRender instead of MenuProps stops the menu from auto-closing on click.
  const renderVisibilityControl = ({ iconOnly = false }: { iconOnly?: boolean } = {}) => {
    const content = (
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-gray-200 dark:border-slate-700 py-1 min-w-[170px]">
        <div className="px-3 py-1.5 border-b border-gray-100 dark:border-slate-700 mb-1">
          <span className="text-[11px] font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider">Hiển thị cột</span>
        </div>
        <div className="max-h-[300px] overflow-y-auto px-1 py-1">
          {initialColumns.map((col: any) => {
            const colKey = col.key || col.dataIndex;
            if (!colKey || !col.title || colKey === 'actions') return null;

            return (
              <div key={colKey} className="px-2 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded cursor-pointer transition-colors">
                <Checkbox
                  checked={!hiddenKeys.includes(colKey)}
                  onChange={() => toggleColumn(colKey)}
                  className="w-full text-[13px] text-gray-700 dark:text-slate-300 font-medium"
                >
                  {col.title as React.ReactNode}
                </Checkbox>
              </div>
            );
          })}
        </div>
      </div>
    );

    return (
      <Dropdown popupRender={() => content} trigger={['click']} placement="bottomRight">
        {iconOnly ? (
          <Button
            type="text"
            size="small"
            icon={<Columns size={14} className="text-gray-500 hover:text-gray-800 dark:text-slate-500 dark:hover:text-slate-300 transition-colors" />}
            className="w-6 h-6 p-0 flex items-center justify-center -ml-1 border-none bg-transparent"
            title="Ẩn/hiện cột"
            onClick={e => e.stopPropagation()} // Prevents column sorter from triggering when clicking this button inside Table headers
          />
        ) : (
          <Button
            size="small"
            icon={<Columns size={14} />}
            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 h-[30px] px-2 text-[11px] font-medium border-gray-200 dark:border-slate-700"
          >
            Cột
          </Button>
        )}
      </Dropdown>
    );
  };

  return { visibleColumns, renderVisibilityControl };
}

import { Button, Input, Checkbox, DatePicker } from 'antd';
import { Search, Calendar as CalendarIcon } from 'lucide-react';
import dayjs from 'dayjs';

export const renderInstantFilter = (options: { text: string; value: string }[]) => ({
  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
    <div className="p-2 min-w-[120px]">
      <div className="max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
        <Checkbox.Group
          className="flex flex-col gap-1.5"
          options={options.map(opt => ({ label: <span className="text-[12px] text-gray-700">{opt.text}</span>, value: opt.value }))}
          value={selectedKeys}
          onChange={(checkedValues) => {
            setSelectedKeys(checkedValues);
            confirm({ closeDropdown: false });
          }}
        />
      </div>
      {(selectedKeys || []).length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex justify-end">
          <Button
            type="text"
            size="small"
            className="text-[11px] text-gray-500 h-6 px-1"
            onClick={() => { clearFilters(); confirm({ closeDropdown: false }); }}
          >
            Bỏ lọc
          </Button>
        </div>
      )}
    </div>
  ),
});

export const renderSearchFilter = (placeholder: string) => ({
  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm }: any) => (
    <div className="p-2 w-[180px]">
      <Input
        placeholder={placeholder}
        value={selectedKeys[0] || ''}
        onChange={e => {
          const val = e.target.value;
          setSelectedKeys(val ? [val] : []);
          confirm({ closeDropdown: false });
        }}
        onPressEnter={() => confirm()}
        className="text-[12px] h-[30px]"
        allowClear
      />
    </div>
  ),
  filterIcon: (filtered: boolean) => (
    <Search size={14} style={{ color: filtered ? '#1677ff' : undefined }} />
  ),
});

export const renderDateFilter = () => ({
  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }: any) => (
    <div className="p-2">
      <DatePicker
        value={selectedKeys[0] ? dayjs(selectedKeys[0], 'DD/MM/YYYY') : null}
        onChange={(date) => {
          if (date) {
            setSelectedKeys([date.format('DD/MM/YYYY')]);
          } else {
            setSelectedKeys([]);
          }
          confirm({ closeDropdown: false });
        }}
        format="DD/MM/YYYY"
        placeholder="Chọn ngày..."
        className="w-full text-[12px]"
        allowClear
      />
      {selectedKeys.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex justify-end">
          <Button
            type="text"
            size="small"
            className="text-[11px] text-gray-500 h-6 px-1"
            onClick={() => { clearFilters(); confirm({ closeDropdown: false }); }}
          >
            Xóa
          </Button>
        </div>
      )}
    </div>
  ),
  filterIcon: (filtered: boolean) => (
    <CalendarIcon size={14} style={{ color: filtered ? '#1677ff' : undefined }} />
  ),
});

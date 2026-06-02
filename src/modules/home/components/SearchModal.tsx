import React from 'react';
import { Modal, Input, Empty } from 'antd';
import { Search, CornerDownLeft } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onCancel: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filteredItems: any[];
  selectedIndex: number;
  onSelect: (item: any) => void;
  setSelectedIndex: (index: number) => void;
  t: any;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onCancel,
  searchQuery,
  onSearchChange,
  filteredItems,
  selectedIndex,
  onSelect,
  setSelectedIndex,
  t
}) => {
  return (
    <Modal
      open={isOpen}
      onCancel={onCancel}
      footer={null}
      closable={false}
      width={480}
      centered
      styles={{ body: { padding: 0 } }}
      wrapClassName="command-palette-modal-light"
    >
      <div className="flex flex-col overflow-hidden bg-white rounded-lg">
        {/* Search Input */}
        <div className="flex items-center px-3 h-[42px] border-b border-gray-200 bg-gray-50">
          <Search size={16} className="text-gray-400 mr-2 flex-shrink-0" />
          <Input
            autoFocus
            variant="borderless"
            placeholder={t.dashboard.searchPlaceholder}
            className="flex-1 text-[13px] placeholder:text-gray-400 bg-transparent"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((selectedIndex + 1) % (filteredItems.length || 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((selectedIndex - 1 + (filteredItems.length || 1)) % (filteredItems.length || 1));
              } else if (e.key === 'Enter' && filteredItems.length > 0) {
                onSelect(filteredItems[selectedIndex]);
              } else if (e.key === 'Escape') {
                onCancel();
              }
            }}
          />
        </div>

        {/* Results List */}
        <div className="max-h-[320px] overflow-y-auto no-scrollbar py-1">
          {filteredItems.length > 0 ? (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={`${item.key}-${idx}`}
                  className={`flex items-center px-3 py-2 mx-1 cursor-pointer rounded transition-colors ${isSelected ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'}`}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => onSelect(item)}
                >
                  <span className={`text-[13px] flex-1 truncate ${isSelected ? 'font-semibold' : ''}`}>
                    {item.label}
                  </span>
                  {isSelected && (
                    <CornerDownLeft size={13} className="text-blue-400 flex-shrink-0 ml-2" />
                  )}
                </div>
              );
            })
          ) : (
            <div className="py-10 flex flex-col items-center justify-center text-gray-400">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={<span className="text-[12px]">{t.home.noFunctionFound}</span>} />
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="flex items-center gap-3 px-3 py-1.5 border-t border-gray-100 bg-gray-50 text-[11px] text-gray-400">
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-mono">↑↓</kbd> di chuyển</span>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-mono">Enter</kbd> chọn</span>
          <span className="flex items-center gap-1"><kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded text-[10px] font-mono">Esc</kbd> đóng</span>
        </div>
      </div>
    </Modal>
  );
};

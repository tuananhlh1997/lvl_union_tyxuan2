import React from 'react';
import { Modal } from 'antd';

interface ITContact {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ContactModalProps {
  isOpen: boolean;
  onCancel: () => void;
  contacts: ITContact[];
  t: any;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onCancel, contacts, t }) => {
  return (
    <Modal
      title={<span className="text-[14px] font-bold uppercase tracking-wider">{t.home.contactSupportTitle}</span>}
      open={isOpen}
      onCancel={onCancel}
      footer={null}
      width={400}
      centered
    >
      <div className="mt-2">
        <div className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-lg mb-4 border border-gray-100">
          <span className="text-[12px] font-medium text-gray-500 uppercase tracking-tight">{t.home.hotline}</span>
          <span className="text-[18px] font-black text-blue-600">354</span>
        </div>

        <div className="space-y-1">
          {contacts.map((contact) => (
            <div key={contact.id} className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 rounded-md transition-colors border-b border-gray-50 last:border-0">
              <div className="flex flex-col">
                <span className="text-[13px] font-semibold text-gray-800">{contact.name}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">{contact.role === 'leader' ? 'Leader' : 'Staff'} | ID: {contact.id}</span>
              </div>
              <a href={`mailto:${contact.email}`} className="text-[12px] font-medium text-blue-600 hover:text-blue-700">
                {contact.email.split('@')[0]}
              </a>
            </div>
          ))}
        </div>
        <div className="mt-8 pt-4 border-t border-gray-50 flex flex-col items-center gap-1">
          <p className="text-gray-300 text-[10px] uppercase tracking-[0.1em] font-medium">{t.home.devTeam}</p>
          <span className="text-[9px] text-gray-200 font-bold tracking-tighter">VERSION 1.0.0 (STABLE)</span>
        </div>
      </div>
    </Modal>
  );
};

interface InputFieldProps {
  label: string
  value?: string | number | null
  onChange: (value: string) => void
  type?: string
  span?: 1 | 2
  disabled?: boolean
}

export const InputField = ({ label, value, onChange, type = 'text', span = 1, disabled = false }: InputFieldProps) => (
  <div className={span === 2 ? 'col-span-2' : ''}>
    <label className="text-[10px] font-semibold text-black block mb-0.5">{label}:</label>
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full px-2 py-0.5 border border-gray-300 rounded text-[11px] leading-tight h-[27px] ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
    />
  </div>
)

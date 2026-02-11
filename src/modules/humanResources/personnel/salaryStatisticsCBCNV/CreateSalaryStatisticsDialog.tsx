import { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    VisuallyHidden,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { useCreateSalaryStatistics, useGetBasicInfo } from './hooks'
import { Loader2 } from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Combobox } from '@/components/ui/combobox'

interface CreateSalaryStatisticsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
    selectedMonth: string
}

export default function CreateSalaryStatisticsDialog({
    open,
    onOpenChange,
    onSuccess,
    selectedMonth
}: CreateSalaryStatisticsDialogProps) {
    const { toast } = useToast()
    const createMutation = useCreateSalaryStatistics()

    // Form state
    const [personSerialKey, setPersonSerialKey] = useState('')
    const [personName, setPersonName] = useState('')
    const [departmentCurrent, setDepartmentCurrent] = useState('')
    const [dateComeIn, setDateComeIn] = useState('')
    const [qualificationName, setQualificationName] = useState('')
    const [educationName, setEducationName] = useState('')

    // User input fields
    const [language, setLanguage] = useState('')
    const [typeSalary, setTypeSalary] = useState('')
    const [remark, setRemark] = useState('')
    const [stage, setStage] = useState('')
    const [ratingCriteria, setRatingCriteria] = useState('')
    const [senioritySalary, setSenioritySalary] = useState('')
    const [salaryApply, setSalaryApply] = useState('')
    const [type, setType] = useState('NV') // Default to NV

    // New state variables
    const [expectedDepartment, setExpectedDepartment] = useState('')
    const [educationLevel, setEducationLevel] = useState('')
    const [diploma, setDiploma] = useState('')
    const [detail, setDetail] = useState('')

    // Query for basic info
    const { data: basicInfo, isLoading: isLoadingInfo, error: infoError, refetch } = useGetBasicInfo(personSerialKey, false)

    useEffect(() => {
        if (!open) {
            // Reset form
            setPersonSerialKey('')
            setPersonName('')
            setDepartmentCurrent('')
            setDateComeIn('')
            setQualificationName('')
            setEducationName('')
            setLanguage('')
            setTypeSalary('')
            setRemark('')
            setStage('')
            setRatingCriteria('')
            setSenioritySalary('')
            setSalaryApply('')
            setType('NV')
            setExpectedDepartment('')
            setEducationLevel('')
            setDiploma('')
            setDetail('')
        }
    }, [open])

    useEffect(() => {
        if (basicInfo && basicInfo.length > 0) {
            const info = basicInfo[0]
            setPersonName(info.person_name || '')
            setDepartmentCurrent(info.department_current || '')
            // Format date if needed
            let date = '';
            if (info.date_come_in) {
                const d = new Date(info.date_come_in);
                if (!isNaN(d.getTime())) {
                    date = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
                }
            }
            setDateComeIn(date)
            setQualificationName(info.qualification_Name || '')
            setEducationName(info.education_Name || '')
        }
    }, [basicInfo])

    useEffect(() => {
        if (!personSerialKey) {
            setPersonName('')
            setDepartmentCurrent('')
            setDateComeIn('')
            setQualificationName('')
            setEducationName('')
        }
    }, [personSerialKey])

    const handlePersonBlur = () => {
        if (personSerialKey.trim()) {
            refetch()
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            handlePersonBlur()
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!personSerialKey) {
            toast({
                title: 'Lỗi',
                description: 'Vui lòng nhập số thẻ',
                variant: 'destructive',
            })
            return
        }

        try {
            // "2026-02-11T06:41:29.220Z"
            // selectedMonth is "YYYY-MM"
            const dateStr = selectedMonth + '-01'
            const isoDate = new Date(dateStr).toISOString()

            await createMutation.mutateAsync({
                department_ID: departmentCurrent,
                diploma: diploma,
                detail: detail,
                // For CN, 'detail' is used for 'Chi tiết'. For NV, maybe not used?
                // API expects 'detail' string.
                // Let's use the 'detail' state if CN, or blank?
                // Actually, let's map correctly:
                // If NV: diploma = diploma state. detail = ??? (maybe blank).
                // If CN: detail = detail state (rating criteria field name match?).
                // logic below:

                language: language,
                type_Salary: typeSalary,
                remark: remark,
                stage: stage,
                rating_Criteria: ratingCriteria, // Map 'detail' to Rating Criteria? User said "Chi tiết" -> Combobox. 
                // Wait, 'detail' field in request. 'Chi tiết' in UI. 
                // 'rating_Criteria' field in request. 'Tiêu chuẩn' in UI.

                seniority_Salary: senioritySalary,
                salary_Apply: salaryApply,
                person_serial_key: personSerialKey,
                month_Year: isoDate,
                type: type,
                expected_Department: expectedDepartment,
                education_Level: educationLevel
            })

            toast({
                title: 'Thành công',
                description: 'Thêm mới thành công',
                variant: 'success',
            })
            onSuccess()
            onOpenChange(false)
        } catch (err: any) {
            const errorMsg = err?.response?.data?.messageVi || err?.response?.data?.message || 'Có lỗi xảy ra khi thêm mới'
            toast({
                title: 'Lỗi',
                description: errorMsg,
                variant: 'destructive',
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0" aria-describedby={undefined}>
                <VisuallyHidden><DialogTitle>Thêm mới thống kê lương</DialogTitle></VisuallyHidden>

                {/* Header */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-600 flex-none">
                    <span className="text-sm font-medium text-white">Thêm mới thống kê lương</span>
                    <button onClick={() => onOpenChange(false)} className="text-white/80 hover:text-white text-lg leading-none">&times;</button>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-3">
                    <form id="create-salary-form" onSubmit={handleSubmit} className="space-y-2">
                        {/* Thông tin nhân viên */}
                        <div className="p-2 border rounded bg-gray-50/50 border-gray-200">
                            <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Thông tin nhân viên</h3>

                            {/* Loại nhân viên - Moved to top */}
                            <div className="flex items-center mb-2">
                                <Label className="text-xs font-medium text-gray-700 mr-3">Loại nhân viên:</Label>
                                <div className="flex items-center gap-2 px-3 py-0 rounded border border-gray-300 bg-white h-7">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                            type="radio"
                                            checked={type === "NV"}
                                            onChange={() => setType("NV")}
                                            className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                        />
                                        <span className="text-xs font-medium text-gray-700">Nhân viên</span>
                                    </label>
                                    <div className="w-px h-4 bg-gray-300"></div>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input
                                            type="radio"
                                            checked={type === "CN"}
                                            onChange={() => setType("CN")}
                                            className="cursor-pointer w-3.5 h-3.5 focus:ring-0 focus:ring-offset-0"
                                        />
                                        <span className="text-xs font-medium text-gray-700">Công nhân</span>
                                    </label>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                <div>
                                    <Label htmlFor="sothe" className="text-xs font-medium text-gray-700 block mb-0.5">Số thẻ <span className="text-red-500">*</span></Label>
                                    <div className="relative">
                                        <Input
                                            id="sothe"
                                            value={personSerialKey}
                                            onChange={(e) => setPersonSerialKey(e.target.value)}
                                            onBlur={handlePersonBlur}
                                            onKeyDown={handleKeyDown}
                                            placeholder="Nhập số thẻ..."
                                            disabled={createMutation.isPending}
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                        />
                                        {isLoadingInfo && (
                                            <div className="absolute right-2 top-1.5">
                                                <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="hoten" className="text-xs font-medium text-gray-700 block mb-0.5">Họ tên</Label>
                                    <Input id="hoten" value={personName} readOnly className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500 h-8 font-normal" />
                                </div>
                                <div>
                                    <Label htmlFor="donvi" className="text-xs font-medium text-gray-700 block mb-0.5">Đơn vị</Label>
                                    <Input id="donvi" value={departmentCurrent} readOnly className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500 h-8 font-normal" />
                                </div>

                                {/* Fields for Both Types */}
                                <div>
                                    <Label htmlFor="expectedDepartment" className="text-xs font-medium text-gray-700 block mb-0.5">Đơn vị dự kiến</Label>
                                    <Input
                                        id="expectedDepartment"
                                        value={expectedDepartment}
                                        onChange={(e) => setExpectedDepartment(e.target.value)}
                                        className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="educationLevel" className="text-xs font-medium text-gray-700 block mb-0.5">T.Độ H.Vấn</Label>
                                    <Input
                                        id="educationLevel"
                                        value={educationLevel}
                                        onChange={(e) => setEducationLevel(e.target.value)}
                                        className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                    />
                                </div>

                                {/* Conditional fields for NV in common section if any? No, mostly listed in image 1 mixed. */}
                                {type === 'NV' && (
                                    <>
                                        <div>
                                            <Label htmlFor="ngayvao" className="text-xs font-medium text-gray-700 block mb-0.5">Ngày vào</Label>
                                            <Input id="ngayvao" value={dateComeIn} readOnly className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500 h-8 font-normal" />
                                        </div>
                                        <div>
                                            <Label htmlFor="bangtotnghiep" className="text-xs font-medium text-gray-700 block mb-0.5">Học vấn hiện tại</Label>
                                            <Input id="bangtotnghiep" value={educationName} readOnly className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500 h-8 font-normal" />
                                        </div>
                                        <div>
                                            <Label htmlFor="trinhdo" className="text-xs font-medium text-gray-700 block mb-0.5">Chuyên môn</Label>
                                            <Input id="trinhdo" value={qualificationName} readOnly className="w-full px-2 py-1 border rounded text-xs bg-gray-100 cursor-not-allowed border-gray-300 text-gray-500 h-8 font-normal" />
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Thông tin lương / Chi tiết công việc */}
                        {type === 'NV' ? (
                            <div className="p-2 border rounded bg-gray-50/50 border-gray-200">
                                <h3 className="text-[11px] font-bold mb-2 text-blue-700 uppercase">Thông tin lương</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    <div>
                                        <Label htmlFor="diploma" className="text-xs font-medium text-gray-700 block mb-0.5">Bằng T.Nghiệp</Label>
                                        <Combobox
                                            options={[
                                                { value: 'Đã có bằng', label: 'Đã có bằng' },
                                                { value: 'Nợ bằng', label: 'Nợ bằng' },
                                                { value: 'Chưa có bằng', label: 'Chưa có bằng' },
                                            ]}
                                            value={diploma}
                                            onValueChange={setDiploma}
                                            placeholder="Chọn bằng cấp..."
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                            width="w-full"
                                            inDialog
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="ngoaingu" className="text-xs font-medium text-gray-700 block mb-0.5">K.Tra Ng.ngữ</Label>
                                        <Combobox
                                            options={[
                                                { value: 'Đạt', label: 'Đạt' },
                                                { value: 'Không đạt', label: 'Không đạt' },
                                                { value: 'Không', label: 'Không' },
                                            ]}
                                            value={language}
                                            onValueChange={setLanguage}
                                            placeholder="Chọn kết quả..."
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                            width="w-full"
                                            inDialog
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="phanloailuong" className="text-xs font-medium text-gray-700 block mb-0.5">Phân loại lương</Label>
                                        <Combobox
                                            options={[
                                                { value: 'Lương văn phòng công ty', label: 'Lương văn phòng công ty' },
                                                { value: 'Lương nhân viên tiếng anh', label: 'Lương nhân viên tiếng anh' },
                                                { value: 'Lương nhân viên tiếng hoa', label: 'Lương nhân viên tiếng hoa' },
                                                { value: 'Lương công nhân', label: 'Lương công nhân' },
                                            ]}
                                            value={typeSalary}
                                            onValueChange={setTypeSalary}
                                            placeholder="Chọn loại lương..."
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                            width="w-full"
                                            inDialog
                                        />
                                    </div>
                                    <div className="col-span-1 md:col-span-3">
                                        <Label htmlFor="ghichu" className="text-xs font-medium text-gray-700 block mb-0.5">Ghi chú</Label>
                                        <Input
                                            id="ghichu"
                                            value={remark}
                                            onChange={(e) => setRemark(e.target.value)}
                                            className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Layout for Công nhân (CN)
                            <div className="flex gap-2">
                                {/* Left side if needed or just use full width box for "Right Box" content from image? 
                                    Image 2 shows a Box specific for "Công đoạn", "Chi tiết"... 
                                    The "Đơn vị dự kiến", "T.Độ H.Vấn" were already in common section above.
                                */}
                                <div className="flex-1 p-2 border rounded bg-gray-50/50 border-gray-200">
                                    <div className="space-y-2">
                                        <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                            <Label htmlFor="stage" className="text-xs font-medium text-blue-700 text-left">Công đoạn</Label>
                                            <Combobox
                                                options={[
                                                    { value: 'May', label: 'May' },
                                                    { value: 'Chặt', label: 'Chặt' },
                                                    { value: 'Hoàn thành', label: 'Hoàn thành' },
                                                ]}
                                                value={stage}
                                                onValueChange={setStage}
                                                placeholder="Chọn công đoạn..."
                                                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                                width="w-full"
                                                inDialog
                                            />
                                        </div>
                                        <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                            <Label htmlFor="detail" className="text-xs font-medium text-blue-700 text-left">Chi tiết</Label>
                                            {/* Note: using ratingCriteria variable for 'Chi tiết' if API maps differently, wait. 
                                                Let's stick to API field naming: detail -> Chi tiết. rating_Criteria -> Tiêu chuẩn.
                                                But need to add 'detail' state/field. I don't have 'detail' state yet, I only reused 'qualificationName' (read only) which is wrong.
                                                Adding 'detail' state.
                                            */}
                                            <Combobox
                                                options={[
                                                    { value: 'Dán đế', label: 'Dán đế' },
                                                    { value: 'May Mũ', label: 'May Mũ' },
                                                ]}
                                                value={detail}
                                                onValueChange={setDetail}
                                                placeholder="Chọn chi tiết..."
                                                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                                width="w-full"
                                                inDialog
                                            />
                                        </div>
                                        <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                            <Label htmlFor="ratingCriteria" className="text-xs font-medium text-blue-700 text-left">Tiêu chuẩn</Label>
                                            <Combobox
                                                options={[
                                                    { value: '1', label: '1' },
                                                    { value: '2', label: '2' },
                                                    { value: '3', label: '3' },
                                                ]}
                                                value={ratingCriteria}
                                                onValueChange={setRatingCriteria}
                                                placeholder="Chọn tiêu chuẩn..."
                                                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                                width="w-full"
                                                inDialog
                                            />
                                        </div>
                                        <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                            <Label htmlFor="senioritySalary" className="text-xs font-medium text-blue-700 text-left">Lương TN</Label>
                                            <Combobox
                                                options={[
                                                    { value: 'Năm 1', label: 'Năm 1' },
                                                    { value: 'Năm 2', label: 'Năm 2' },
                                                ]}
                                                value={senioritySalary}
                                                onValueChange={setSenioritySalary}
                                                placeholder="Chọn lương TN..."
                                                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                                width="w-full"
                                                inDialog
                                            />
                                        </div>
                                        <div className="grid grid-cols-[100px_1fr] items-center gap-2">
                                            <Label htmlFor="salaryApply" className="text-xs font-medium text-blue-700 text-left">Á.Dụng theo BL</Label>
                                            <Combobox
                                                options={[
                                                    { value: 'Bảng lương nặng nhọc độc hại', label: 'Bảng lương nặng nhọc độc hại' },
                                                    { value: 'Bảng lương thường', label: 'Bảng lương thường' },
                                                ]}
                                                value={salaryApply}
                                                onValueChange={setSalaryApply}
                                                placeholder="Chọn bảng lương..."
                                                className="w-full px-2 py-1 border rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-300 focus:border-blue-400 h-8 font-normal"
                                                width="w-full"
                                                inDialog
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </form>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-3 py-2.5 bg-gray-50 border-t flex-none">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-7 px-3 text-xs"
                    >
                        Hủy
                    </Button>
                    <Button
                        type="submit"
                        form="create-salary-form"
                        disabled={createMutation.isPending}
                        className="h-7 px-3 text-xs !bg-blue-600 hover:!bg-blue-700 !text-white"
                    >
                        {createMutation.isPending && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                        Lưu
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

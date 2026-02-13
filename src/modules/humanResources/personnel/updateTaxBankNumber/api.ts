import { axiosInstance } from "@/shared/axios";

export interface UpdateTaxBankNumberPayload {
    keyword?: string; // Additional filter often present
}

export interface UpdateTaxBankNumberItem {
    person_id: string; // "86230"
    person_name: string; // "LÊ HOÀNG TUẤN ANH"
    department_Current: string; // "B.VPITPM"
    date_Come_In: string; // "07/29/2019 00:00:00"
    date_work_end: string; // ""
    tax_code: string; // "8382044353"
    bank_number: string; // "7301504311"
    id: string; // "331809015"
    identification: string; // ""
    cccd: string; // "086097005333"
}

// Retrive list logic using the GET endpoint provided
export const getUpdateTaxBankNumberList = async (params: UpdateTaxBankNumberPayload) => {
    // User provided API: GET /api/Person/Person/UpdateTaxBankNumber/{id}
    // We treat 'keyword' as the id
    const id = params.keyword || '';
    const response = await axiosInstance.get<any>(
        `/Person/Person/UpdateTaxBankNumber/${id}`,
        { params }
    );
    // The API returns { success: true, data: [...] }
    return response.data.data || [];
};

// Fetch detail
export const getUpdateTaxBankNumberDetail = async (id: string) => {
    const response = await axiosInstance.get<any>(
        `/Person/Person/UpdateTaxBankNumber/${id}`
    );
    // If it returns a list of 1 item, return the first
    if (Array.isArray(response.data.data)) {
        return response.data.data[0] || null;
    }
    return response.data;
};

// Save update
export const saveUpdateTaxBankNumber = async (id: string, data: Partial<UpdateTaxBankNumberItem>) => {
    const response = await axiosInstance.put(
        `/Person/Person/UpdateTaxBankNumber/${id}`,
        data
    );
    return response.data;
};

// Download Template STK
export const downloadTemplateSTK = async () => {
    const response = await axiosInstance.get(
        '/Person/Person/UpdateTaxBankNumber/excel-template-stk',
        { responseType: 'blob' }
    );
    return response.data;
};

// Download Template MST
export const downloadTemplateMST = async () => {
    const response = await axiosInstance.get(
        '/Person/Person/UpdateTaxBankNumber/excel-template-mst',
        { responseType: 'blob' }
    );
    return response.data;
};

// Import Excel STK
export const importExcelSTK = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post(
        '/Person/Person/UpdateTaxBankNumber/excel-import-stk',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    );
    return response.data;
};

// Import Excel MST
export const importExcelMST = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post(
        '/Person/Person/UpdateTaxBankNumber/excel-import-mst',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    );
    return response.data;
};

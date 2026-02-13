import { axiosInstance } from "@/shared/axios";

export interface MagneticCardRequestPayload {
    from_date?: string;
    to_date?: string;
    isViewList?: boolean;
    mA_ISO?: string;
    sothE_YEUCAU?: string;
    hoteN_YEUCAU?: string;
    donvI_YEUCAU?: string;
    mA_DONVI?: string;
    lydo?: string;
    ngaY_MATTHE?: string;
    ngaY_HOANTHANH?: string;
    ngaytao?: string;
    teN_CHUQUAN?: string;
    chukY_CHUQUAN?: string;
    teN_CANBO?: string;
    chukY_CANBO?: string;
    teN_NGUOITAO?: string;
    chukY_NGUOITAO?: string;
    ghichu?: string;
    iso?: string;
}

export interface MagneticCardRequestItem extends MagneticCardRequestPayload {
    // Extend if needed, assuming items returned match payload structure
}

export const executeMagneticCardRequest = async (params: MagneticCardRequestPayload) => {
    const response = await axiosInstance.post<any>(
        "/Person/RequestMagneticcardId",
        params
    );
    return response.data;
};

// Assuming download template might be needed or similar functions, but user didn't ask.
// We can add them later if needed.

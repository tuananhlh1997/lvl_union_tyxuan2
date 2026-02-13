import { useMutation } from "@tanstack/react-query";
import { executeMagneticCardRequest, type MagneticCardRequestPayload } from "./api";

export const useExecuteMagneticCardRequest = () => {
    return useMutation({
        mutationFn: (params: MagneticCardRequestPayload) => executeMagneticCardRequest(params),
    });
};

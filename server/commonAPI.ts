 
import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

const commonAPI = async (method?: string, url?: string, data?: any): Promise<AxiosResponse> => {
    const config: AxiosRequestConfig = {
        method,
        url,
        headers: {
            "Content-Type": "application/json",
        },
    };

    // Only include data in the request if it's provided and not null
    if (data !== null && data !== undefined && data !== "") {
        config.data = data;
    }

    return await axios(config)
        .then((res) => {
            return res;
        })
        .catch((err) => {
            return err;
        });
};

export default commonAPI;
 
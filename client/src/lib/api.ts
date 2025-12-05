import axios from 'axios';
import { useApiConfig } from './api-config';

export const createApiClient = () => {
  const baseUrl = useApiConfig.getState().baseUrl;
  
  return axios.create({
    baseURL: baseUrl,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

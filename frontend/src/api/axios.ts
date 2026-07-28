import axios, {AxiosRequestConfig} from 'axios';
import configManager from '@/modules/_configSettings/config';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';
export interface PaginationResponse<T> {
	total_data: number;
	offset: number;
	limit: number;
	status: string;
	data: T[]; // Generic array of data
}

export interface ApiRequest<T> {
	status: string;
	message: string;
	data: T | T[];
}

export const getAuthToken = (): string | null => {
	return window.localStorage.getItem('auth_token');
};

export const setAuthHeader = (token: string | null): void => {
	if (token !== null) {
		window.localStorage.setItem('auth_token', token);
	} else {
		window.localStorage.removeItem('auth_token');
	}
};

axios.defaults.baseURL = configManager.getBaseURL();

// AuthGuard (backend/src/auth/auth.middleware.ts) responds 401 whenever the
// JWT is missing/expired/invalid. Nothing else in the app was watching for
// that, so an expired session just failed API calls silently instead of
// forcing the user back to the login page.
axios.interceptors.response.use(
	(response) => response,
	(error) => {
		const status = error?.response?.status;
		const url = error?.config?.url ?? '';
		const isAuthEndpoint = url.includes('/auth/sign-in');
		if (status === 401 && !isAuthEndpoint) {
			setAuthHeader(null);
			useEmployeeRoleDetailsStore.getState().clearUser();
			if (window.location.pathname !== '/') {
				window.location.href = '/';
			}
		}
		return Promise.reject(error);
	},
);

export const request = async <T>(
	method: AxiosRequestConfig['method'],
	url: string,
	data?: unknown,
): Promise<T> => {
	const headers: Record<string, string> = {};

	const authToken = getAuthToken();
	if (authToken !== null && authToken !== 'null') {
		headers.Authorization = `Bearer ${authToken}`;
	}
	if (data instanceof FormData) {
		headers['Content-Type'] = 'multipart/form-data';
	} else {
		headers['Content-Type'] = 'application/json';
	}

	return axios({
		method: method,
		url: url,
		headers: headers,
		data: data,
	}).then((response) => response.data);
};

import {AxiosError} from 'axios';
import {create} from 'zustand';
import {toast} from 'sonner';
import {ApiRequest, request} from './axios';

export type Notification = {
	notification_id: number;
	title: string;
	message: string | null;
	type: string | null;
	notification_recipient_id: number;
	is_read: boolean;
	read_at: string | null;
	created_at: string | null;
	last_updated: string;
};

type NotificationState = {
	notifications: Notification[];
	loading: boolean;
	fetchNotifications: (employee_id: number) => Promise<void>;
	markAsRead: (notification_id: number, employee_id: number) => Promise<void>;
};

const useNotificationStore = create<NotificationState>((set, get) => ({
	notifications: [],
	loading: false,

	fetchNotifications: async (employee_id: number) => {
		set({loading: true});
		try {
			const response = await request<ApiRequest<Notification>>(
				'GET',
				`/api/v1/notifications/employee/${employee_id}`,
			);
			set({notifications: response.data as Notification[]});
		} catch (e) {
			if (e instanceof Error) {
				toast.error(e.toString());
			} else if (e instanceof AxiosError) {
				toast.error(e.response?.data as string);
			} else {
				toast.error('An unknown error occured');
			}
			console.log(e);
		} finally {
			set({loading: false});
		}
	},

	markAsRead: async (notification_id: number, employee_id: number) => {
		try {
			await request(
				'PATCH',
				`/api/v1/notifications/${notification_id}/employee/${employee_id}/read`,
			);
			set({
				notifications: get().notifications.map((notification) =>
					notification.notification_id === notification_id
						? {
								...notification,
								is_read: true,
								read_at: new Date().toISOString(),
							}
						: notification,
				),
			});
		} catch (e) {
			if (e instanceof Error) {
				toast.error(e.toString());
			} else if (e instanceof AxiosError) {
				toast.error(e.response?.data as string);
			} else {
				toast.error('An unknown error occured');
			}
			console.log(e);
		}
	},
}));

export default useNotificationStore;

import {useEffect} from 'react';
import {formatDistanceToNow} from 'date-fns';
import {Bell} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {ScrollArea} from '@/components/ui/scroll-area';
import {Popover, PopoverContent, PopoverTrigger} from '@/components/ui/popover';
import {cn} from '@/lib/util/utils';
import useNotificationStore, {Notification} from '@/api/notification-state';
import {useEmployeeRoleDetailsStore} from '@/modules/authentication/hooks/use-sign-in-userdata';

const TINT_BY_TYPE: Record<string, string> = {
	low_stock:
		'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200',
	job_assignment:
		'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200',
};
const DEFAULT_TINT =
	'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

function NotificationItem({
	notification,
	onOpen,
}: {
	notification: Notification;
	onOpen: (notification: Notification) => void;
}) {
	const tint = TINT_BY_TYPE[notification.type ?? ''] ?? DEFAULT_TINT;

	return (
		<button
			type="button"
			onClick={() => onOpen(notification)}
			className={cn(
				'flex w-full items-start gap-3 rounded-md p-2 text-left text-sm hover:bg-muted',
				!notification.is_read && 'bg-muted/60',
			)}
		>
			<span
				className={cn(
					'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
					tint,
				)}
			>
				{notification.title.charAt(0).toUpperCase()}
			</span>
			<span className="flex-1 space-y-0.5">
				<span className="flex items-center gap-2">
					<span className="font-medium leading-none">{notification.title}</span>
					{!notification.is_read && (
						<span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
					)}
				</span>
				{notification.message && (
					<span className="block text-xs text-muted-foreground">
						{notification.message}
					</span>
				)}
				{notification.created_at && (
					<span className="block text-xs text-muted-foreground">
						{formatDistanceToNow(new Date(notification.created_at), {
							addSuffix: true,
						})}
					</span>
				)}
			</span>
		</button>
	);
}

export function NotificationBell() {
	const {user} = useEmployeeRoleDetailsStore();
	const employeeId = user?.employee.employee_id;
	const {notifications, fetchNotifications, markAsRead} =
		useNotificationStore();

	useEffect(() => {
		if (employeeId) {
			fetchNotifications(employeeId);
		}
	}, [employeeId, fetchNotifications]);

	const unreadCount = notifications.filter((n) => !n.is_read).length;

	const handleOpen = (notification: Notification) => {
		if (!employeeId || notification.is_read) return;
		markAsRead(notification.notification_id, employeeId);
	};

	return (
		<Popover>
			<PopoverTrigger asChild>
				<Button
					variant="outline"
					size="icon"
					aria-label="Notifications"
					className="relative h-[38px] w-[38px] shrink-0 rounded-[10px] border-line bg-paper"
				>
					<Bell className="h-[17px] w-[17px] text-ink-soft" strokeWidth={1.8} />
					{unreadCount > 0 && (
						<span className="absolute right-2 top-[7px] h-[7px] w-[7px] rounded-full border-[1.5px] border-paper bg-danger" />
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent align="end" className="w-80 p-2">
				<div className="px-2 pb-2 text-sm font-semibold">Notifications</div>
				{notifications.length === 0 ? (
					<div className="px-2 pb-2 text-sm text-muted-foreground">
						No notifications yet
					</div>
				) : (
					<ScrollArea className="h-80">
						<div className="flex flex-col gap-1 pr-2">
							{notifications.map((notification) => (
								<NotificationItem
									key={notification.notification_recipient_id}
									notification={notification}
									onOpen={handleOpen}
								/>
							))}
						</div>
					</ScrollArea>
				)}
			</PopoverContent>
		</Popover>
	);
}

import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {ProfileSummaryCard} from './profile-summary-card';
import {NotificationsForm} from '@/modules/ems/employee/view/settings/form/subforms/notification-form';
import {AppearanceForm} from '@/modules/ems/employee/view/settings/form/subforms/appearance-form';

const TAB_TRIGGER_CLASS =
	'data-[state=active]:bg-paper data-[state=active]:text-ink text-ink-soft';

export function SettingsSection() {
	return (
		<div className="flex flex-col gap-[18px] max-w-[760px]">
			<div>
				<div className="text-xl font-extrabold tracking-tight text-ink">
					Settings
				</div>
				<div className="text-[13px] text-ink-faint font-medium mt-0.5">
					Profile, notification preferences and appearance
				</div>
			</div>
			<Tabs defaultValue="Profile">
				<TabsList className="bg-sunk border border-line-soft">
					<TabsTrigger value="Profile" className={TAB_TRIGGER_CLASS}>
						Profile
					</TabsTrigger>
					<TabsTrigger value="Notifications" className={TAB_TRIGGER_CLASS}>
						Notifications
					</TabsTrigger>
					<TabsTrigger value="Appearance" className={TAB_TRIGGER_CLASS}>
						Appearance
					</TabsTrigger>
				</TabsList>
				<TabsContent value="Profile">
					<ProfileSummaryCard />
				</TabsContent>
				<TabsContent value="Notifications">
					<div className="bg-paper border border-line rounded-2xl p-[22px]">
						<NotificationsForm />
					</div>
				</TabsContent>
				<TabsContent value="Appearance">
					<div className="bg-paper border border-line rounded-2xl p-[22px]">
						<AppearanceForm />
					</div>
				</TabsContent>
			</Tabs>
		</div>
	);
}

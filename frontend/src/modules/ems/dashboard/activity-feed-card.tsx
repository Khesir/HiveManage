const TINT_CLASSES = [
	'bg-brand-accent-soft text-brand-accent',
	'bg-success-soft text-success',
	'bg-warning-soft text-warning',
	'bg-danger-soft text-danger',
];

interface ActivityFeedItem {
	key: string | number;
	title: string;
	detail: string;
	time: string;
}

interface ActivityFeedCardProps {
	title: string;
	emptyLabel: string;
	items: ActivityFeedItem[];
}

export function ActivityFeedCard({
	title,
	emptyLabel,
	items,
}: ActivityFeedCardProps) {
	return (
		<div className="flex-1 overflow-hidden rounded-2xl border border-line bg-paper">
			<div className="flex items-center justify-between border-b border-line-soft px-5 py-[18px]">
				<div className="text-[14.5px] font-bold text-ink">{title}</div>
				<span className="cursor-pointer text-xs font-bold text-brand-accent">
					View all
				</span>
			</div>
			<div className="flex flex-col">
				{items.length === 0 ? (
					<p className="px-5 py-4 text-sm text-ink-faint">{emptyLabel}</p>
				) : (
					items.map((item, index) => (
						<div
							key={item.key}
							className="flex items-start gap-3 border-b border-line-soft px-5 py-3.5 last:border-b-0"
						>
							<div
								className={`mt-px flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[9px] text-xs font-extrabold ${TINT_CLASSES[index % TINT_CLASSES.length]}`}
							>
								{item.title.charAt(0).toUpperCase()}
							</div>
							<div className="min-w-0 flex-1">
								<div className="text-[13px] font-semibold text-ink">
									{item.title}
								</div>
								<div className="mt-px text-xs text-ink-faint">
									{item.detail}
								</div>
							</div>
							<div className="whitespace-nowrap text-[11.5px] font-semibold text-ink-faint">
								{item.time}
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
}

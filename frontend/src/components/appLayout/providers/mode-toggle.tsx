import {useTheme} from '@/components/appLayout/providers/theme-provider';
import {Button} from '@/components/ui/button';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	TooltipProvider,
} from '@/components/ui/tooltip';
import {MoonIcon, SunIcon} from 'lucide-react';

export function ModeToggle() {
	const {setTheme, theme} = useTheme();

	return (
		<TooltipProvider disableHoverableContent>
			<Tooltip delayDuration={100}>
				<TooltipTrigger asChild>
					<Button
						variant="outline"
						size="icon"
						aria-label="Switch theme"
						className="h-[38px] w-[38px] shrink-0 rounded-[10px] border-line bg-paper"
						onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
					>
						<SunIcon
							className="h-[17px] w-[17px] rotate-0 scale-100 text-ink-soft transition-transform duration-300 dark:-rotate-90 dark:scale-0"
							strokeWidth={1.8}
						/>
						<MoonIcon
							className="absolute h-[17px] w-[17px] rotate-90 scale-0 text-ink-soft transition-transform duration-300 dark:rotate-0 dark:scale-100"
							strokeWidth={1.8}
						/>
						<span className="sr-only">Switch theme</span>
					</Button>
				</TooltipTrigger>
				<TooltipContent side="bottom">Switch theme</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

import {useEffect, useState} from 'react';
import {Minus, Square, Copy, X} from 'lucide-react';
import {cn} from '@/lib/util/utils';

const isElectronRuntime =
	typeof window !== 'undefined' && typeof window.windowControls !== 'undefined';

const buttonClass =
	'app-no-drag flex h-full w-11 items-center justify-center text-ink-soft transition-colors hover:bg-sunk';

export function Titlebar() {
	const [isMaximized, setIsMaximized] = useState(false);

	useEffect(() => {
		if (!isElectronRuntime || !window.windowControls) return;

		window.windowControls.isMaximized().then(setIsMaximized);
		const unsubscribe = window.windowControls.onMaximizeChange(setIsMaximized);
		return unsubscribe;
	}, []);

	// Publishes the titlebar's total height so the sidebar and page content
	// (which sit below it in a separate fixed/normal-flow layer) can offset
	// themselves instead of being covered by it.
	useEffect(() => {
		if (!isElectronRuntime) return;
		document.documentElement.style.setProperty(
			'--titlebar-h',
			isMaximized ? '44px' : '36px',
		);
	}, [isMaximized]);

	if (!isElectronRuntime) return null;

	const controls = window.windowControls!;

	return (
		<div className="fixed inset-x-0 top-0 z-50 flex w-full shrink-0 flex-col select-none">
			{/* Windows adds an invisible resize border to frameless windows when
			    maximized, which pushes the top edge of the content off-screen —
			    this spacer shifts the real titlebar row back into view. */}
			{isMaximized && <div className="h-2 w-full bg-paper" />}
			<div
				className="app-drag-region flex h-9 w-full items-center justify-between border-b border-line bg-paper"
				onDoubleClick={() => controls.maximizeOrRestore()}
			>
				<div className="flex min-w-0 items-center gap-2 px-3">
					<img src="/icon.svg" alt="" className="h-4 w-4 shrink-0" />
					<span className="truncate text-[12px] font-semibold text-ink-soft">
						HiveManage
					</span>
				</div>
				<div className="flex h-full shrink-0">
					<button
						type="button"
						aria-label="Minimize"
						className={buttonClass}
						onClick={() => controls.minimize()}
					>
						<Minus size={14} />
					</button>
					<button
						type="button"
						aria-label={isMaximized ? 'Restore' : 'Maximize'}
						className={buttonClass}
						onClick={() => controls.maximizeOrRestore()}
					>
						{isMaximized ? <Copy size={12} /> : <Square size={12} />}
					</button>
					<button
						type="button"
						aria-label="Close"
						className={cn(buttonClass, 'hover:bg-danger hover:text-paper')}
						onClick={() => controls.close()}
					>
						<X size={14} />
					</button>
				</div>
			</div>
		</div>
	);
}

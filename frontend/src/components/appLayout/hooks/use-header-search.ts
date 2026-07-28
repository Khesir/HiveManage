import {create} from 'zustand';

const DEFAULT_PLACEHOLDER = 'Search…';

type SearchHandler = (query: string) => void;

type HeaderSearchStore = {
	query: string;
	placeholder: string;
	handler: SearchHandler | null;
	setQuery: (query: string) => void;
	// Called by a list page on mount to delegate the header search box to that
	// page's own filter state; called again with `null` on unmount.
	registerSearch: (
		handler: SearchHandler | null,
		initialQuery?: string,
		placeholder?: string,
	) => void;
};

const useHeaderSearch = create<HeaderSearchStore>((set, get) => ({
	query: '',
	placeholder: DEFAULT_PLACEHOLDER,
	handler: null,
	setQuery: (query: string) => {
		set({query});
		get().handler?.(query);
	},
	registerSearch: (
		handler: SearchHandler | null,
		initialQuery = '',
		placeholder = DEFAULT_PLACEHOLDER,
	) => set({handler, query: initialQuery, placeholder}),
}));

export default useHeaderSearch;

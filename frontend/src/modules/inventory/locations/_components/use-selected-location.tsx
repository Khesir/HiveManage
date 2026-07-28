import {Location} from '@/components/validation/location';
import {create} from 'zustand';
import {persist} from 'zustand/middleware';

type SelectedLocationState = {
	location: Location | null;
	setLocation: (location: Location) => void;
};

// Session-only: scopes the Products list (and, in future, dashboard figures)
// to a single Location per issue 007 / ADR-0001. Deliberately not persisted
// to a backend preference — sessionStorage is enough per the acceptance
// criteria ("persists the current selection during the session").
const useSelectedLocationStore = create<SelectedLocationState>()(
	persist(
		(set) => ({
			location: null,
			setLocation: (location: Location) => set({location}),
		}),
		{
			name: 'selected-location-storage',
			getStorage: () => sessionStorage,
		},
	),
);

export default useSelectedLocationStore;

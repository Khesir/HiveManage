import {describe, it, expect} from 'vitest';
import {render, screen} from '@testing-library/react';
import {Badge} from '@/components/ui/badge';

describe('Badge', () => {
	it('renders its children', () => {
		render(<Badge>Active</Badge>);
		expect(screen.getByText('Active')).toBeInTheDocument();
	});
});

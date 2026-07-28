import {useEffect, useState} from 'react';
import {PaginationResponse, request} from '@/api/axios';

const DEFAULT_PAGE_SIZE = 10;

export function useLogFetch<T>(endpoint: string) {
	const [data, setData] = useState<T[]>([]);
	const [pageIndex, setPageIndex] = useState<number>(0);
	const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
	const [pageCount, setPageCount] = useState<number>(0);
	const [loading, setLoading] = useState<boolean>(true);

	useEffect(() => {
		const offset = pageIndex * pageSize;
		let cancelled = false;

		const fetchLogs = async () => {
			setLoading(true);
			const res = await request<PaginationResponse<T>>(
				'GET',
				`${endpoint}?limit=${pageSize}&offset=${offset}`,
			);
			if (cancelled) return;
			setData(res.data);
			setPageCount(Math.ceil(res.total_data / pageSize));
			setLoading(false);
		};

		fetchLogs();
		return () => {
			cancelled = true;
		};
	}, [endpoint, pageIndex, pageSize]);

	return {
		data,
		pageIndex,
		setPageIndex,
		pageSize,
		setPageSize,
		pageCount,
		loading,
	};
}

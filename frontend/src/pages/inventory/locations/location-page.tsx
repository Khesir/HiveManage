import {ContentLayout} from '@/components/appLayout/content-layout';
import {Breadcrumbs} from '@/components/ui/breadcrumbs';
import LocationList from '@/modules/inventory/locations/location-list';

const breadcrubItems = [
	{title: 'Dashboard', link: 'admin/dashboard'},
	{title: 'Systems', link: 'admin/inventory/products'},
	{title: 'Inventory', link: 'admin/inventory/products'},
	{title: 'Locations', link: 'admin/inventory/locations'},
];

export default function LocationPage() {
	return (
		<ContentLayout
			title={'HiveManage Management Systems'}
			subtitle="Storage locations and warehouse tracking"
		>
			<Breadcrumbs items={breadcrubItems} />
			<LocationList />
		</ContentLayout>
	);
}

import {useLocation, Outlet, Navigate} from 'react-router-dom';
import {useEmployeeRoleDetailsStore} from './hooks/use-sign-in-userdata';
import type {AppRole} from '@/components/appLayout/data/nav-sections';

// Role is the backend authz boundary (see docs/adr/0002-role-as-backend-authz-boundary.md).
// This checks the real Role (`user.role.name`), not job Position — it is the client-side
// UX complement to the backend RBAC middleware (issue 002), not the security boundary itself.
interface RequireRoleProps {
	allowedRoles: AppRole[];
}

export default function RequireRole({allowedRoles}: RequireRoleProps) {
	const {user} = useEmployeeRoleDetailsStore();
	const location = useLocation();
	const userRoleName = user?.role.name as AppRole | undefined;
	if (!user) {
		return <Navigate to="/" state={{from: location}} replace />;
	} else if (userRoleName && !allowedRoles.includes(userRoleName)) {
		return <Navigate to="/unauthorized" state={{from: location}} replace />;
	}

	return <Outlet />;
}

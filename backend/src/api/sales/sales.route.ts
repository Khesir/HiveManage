import { Router } from 'express';
import log from '@/lib/logger';
import salesRoute from './sales/sales.route';
import assignedEmployeeRoute from './joborder/services/assignedemployees/assignedemployees.route';
import ticketsRoute from './joborder/services/tickets/ticket.route';
import tickettypesRoute from './joborder/services/ticketType/tickettype.route';
import servicetypesRoute from './joborder/services/servicetype/servicetype.route';
import jobrderRoute from './joborder/joborder.route';
import { RequireRole } from '@/src/auth/rbac.middleware';
import { ROLE } from '@/src/auth/roles.constants';

const smsRoute = Router({ mergeParams: true });

// Service (joborder/tickets subsystem): Admin + Tech
smsRoute.use('/tickets', RequireRole(ROLE.ADMIN, ROLE.TECH), ticketsRoute);

smsRoute.use(
  '/assigned-employee',
  RequireRole(ROLE.ADMIN, ROLE.TECH),
  assignedEmployeeRoute,
);
log.info('ROUTE assigned-employee set');

// Point of Sale: Admin + Sales
smsRoute.use('/sales', RequireRole(ROLE.ADMIN, ROLE.SALES), salesRoute);
log.info('ROUTE sales set');

// Service: Admin + Tech
smsRoute.use('/joborder', RequireRole(ROLE.ADMIN, ROLE.TECH), jobrderRoute);
log.info('ROUTE joborder set');

smsRoute.use(
  '/service-type',
  RequireRole(ROLE.ADMIN, ROLE.TECH),
  servicetypesRoute,
);
log.info('ROUTE service-type set');

smsRoute.use(
  '/ticket-type',
  RequireRole(ROLE.ADMIN, ROLE.TECH),
  tickettypesRoute,
);
log.info('ROUTE ticket-type set');

// Purpose: for table
export default smsRoute;

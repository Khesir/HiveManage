import { Router } from 'express';
import log from '@/lib/logger';
import servicelogRoute from './ServiceLogs/serviceLog.route';
import employeelogRoute from './EmployeeLogs/employeeLog.route';
import productlogRoute from './ProductTransLogs/PTL.route';
import auditLogRoute from './AuditLog/auditLog.route';

const logs = Router({ mergeParams: true });

// Unified, chronologically-sorted feed across all log sources (Employees,
// Products, Service, Orders) for the Audit Logs page.
logs.use('/', auditLogRoute);
log.info('ROUTE unified audit log set');

// Business_logic
logs.use('/productlogs', productlogRoute);
log.info('ROUTE product logs set');

logs.use('/servicelogs', servicelogRoute);
log.info('ROUTE service logs set');

logs.use('/employeelogs', employeelogRoute);
log.info('ROUTE employee logs set');

// Purpose: for table
export default logs;

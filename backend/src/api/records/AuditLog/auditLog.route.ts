import { Router } from 'express';
import { db } from '@/drizzle/pool';
import { AuditLogController } from './auditLog.controller';

const auditLogRoute = Router({ mergeParams: true });
const auditLogController = new AuditLogController(db);

auditLogRoute.get(
  '/',
  auditLogController.getUnifiedAuditLog.bind(auditLogController),
);

export default auditLogRoute;

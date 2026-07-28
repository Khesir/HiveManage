import { HttpStatus } from '@/lib/HttpStatus';
import { Request, Response, NextFunction } from 'express';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { SchemaType } from '@/drizzle/schema/type';
import { AuditLogService } from './auditLog.service';
import {
  DEFAULT_AUDIT_LOG_LIMIT,
  DEFAULT_AUDIT_LOG_OFFSET,
  DEFAULT_AUDIT_LOG_SORT,
} from './auditLog.constants';

export class AuditLogController {
  private auditLogService: AuditLogService;

  constructor(pool: PostgresJsDatabase<SchemaType>) {
    this.auditLogService = new AuditLogService(pool);
  }

  async getUnifiedAuditLog(req: Request, res: Response, next: NextFunction) {
    const sort = (req.query.sort as string) || DEFAULT_AUDIT_LOG_SORT;
    const limit = Number(req.query.limit as string) || DEFAULT_AUDIT_LOG_LIMIT;
    const offset =
      parseInt(req.query.offset as string) || DEFAULT_AUDIT_LOG_OFFSET;
    try {
      const data = await this.auditLogService.getUnifiedLogs(
        sort,
        limit,
        offset,
      );
      res.status(HttpStatus.OK.code).json({
        status: 'Success',
        message: 'Data Retrieved Successfully',
        total_data: data.totalData,
        limit: limit,
        offset: offset,
        data: data.data,
      });
    } catch (error) {
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR.code)
        .json({ message: 'Internal Server Error ' });
      next(error);
    }
  }
}

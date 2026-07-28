export const AUDIT_ENTITY_TYPE = {
  EMPLOYEE: 'Employee',
  PRODUCT: 'Product',
  SERVICE: 'Service',
  ORDER: 'Order',
} as const;

export type AuditEntityType =
  (typeof AUDIT_ENTITY_TYPE)[keyof typeof AUDIT_ENTITY_TYPE];

export const DEFAULT_AUDIT_LOG_SORT = 'desc';
export const DEFAULT_AUDIT_LOG_LIMIT = 10;
export const DEFAULT_AUDIT_LOG_OFFSET = 0;

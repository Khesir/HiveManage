/* eslint-disable @typescript-eslint/no-unused-vars */
import { faker } from '@faker-js/faker';

import log from '../lib/logger';
import { db, pool } from './pool';
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { StorageService } from '../lib/storage.service';
import { hashPassword } from '../lib/password';
import * as fs from 'fs';
import * as path from 'path';
import mime from 'mime';
import { SchemaType } from './schema/type';
import { customer } from './schema/customer';
import {
  position,
  employee,
  roles,
  department,
  designation,
  employeeRoles,
  personalInformation,
  employmentInformation,
  employeeLocation,
  users,
} from './schema/ems';

import {
  service_Type,
  ticketType,
  service,
  assignedEmployees,
} from './schema/services';
import {
  category,
  supplier,
  location,
  order,
  orderProduct,
  product,
  productLocationStock,
} from './schema/ims';
import { payment } from './schema/payment';
import { joborder } from './schema/services/schema/service/joborder.schema';
import { ProductService } from '../src/api/ims/product/product.service';
import { SalesService } from '../src/api/sales/sales/sales.service';
import { eq } from 'drizzle-orm';

const DEFAULT_SEED_PASSWORD = '123456789';
const storageService = StorageService.getInstance();

const samplePosters = fs
  .readdirSync(path.resolve(__dirname, './seed-file'))
  .map((file) => {
    const filePath = path.resolve(__dirname, './seed-file', file);

    const fileStat = fs.statSync(filePath);

    return {
      fieldname: 'employee_profile_link',
      originalname: file,
      encoding: '7bit',
      mimetype: mime.lookup(filePath) || 'image/jpeg',
      size: fileStat.size,
      destination: path.resolve(__dirname, './seed_files'),
      filename: file,
      path: filePath,
      buffer: fs.readFileSync(filePath),
    };
  });
// ===================== EMPLOYEE BASE =========================

async function seedEmployees(db: PostgresJsDatabase<SchemaType>) {
  const employees = [
    {
      position_id: 1,
      firstname: 'Miguel',
      middlename: 'Santos',
      lastname: 'Reyes',
      email: 'admin@example.com',
    },
    {
      position_id: 2,
      firstname: 'Diego',
      middlename: 'Ramos',
      lastname: 'Cruz',
      email: 'tech@example.com',
    },
    {
      position_id: 3,
      firstname: 'Isabella',
      middlename: 'Marie',
      lastname: 'Torres',
      email: 'sales@example.com',
    },
  ];
  const employeesWithProfileLinks = await Promise.all(
    employees.map(async (data) => {
      // Select a random file from samplePosters
      const randomFile =
        samplePosters[Math.floor(Math.random() * samplePosters.length)];

      // Upload image and set the file URL
      const fileUrl = await storageService.uploadImage(
        randomFile as Express.Multer.File,
      );

      return {
        ...data,
        profile_link: fileUrl,
      };
    }),
  );
  await db.insert(employee).values(employeesWithProfileLinks);
}

async function seedEmployeesAccount(db: PostgresJsDatabase<SchemaType>) {
  const employeeIDs = await db.select().from(employee);
  const employeeroleIDs = await db.select().from(roles);
  const password_hash = await hashPassword(DEFAULT_SEED_PASSWORD);

  const accounts = await Promise.all(
    employeeIDs.map(async (emp) => {
      const [newUser] = await db
        .insert(users)
        .values({ email: emp.email, password_hash })
        .returning({ user_id: users.user_id });

      // The sample employees' emails (admin@/tech@/sales@) are the intended
      // role — assigning randomly would let admin@example.com log in as
      // Sales, breaking the whole point of the seeded demo accounts.
      const emailRolePrefix = emp.email?.split('@')[0];
      const matchedRole = employeeroleIDs.find(
        (r) => r.name?.toLowerCase() === emailRolePrefix?.toLowerCase(),
      );

      return {
        employee_id: emp.employee_id,
        role_id: (matchedRole ?? faker.helpers.arrayElement(employeeroleIDs))
          .role_id,
        user_id: newUser.user_id,
        status: 'Offline',
      };
    }),
  );

  await db.insert(employeeRoles).values(accounts);
}

export async function seedEmployeesRole(
  db: PostgresJsDatabase<SchemaType>,
  employeesRole: { name: string }[] = [
    { name: 'Admin' },
    { name: 'Sales' },
    { name: 'Tech' },
  ],
) {
  await db.insert(roles).values(employeesRole);
}

async function seedEmployeePosition(db: PostgresJsDatabase<SchemaType>) {
  const employeePosition = [
    { name: 'Admin' },
    { name: 'Technician' },
    { name: 'Sales' },
  ];

  await db.insert(position).values(employeePosition);
}

async function seedPersonalInformation(db: PostgresJsDatabase<SchemaType>) {
  const employeeIDs = await db.select().from(employee);

  const personalInfoRecords = [
    {
      employee_id: faker.helpers.arrayElement(employeeIDs).employee_id,
      birthday: faker.date
        .birthdate({ min: 18, max: 65, mode: 'age' })
        .toISOString()
        .split('T')[0],
      sex: faker.person.gender(),
      phone: faker.phone.number(),
      address_line: faker.phone.number(),
      postal_code: faker.location.zipCode(),
      emergency_contact_name: faker.person.firstName(),
      emergency_contact_phone: faker.phone.number(),
      emergency_contact_relationship: faker.person.fullName(),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      employee_id: faker.helpers.arrayElement(employeeIDs).employee_id,
      birthday: faker.date
        .birthdate({ min: 18, max: 65, mode: 'age' })
        .toISOString()
        .split('T')[0],
      sex: faker.person.gender(),
      phone: faker.phone.number(),
      address_line: faker.phone.number(),
      postal_code: faker.location.zipCode(),
      emergency_contact_name: faker.person.firstName(),
      emergency_contact_phone: faker.phone.number(),
      emergency_contact_relationship: faker.person.fullName(),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      employee_id: faker.helpers.arrayElement(employeeIDs).employee_id,
      birthday: faker.date
        .birthdate({ min: 18, max: 65, mode: 'age' })
        .toISOString()
        .split('T')[0],
      sex: faker.person.gender(),
      phone: faker.phone.number(),
      address_line: faker.phone.number(),
      postal_code: faker.location.zipCode(),
      emergency_contact_name: faker.person.firstName(),
      emergency_contact_phone: faker.phone.number(),
      emergency_contact_relationship: faker.person.fullName(),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      employee_id: faker.helpers.arrayElement(employeeIDs).employee_id,
      birthday: faker.date
        .birthdate({ min: 18, max: 65, mode: 'age' })
        .toISOString()
        .split('T')[0],
      sex: faker.person.gender(),
      phone: faker.phone.number(),
      address_line: faker.phone.number(),
      postal_code: faker.location.zipCode(),
      emergency_contact_name: faker.person.firstName(),
      emergency_contact_phone: faker.phone.number(),
      emergency_contact_relationship: faker.person.fullName(),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      employee_id: faker.helpers.arrayElement(employeeIDs).employee_id,
      birthday: faker.date
        .birthdate({ min: 18, max: 65, mode: 'age' })
        .toISOString()
        .split('T')[0], // Convert Date to string
      sex: faker.person.gender(),
      phone: faker.phone.number(),
      address_line: faker.phone.number(),
      postal_code: faker.location.zipCode(),
      emergency_contact_name: faker.person.firstName(),
      emergency_contact_phone: faker.phone.number(),
      emergency_contact_relationship: faker.person.fullName(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
  ];
  await db.insert(personalInformation).values(personalInfoRecords);
  log.info('Personal Information records seeded successfully.');
}

async function seedEmploymentInformation(db: PostgresJsDatabase<SchemaType>) {
  const employees = await db.select().from(employee);
  const departments = await db.select().from(department);
  const designations = await db.select().from(designation);

  const employmentRecords = employees.map((emp) => ({
    employee_id: emp.employee_id,
    hireDate: faker.date.past({ years: 3 }).toISOString().split('T')[0],
    department_id: faker.helpers.arrayElement(departments).department_id,
    designation_id: faker.helpers.arrayElement(designations).designation_id,
    employee_type: faker.helpers.arrayElement([
      'Regular',
      'Probationary',
      'Contractual',
    ]),
    employee_status: 'Active',
  }));

  await db.insert(employmentInformation).values(employmentRecords);
  log.info('Employment Information records seeded successfully.');
}

// Locks Sales/Tech to specific location(s); Admin bypasses this restriction
// entirely so no assignment is needed for it (see lib/locationAccess.ts).
async function seedEmployeeLocations(db: PostgresJsDatabase<SchemaType>) {
  const employeeAccounts = await db
    .select()
    .from(employeeRoles)
    .leftJoin(employee, eq(employee.employee_id, employeeRoles.employee_id))
    .leftJoin(roles, eq(roles.role_id, employeeRoles.role_id));
  const locations = await db.select().from(location);
  if (locations.length === 0) return;

  const links: { employee_id: number; location_id: number }[] = [];
  for (const row of employeeAccounts) {
    if (!row.employee || row.roles?.name === 'Admin') continue;
    if (row.roles?.name === 'Sales') {
      // Demonstrates multi-location support
      for (const loc of locations) {
        links.push({
          employee_id: row.employee.employee_id,
          location_id: loc.location_id,
        });
      }
    } else {
      links.push({
        employee_id: row.employee.employee_id,
        location_id: locations[0].location_id,
      });
    }
    await db
      .update(employee)
      .set({ location_id: locations[0].location_id })
      .where(eq(employee.employee_id, row.employee.employee_id));
  }

  if (links.length > 0) {
    await db.insert(employeeLocation).values(links);
  }
  log.info('Employee location assignments seeded successfully.');
}

async function seedDepartments(db: PostgresJsDatabase<SchemaType>) {
  const departmentStatuses: ('Active' | 'Inactive')[] = ['Active', 'Inactive'];
  const departments = [
    {
      name: 'Technical Support',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'Maintenance and Repair',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'Field Service',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'IT Support',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'Production/Operations ',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'Retail Sales',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'Sales Support',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
    {
      name: 'Inside Sales',
      status: faker.helpers.arrayElement(departmentStatuses),
    },
  ];

  await db.insert(department).values(departments);
  log.info('Department records seeded successfully.');
}

async function seedDesignations(db: PostgresJsDatabase<SchemaType>) {
  const designationStatuses: ('Active' | 'Inactive')[] = ['Active', 'Inactive'];

  const designations = [
    {
      title: 'Software Engineer',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Project Manager',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Product Designer',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Data Analyst',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'System Administrator',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Marketing Specialist',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Sales Associate',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Human Resources Manager',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Customer Support Specialist',
      status: faker.helpers.arrayElement(designationStatuses),
    },
    {
      title: 'Financial Analyst',
      status: faker.helpers.arrayElement(designationStatuses),
    },
  ];

  await db.insert(designation).values(designations);
  log.info('Designations records seeded successfully.');
}

async function seedCustomer(db: PostgresJsDatabase<SchemaType>) {
  const status = [
    'Active',
    'Inactive',
    'Pending',
    'Suspended',
    'Banned',
    'VIP',
    'Delinquent',
    'Prospect',
  ] as const;

  const customerRecords = [
    {
      firstname: 'John',
      middlename: 'Michael',
      lastname: 'Doe',
      contact_phone: '09123456789',
      socials: [
        { platform: 'Facebook', url: 'https://facebook.com/johndoe' },
        { platform: 'Instagram', url: 'https://instagram.com/johndoe' },
      ],
      address_line: '123 Elm Street',
      barangay: 'Central',
      province: 'Metro Manila',
      email: 'johndoe@example.com',
      standing: faker.helpers.arrayElement(status),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      firstname: 'Jane',
      middlename: 'Anne',
      lastname: 'Smith',
      contact_phone: '09876543210',
      socials: [{ platform: 'Twitter', url: 'https://twitter.com/janesmith' }],
      address_line: '456 Oak Avenue',
      barangay: 'Eastside',
      province: 'Cebu',
      email: 'janesmith@example.com',
      standing: faker.helpers.arrayElement(status),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      firstname: 'Alice',
      middlename: 'Marie',
      lastname: 'Johnson',
      contact_phone: '09123456701',
      socials: [
        { platform: 'LinkedIn', url: 'https://linkedin.com/in/alicejohnson' },
      ],
      address_line: '789 Pine Road',
      barangay: 'Northside',
      province: 'Davao',
      email: 'alicejohnson@example.com',
      standing: faker.helpers.arrayElement(status),
      created_at: new Date(),
      last_updated: new Date(),
    },
    // Add more customers here to reach 70 entries
    {
      firstname: 'Bob',
      middlename: 'David',
      lastname: 'Williams',
      contact_phone: '09223334455',
      socials: [
        { platform: 'YouTube', url: 'https://youtube.com/bobwilliams' },
      ],
      address_line: '321 Maple Street',
      barangay: 'Southside',
      province: 'Quezon City',
      email: 'bobwilliams@example.com',
      standing: faker.helpers.arrayElement(status),
      created_at: new Date(),
      last_updated: new Date(),
    },
    {
      firstname: 'Charlie',
      middlename: 'Ethan',
      lastname: 'Brown',
      contact_phone: '09334445566',
      socials: [
        { platform: 'TikTok', url: 'https://tiktok.com/@charliebrown' },
      ],
      address_line: '654 Spruce Drive',
      barangay: 'Westside',
      province: 'Manila',
      email: 'charliebrown@example.com',
      standing: faker.helpers.arrayElement(status),
      created_at: new Date(),
      last_updated: new Date(),
    },
  ];

  // Insert customer records into the database
  await db.insert(customer).values(customerRecords);
  log.info('Customer records seeded successfully');
}
async function seedTicketType(db: PostgresJsDatabase<SchemaType>) {
  const tickettypeRecords = [
    {
      name: 'Product Quality Issue',
      description:
        'Remarks related to product quality concerns, including defects and damages.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Customer Service Feedback',
      description:
        'Comments and feedback regarding customer service experiences.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Shipping Delay',
      description: 'Remarks concerning delays in shipping and delivery times.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Order Inaccuracy',
      description:
        'Issues reported when an order does not match what was received.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Return Process Feedback',
      description:
        'Feedback regarding the return process and related customer experiences.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Missing Items',
      description:
        'Remarks about items that were expected but not included in the order.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Product Recommendation',
      description:
        'Remarks regarding suggestions for product improvements or alternatives.',
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
  ];

  await db.insert(ticketType).values(tickettypeRecords);
  log.info('Ticket types seeded successfully.');
}

async function seedCategory(db: PostgresJsDatabase<SchemaType>) {
  const categoryRecords = [
    {
      name: 'Accessories',
      content: faker.lorem.sentence(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Components',
      content: faker.lorem.sentence(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Networking',
      content: faker.lorem.sentence(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Peripherals',
      content: faker.lorem.sentence(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Storage',
      content: faker.lorem.sentence(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
    {
      name: 'Electronics',
      content: faker.lorem.sentence(),
      created_at: faker.date.recent(),
      last_updated: faker.date.recent(),
    },
  ];

  await db.insert(category).values(categoryRecords);
  log.info('Category records seeded successfully');
}

async function seedSupplier(db: PostgresJsDatabase<SchemaType>) {
  const relationships = [
    'manufacturer',
    'distributor',
    'wholesaler',
    'vendor',
    'authorized dealer',
    'OEM (Original Equipment Manufacturer)',
    'peripheral supplier',
    'component reseller',
    'refurbished parts supplier',
    'specialized parts supplier',
    'network hardware supplier',
    'value-added reseller',
    'accessories supplier',
    'logistics partner',
  ] as const;
  const supplierStatuses = [
    'Unavailable',
    'Available',
    'Discontinued',
  ] as const;

  const supplierRecords = [
    {
      name: 'ABC Computer Supplies',
      contact_number: '123-456-7890',
      remarks: 'Reliable supplier for all computer components.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-01'),
      last_updated: new Date('2023-03-01'),
    },
    {
      name: 'XYZ Electronics',
      contact_number: '987-654-3210',
      remarks: 'Specializes in high-performance gaming hardware.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-02-01'),
      last_updated: new Date('2023-03-15'),
    },
    {
      name: 'Tech Wholesalers Inc.',
      contact_number: '555-123-4567',
      remarks: 'Offers bulk discounts on all products.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-15'),
      last_updated: new Date('2023-03-10'),
    },
    {
      name: 'Gadget Hub',
      contact_number: '555-987-6543',
      remarks: 'New supplier focused on innovative tech solutions.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-02-10'),
      last_updated: new Date('2023-03-20'),
    },
    {
      name: 'CompTech Solutions',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
    {
      name: 'Raqui Technology Solutions',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
    {
      name: 'Aj Powerhouse Solutions',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
    {
      name: 'Shaheen Computer Solutions',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
    {
      name: 'Christian Computer World',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
    {
      name: 'Paps Parts Supply',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
    {
      name: 'Reyminator Computer Paradise',
      contact_number: '555-456-7890',
      remarks: 'Provides a wide range of computer parts and accessories.',
      relationship: faker.helpers.arrayElement(relationships),
      status: faker.helpers.arrayElement(supplierStatuses),
      created_at: new Date('2023-01-05'),
      last_updated: new Date('2023-03-05'),
    },
  ];

  await db.insert(supplier).values(supplierRecords);

  log.info('Supplier records seeded successfully');
}

async function seedLocation(db: PostgresJsDatabase<SchemaType>) {
  const locationRecords = [
    { name: 'Main Branch' },
    { name: 'Warehouse Annex' },
  ];

  await db.insert(location).values(locationRecords);
  log.info('Location records seeded successfully');
}

async function seedServiceType(db: PostgresJsDatabase<SchemaType>) {
  const typesRecords = [
    {
      name: 'Repair',
      description:
        'A service for diagnosing and repairing customer-owned equipment or items.',
      duration: '3-5 days',
      is_active: true,
      customizable_fee: 1500,
    },
    {
      name: 'Cleaning',
      description:
        'A service for cleaning internal or external parts of devices, tools, or machinery.',
      duration: '1 day',
      is_active: true,
      customizable_fee: 500,
    },
    {
      name: 'Replacement',
      description:
        'A service for replacing defective or outdated components with new items.',
      duration: '2-3 days',
      is_active: true,
      customizable_fee: 1000,
    },
    {
      name: 'Build',
      description:
        'A custom assembly service where new systems or machines are built from parts.',
      duration: '5-7 days',
      is_active: true,
      customizable_fee: 2500,
    },
    {
      name: 'Upgrade',
      description:
        'Enhancement service for upgrading system specs or components.',
      duration: '1-3 days',
      is_active: true,
      customizable_fee: 1200,
    },
    {
      name: 'Rent',
      description:
        'A temporary service allowing customers to borrow company-owned items.',
      duration: '7 days',
      is_active: true,
      customizable_fee: 0,
    },
    {
      name: 'Reserve',
      description:
        'Reservation service for booking specific items or slots for future use.',
      duration: '1 day',
      is_active: true,
      customizable_fee: 0,
    },
  ];
  await db.insert(service_Type).values(typesRecords);
}

async function seedProducts(db: PostgresJsDatabase<SchemaType>) {
  const productService = new ProductService(db);
  const categories = await db.select().from(category);
  const admin = (
    await db.select().from(employee).where(eq(employee.email, 'admin@example.com'))
  )[0];

  const productDefs = [
    { name: 'Wireless Mouse', category: 'Peripherals', price: 799, qty: 120 },
    { name: 'Mechanical Keyboard', category: 'Peripherals', price: 2499, qty: 60 },
    { name: 'USB-C Hub', category: 'Accessories', price: 1299, qty: 80 },
    { name: '27" Monitor', category: 'Peripherals', price: 8999, qty: 25 },
    { name: 'Gigabit Router', category: 'Networking', price: 3499, qty: 40 },
    { name: 'Network Switch 8-Port', category: 'Networking', price: 2199, qty: 30 },
    { name: '1TB SSD', category: 'Storage', price: 3999, qty: 70 },
    { name: '2TB External HDD', category: 'Storage', price: 4499, qty: 35 },
    { name: '16GB RAM Module', category: 'Components', price: 2799, qty: 90 },
    { name: 'Graphics Card RTX 4060', category: 'Components', price: 24999, qty: 12 },
    { name: 'Power Supply 650W', category: 'Components', price: 3299, qty: 45 },
    { name: 'Laptop Cooling Pad', category: 'Accessories', price: 899, qty: 55 },
    { name: 'Webcam 1080p', category: 'Electronics', price: 1599, qty: 65 },
    { name: 'Bluetooth Speaker', category: 'Electronics', price: 1899, qty: 50 },
  ];

  const createdProducts: {product_id: number}[] = [];
  for (const def of productDefs) {
    const cat = categories.find((c) => c.name === def.category);
    await productService.createProduct(
      {
        name: def.name,
        is_serialize: false,
        status: 'Available',
        product_categories: cat ? [{ category_id: cat.category_id }] : undefined,
        product_details: {
          description: `${def.name} — sourced for retail and service use.`,
          color: faker.helpers.arrayElement(['Black', 'White', 'Silver', 'Grey']),
          size: 'Standard',
        },
        selling_price: def.price,
        total_quantity: def.qty,
        sale_quantity: def.qty,
        sold_quantity: faker.number.int({ min: 0, max: Math.floor(def.qty / 3) }),
        user: admin.employee_id,
      },
      undefined,
    );
  }

  const allProducts = await db.select().from(product);
  const allLocations = await db.select().from(location);
  for (const prod of allProducts) {
    const def = productDefs.find((d) => d.name === prod.name);
    if (!def || allLocations.length === 0) continue;
    const perLocation = Math.floor(def.qty / allLocations.length);
    for (const loc of allLocations) {
      await db
        .update(productLocationStock)
        .set({ total_quantity: perLocation, sale_quantity: perLocation })
        .where(eq(productLocationStock.product_id, prod.product_id));
    }
  }
  log.info('Product records seeded successfully.');
}

async function seedOrders(db: PostgresJsDatabase<SchemaType>) {
  const suppliers = await db.select().from(supplier);
  const products = await db.select().from(product);
  if (suppliers.length === 0 || products.length === 0) return;

  const statuses = [
    'Draft',
    'Finalized',
    'Awaiting Arrival',
    'Fulfilled',
  ] as const;

  for (let i = 0; i < 8; i++) {
    const status = faker.helpers.arrayElement(statuses);
    const [newOrder] = await db
      .insert(order)
      .values({
        supplier_id: faker.helpers.arrayElement(suppliers).supplier_id,
        notes: faker.lorem.sentence(),
        expected_arrival: faker.date.soon({ days: 14 }),
        order_status: status,
        order_payment_status: faker.helpers.arrayElement([
          'Pending',
          'Partially Paid',
          'Paid',
        ]),
        order_payment_method: 'Cash',
      })
      .returning({ order_id: order.order_id });

    const orderedProducts = faker.helpers.arrayElements(products, {
      min: 2,
      max: 4,
    });
    for (const prod of orderedProducts) {
      const qty = faker.number.int({ min: 5, max: 50 });
      await db.insert(orderProduct).values({
        order_id: newOrder.order_id,
        product_id: prod.product_id,
        total_quantity: qty,
        ordered_quantity: qty,
        delivered_quantity: status === 'Fulfilled' ? qty : 0,
        unit_price: prod.selling_price ?? '0',
        status: status === 'Fulfilled' ? 'Stocked' : 'Draft',
      });
    }
  }
  log.info('Order records seeded successfully.');
}

async function seedSales(db: PostgresJsDatabase<SchemaType>) {
  const salesService = new SalesService(db);
  const products = await db.select().from(product);
  const customers = await db.select().from(customer);
  const salesEmployee = (
    await db.select().from(employee).where(eq(employee.email, 'sales@example.com'))
  )[0];
  if (products.length === 0 || !salesEmployee) return;

  for (let i = 0; i < 20; i++) {
    const items = faker.helpers.arrayElements(products, { min: 1, max: 3 });
    // Always attach a real customer — passing `undefined` here makes
    // SalesService.createSales insert a blank walk-in customer row, which
    // would litter the customer list with empty entries.
    const soldCustomer = faker.helpers.arrayElement(customers);

    const salesItems = items.map((prod) => ({
      is_serialize: false,
      quantity: faker.number.int({ min: 1, max: 3 }),
      sold_price: prod.selling_price ?? '0',
      data: {
        product_id: prod.product_id,
        name: prod.name ?? '',
        is_serialize: false,
        status: 'Available' as const,
      },
    }));
    const total = salesItems.reduce(
      (sum, item) => sum + Number(item.sold_price) * item.quantity,
      0,
    );

    await salesService.createSales({
      handled_by: salesEmployee.employee_id,
      status: 'Completed',
      salesItems,
      customer: { customer_id: soldCustomer.customer_id },
      payment: {
        amount: total,
        paid_amount: total,
        payment_method: faker.helpers.arrayElement([
          'Cash',
          'Card',
          'Online Payment',
        ]),
        payment_type: 'Sales',
      },
    });
  }
  log.info('Sales records seeded successfully.');
}

async function seedPayments(db: PostgresJsDatabase<SchemaType>) {
  const paymentMethods = ['Cash', 'Card', 'Online Payment'] as const;
  const paymentTypes = ['Service', 'Sales'] as const;
  const paymentsToInsert = [];

  for (let i = 0; i < 30; i++) {
    const totalPrice = faker.number.float({
      min: 500,
      max: 10000,
      multipleOf: 0.01,
    });

    const discount = faker.number.int({ min: 0, max: 1000 });
    const vatAmount = parseFloat((totalPrice * 0.12).toFixed(2));

    let baseAmount = totalPrice - discount + vatAmount;
    if (baseAmount < 200) baseAmount = 200; // ensure a valid range

    const shouldPayFull = faker.datatype.boolean();
    const paidAmount = shouldPayFull
      ? baseAmount
      : faker.number.float({
          min: 100,
          max: baseAmount - 100,
          multipleOf: 0.01,
        });

    const changeAmount =
      paidAmount > baseAmount
        ? parseFloat((paidAmount - baseAmount).toFixed(2))
        : 0;

    const paymentDate = faker.date.between({
      from: '2024-12-01',
      to: new Date(),
    });

    paymentsToInsert.push({
      amount: totalPrice,
      paid_amount: paidAmount,
      change_amount: changeAmount,
      vat_amount: vatAmount,
      discount_amount: discount,
      payment_date: paymentDate.toISOString(),
      payment_method: faker.helpers.arrayElement(paymentMethods),
      payment_type: faker.helpers.arrayElement(paymentTypes),
      reference_number: faker.string.alphanumeric(10).toUpperCase(),
      created_at: paymentDate,
      last_updated: paymentDate,
      deleted_at: null,
    });
  }

  await db.insert(payment).values(paymentsToInsert);
  console.log('✅ Seeded 30 payments');
}
async function seedJoborders(db: PostgresJsDatabase<SchemaType>) {
  const jobOrdersToInsert = [];
  const customerIds = await db.select().from(customer);
  const paymentIds = await db.select().from(payment);
  const now = new Date();

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    // Mix of statuses so "open"/"completed" stats aren't stuck at zero —
    // today's are still in progress, yesterday's just completed, older
    // ones have already been turned over to the customer.
    const status =
      dayOffset === 0
        ? ('In Progress' as const)
        : dayOffset === 1
          ? ('Completed' as const)
          : ('Turned Over' as const);

    for (let i = 0; i < 2; i++) {
      const created_at = new Date(now);
      created_at.setDate(now.getDate() - dayOffset);
      created_at.setHours(9 + i * 4); // Different times in the day

      const expected_completion = new Date(created_at);
      expected_completion.setDate(expected_completion.getDate() + 2);

      const completed_at =
        status === 'In Progress' ? null : new Date(expected_completion);
      const turned_over_at =
        status === 'Turned Over' ? new Date(expected_completion) : null;
      if (turned_over_at) {
        turned_over_at.setDate(turned_over_at.getDate() + 1);
      }

      jobOrdersToInsert.push({
        joborder_uuid: faker.string.uuid(),
        customer_id: faker.helpers.arrayElement(customerIds).customer_id,
        payment_id: faker.helpers.arrayElement(paymentIds).payment_id,
        status,
        created_at,
        expected_completion_date: expected_completion,
        completed_at,
        turned_over_at,
        last_updated: turned_over_at ?? completed_at ?? created_at,
        deleted_at: null,
      });
    }
  }

  return db.insert(joborder).values(jobOrdersToInsert).returning();
}

// Assigns every seeded job order to a service handled by the Tech employee,
// so /api/v1/sms/joborder?assignee_id= (Tech dashboard) has data to show.
async function seedServicesForJoborders(
  db: PostgresJsDatabase<SchemaType>,
  joborders: {joborder_id: number; status: string | null}[],
) {
  const techEmployee = (
    await db.select().from(employee).where(eq(employee.email, 'tech@example.com'))
  )[0];
  const serviceTypes = await db.select().from(service_Type);
  if (!techEmployee || serviceTypes.length === 0) return;

  const deviceTypes = ['Laptop', 'Desktop PC', 'Printer', 'Router', 'Monitor'];
  const issues = [
    'Not powering on',
    'Overheating during use',
    'Slow performance, needs cleanup',
    'Screen flickering intermittently',
    'Unusual noise from fan',
  ];

  for (const jo of joborders) {
    const serviceStatus =
      jo.status === 'In Progress'
        ? ('In Progress' as const)
        : jo.status === 'Cancelled'
          ? ('Cancelled' as const)
          : ('Completed' as const);
    const fee = faker.number.int({ min: 500, max: 3000 });

    const [newService] = await db
      .insert(service)
      .values({
        service_type_id: faker.helpers.arrayElement(serviceTypes)
          .service_type_id,
        joborder_id: jo.joborder_id,
        uuid: faker.string.uuid(),
        fee,
        service_status: serviceStatus,
        total_cost_price: fee,
        device_type: faker.helpers.arrayElement(deviceTypes),
        issue_description: faker.helpers.arrayElement(issues),
      })
      .returning({ service_id: service.service_id });

    await db.insert(assignedEmployees).values({
      service_id: newService.service_id,
      employee_id: techEmployee.employee_id,
      is_leader: true,
    });
  }
  log.info('Service + assigned-employee records seeded for job orders.');
}

async function main() {
  try {
    // Employee Data
    await seedDepartments(db);
    await seedDesignations(db);
    await seedEmployeePosition(db);
    await seedEmployeesRole(db);
    await seedEmployees(db);
    await seedEmployeesAccount(db);
    await seedPersonalInformation(db);
    await seedEmploymentInformation(db);

    // Inventory
    await seedCategory(db);
    await seedSupplier(db);
    await seedLocation(db);
    await seedEmployeeLocations(db);

    await seedTicketType(db);
    await seedServiceType(db);
    // Participants
    await seedCustomer(db);

    await seedProducts(db);
    await seedOrders(db);
    await seedPayments(db);
    await seedSales(db);
    const seededJoborders = await seedJoborders(db);
    await seedServicesForJoborders(db, seededJoborders);
  } catch (error) {
    console.error('Error during seeding:', error);
  } finally {
    await pool.end();
  }
  log.info('Generating Dummy Data Completed');
}

if (require.main === module) {
  main().catch((error) => {
    log.error('An unexpected error occurred:', error);
    process.exit(1);
  });
}

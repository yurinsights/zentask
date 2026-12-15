import { sql } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  text,
  boolean,
  timestamp,
  integer,
  uniqueIndex,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";

export const ticketStatusEnum = pgEnum("ticket_status", [
  "OPEN",
  "IN_PROGRESS",
  "DONE",
]);

export const ticketPriorityEnum = pgEnum("ticket_priority", [
  "low",
  "medium",
  "high",
]);

export const companyTable = pgTable(
  "company",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    imageUrl: text("image_url"),
    isActive: boolean("is_active").notNull().default(true),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    slugIdx: uniqueIndex("company_slug_unique").on(t.slug),
  })
);

export const sectorTable = pgTable(
  "sector",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    companyId: text("company_id")
      .notNull()
      .references(() => companyTable.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    companyNameIdx: uniqueIndex("sector_company_name_unique").on(
      t.companyId,
      sql`lower(${t.name})`
    ),
  })
);

export const roleTable = pgTable(
  "role",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    nameIdx: uniqueIndex("role_name_unique").on(t.name),
  })
);

export const permissionTable = pgTable(
  "permission",
  {
    id: text("id").primaryKey(),
    key: text("key").notNull(),
  },
  (t) => ({
    keyIdx: uniqueIndex("permission_key_unique").on(t.key),
  })
);

export const rolePermissionTable = pgTable(
  "role_permission",
  {
    roleId: text("role_id")
      .notNull()
      .references(() => roleTable.id, { onDelete: "cascade" }),
    permissionId: text("permission_id")
      .notNull()
      .references(() => permissionTable.id, { onDelete: "cascade" }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.roleId, t.permissionId] }),
  })
);

export const jobRoleTable = pgTable(
  "job_role",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    companyId: text("company_id")
      .notNull()
      .references(() => companyTable.id, { onDelete: "restrict" }),
  },
  (t) => ({
    nameIdx: uniqueIndex("job_role_company_name_unique").on(
      t.companyId,
      sql`lower(${t.name})`
    ),
  })
);

export const userTable = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    companyId: text("company_id")
      .notNull()
      .references(() => companyTable.id, { onDelete: "restrict" }),
    sectorId: text("sector_id").references(() => sectorTable.id, {
      onDelete: "set null",
    }),
    roleId: text("role_id")
      .notNull()
      .references(() => roleTable.id, { onDelete: "restrict" }),
    jobRoleId: text("job_role_id")
      .notNull()
      .references(() => jobRoleTable.id, { onDelete: "restrict" }),

    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    emailIdx: uniqueIndex("user_email_unique").on(t.email),
    companyCreatedIdx: index("user_company_created_idx").on(
      t.companyId,
      t.createdAt
    ),
    companyRoleActiveIdx: index("user_company_role_active_idx").on(
      t.companyId,
      t.roleId,
      t.isActive
    ),
    sectorActiveIdx: index("user_sector_active_idx").on(
      t.sectorId,
      t.isActive
    ),
  })
);

export const inviteTable = pgTable(
  "invite",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    companyId: text("company_id")
      .notNull()
      .references(() => companyTable.id, { onDelete: "cascade" }),
    roleId: text("role_id")
      .notNull()
      .references(() => roleTable.id, { onDelete: "restrict" }),
    jobRoleId: text("job_role_id")
      .notNull()
      .references(() => jobRoleTable.id, { onDelete: "restrict" }),
    sectorId: text("sector_id").references(() => sectorTable.id, {
      onDelete: "set null",
    }),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    acceptedAt: timestamp("accepted_at"),
    cancelledAt: timestamp("cancelled_at"),
    deliveryStatus: text("delivery_status", {
      enum: ["pending", "sent", "rejected", "unknown"],
    }).notNull().default("unknown"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    tokenIdx: uniqueIndex("invite_token_unique").on(t.token),
    pendingIdx: uniqueIndex("invite_pending_email_unique")
      .on(t.companyId, sql`lower(btrim(${t.email}))`)
      .where(sql`${t.acceptedAt} is null and ${t.cancelledAt} is null`),
    companyIdx: index("invite_company_idx").on(t.companyId),
    emailIdx: index("invite_email_idx").on(t.email),
  })
);

export const companyTicketCounterTable = pgTable("company_ticket_counter", {
  companyId: text("company_id")
    .primaryKey()
    .references(() => companyTable.id, { onDelete: "cascade" }),
  lastSeq: integer("last_seq").notNull().default(0),
});

export const ticketTable = pgTable(
  "ticket",
  {
    id: text("id").primaryKey(),
    ticketNumber: text("ticket_number"),
    version: integer("version").notNull().default(1),
    title: text("title").notNull(),
    description: text("description").notNull(),
    status: ticketStatusEnum("status").notNull(),
    priority: ticketPriorityEnum("priority").notNull(),

    companyId: text("company_id")
      .notNull()
      .references(() => companyTable.id, { onDelete: "restrict" }),
    sectorId: text("sector_id")
      .notNull()
      .references(() => sectorTable.id, { onDelete: "restrict" }),
    createdById: text("created_by_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "restrict" }),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at"),
    finishedAt: timestamp("finished_at"),
  },
  (t) => ({
    companyNumberIdx: uniqueIndex("ticket_company_number_unique").on(
      t.companyId,
      t.ticketNumber
    ),
    companyCreatedIdx: index("ticket_company_created_idx").on(
      t.companyId,
      t.createdAt
    ),
    companyStatusCreatedIdx: index("ticket_company_status_created_idx").on(
      t.companyId,
      t.status,
      t.createdAt
    ),
    companyCreatedByCreatedIdx: index(
      "ticket_company_created_by_created_idx"
    ).on(t.companyId, t.createdById, t.createdAt),
    companySectorIdx: index("ticket_company_sector_idx").on(
      t.companyId,
      t.sectorId
    ),
    companyFinishedIdx: index("ticket_company_finished_idx").on(
      t.companyId,
      t.finishedAt
    ),
  })
);

export const ticketAssignmentTable = pgTable(
  "ticket_assignment",
  {
    id: text("id").primaryKey(),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => ticketTable.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  },
  (t) => ({
    uniqueIdx: uniqueIndex("ticket_user_unique").on(t.ticketId, t.userId),
    userIdx: index("ticket_assignment_user_idx").on(t.userId),
  })
);

export const sessionTable = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    tokenIdx: uniqueIndex("session_token_unique").on(t.token),
    userIdx: index("session_user_idx").on(t.userId),
  })
);

export const accountTable = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => userTable.id, { onDelete: "cascade" }),

    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index("account_user_idx").on(t.userId),
    providerAccountIdx: uniqueIndex("account_provider_unique").on(
      t.providerId,
      t.accountId
    ),
  })
);

export const verificationTable = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    identifierIdx: index("verification_identifier_idx").on(t.identifier),
  })
);

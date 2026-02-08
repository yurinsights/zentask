import {
  pgTable,
  text,
  boolean,
  timestamp,
  uniqueIndex,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";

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

export const sectorTable = pgTable("sector", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  companyId: text("company_id").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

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
    roleId: text("role_id").notNull(),
    permissionId: text("permission_id").notNull(),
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
    companyId: text("company_id").notNull(),
  },
  (t) => ({
    nameIdx: uniqueIndex("job_role_name_unique").on(t.name),
  })
);

export const userTable = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    companyId: text("company_id").notNull(),
    sectorId: text("sector_id"),
    roleId: text("role_id").notNull(),
    jobRoleId: text("job_role_id").notNull(),

    emailVerified: boolean("email_verified").notNull().default(false),
    image: text("image"),
    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => ({
    emailIdx: uniqueIndex("user_email_unique").on(t.email),
  })
);

export const inviteTable = pgTable(
  "invite",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    companyId: text("company_id").notNull(),
    roleId: text("role_id").notNull(),
    jobRoleId: text("job_role_id").notNull(),
    sectorId: text("sector_id"),
    token: text("token").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    acceptedAt: timestamp("accepted_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    tokenIdx: index("invite_token_idx").on(t.token),
    emailIdx: index("invite_email_idx").on(t.email),
  })
);

export const ticketTable = pgTable("ticket", {
  id: text("id").primaryKey(),
  ticketNumber: text("ticket_number").unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull(),
  priority: text("priority").notNull(),

  companyId: text("company_id").notNull(),
  sectorId: text("sector_id").notNull(),
  createdById: text("created_by_id").notNull(),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
  finishedAt: timestamp("finished_at"),
});

export const ticketAssignmentTable = pgTable(
  "ticket_assignment",
  {
    id: text("id").primaryKey(),
    ticketId: text("ticket_id").notNull(),
    userId: text("user_id").notNull(),
    assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  },
  (t) => ({
    uniqueIdx: uniqueIndex("ticket_user_unique").on(t.ticketId, t.userId),
  })
);

export const sessionTable = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull(),
    userId: text("user_id").notNull(),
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
    userId: text("user_id").notNull(),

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

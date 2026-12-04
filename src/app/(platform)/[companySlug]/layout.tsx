import { requireTenantUser } from "@/helpers/server/user/require-tenant-user";

export default async function CompanyLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ companySlug: string }>;
}>) {
  const { companySlug } = await params;
  await requireTenantUser(companySlug);

  return children;
}

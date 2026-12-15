export type PageParams = {
  searchParams: Promise<{ page?: string | string[] }>;
};

export function parsePageParam(value?: string | string[]) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return 1;
  const page = Number(value);
  return Number.isSafeInteger(page) ? page : 1;
}

export function pageWindow(requested: number, total: number, pageSize = 10) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page =
    Number.isSafeInteger(requested) && requested > 0
      ? Math.min(requested, pageCount)
      : 1;
  return { page, pageCount, pageSize, total, offset: (page - 1) * pageSize };
}

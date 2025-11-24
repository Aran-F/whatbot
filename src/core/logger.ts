const stamp = () => new Date().toISOString();

export const log = {
  info: (msg: string, meta?: unknown) =>
    console.log(`[${stamp()}] INFO ${msg}`, meta ?? ""),
  warn: (msg: string, meta?: unknown) =>
    console.log(`[${stamp()}] WARN ${msg}`, meta ?? ""),
  error: (msg: string, meta?: unknown) =>
    console.log(`[${stamp()}] ERROR ${msg}`, meta ?? ""),
};

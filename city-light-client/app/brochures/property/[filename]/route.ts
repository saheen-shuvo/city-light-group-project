import { serveMedia } from "@/lib/server-media-response";

export const runtime = "nodejs";

type Context = { params: Promise<{ filename: string }> };

const handle = (request: Request, { params }: Context) =>
  serveMedia("brochure", request, params);

export { handle as GET, handle as HEAD };

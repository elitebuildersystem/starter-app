// Elite Builders (added by rack init). Deploy with: supabase functions deploy rack
import { createHandler } from "./handler.ts";

Deno.serve(createHandler(Deno.env.toObject()));

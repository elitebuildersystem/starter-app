// Elite Builders (added by rack init). Connects the Apps menu to your server route.
// The page never holds a key: it sends the person's own Supabase session to the route.
import type { ReactNode } from "react";
import { RackProvider } from "@elitebuilders/react";
import { supabase } from "../lib/supabase";

const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL;
const ENDPOINT: string = import.meta.env.VITE_RACK_ENDPOINT ?? `${SUPABASE_URL}/functions/v1/rack`;

async function withSession(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(init?.headers);
  if (data.session) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  return fetch(input, { ...init, headers });
}

export function RackShell({
  children,
  app = null,
  onAppChange,
}: {
  children?: ReactNode;
  app?: string | null;
  onAppChange?(app: string | null): void;
}) {
  return (
    <RackProvider endpoint={ENDPOINT} fetch={withSession} initialApp={app} onAppChange={onAppChange}>
      {children}
    </RackProvider>
  );
}

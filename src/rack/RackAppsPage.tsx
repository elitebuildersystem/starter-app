// Elite Builders (added by rack init). The /apps page: the Apps menu, and the open app below it.
import { useNavigate, useParams } from "react-router-dom";
import { AppFrame, AppsMenu, WalletBadge } from "@elitebuilders/react";
import { RackShell } from "./RackShell";

export default function RackAppsPage() {
  const { app } = useParams();
  const navigate = useNavigate();
  return (
    <RackShell app={app ?? null} onAppChange={(next) => navigate(next ? `/apps/${next}` : "/apps")}>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <header style={{ display: "flex", gap: "1rem", alignItems: "center", padding: "0.5rem 1rem" }}>
          <AppsMenu />
          <WalletBadge />
        </header>
        <main style={{ flex: 1, minHeight: "70vh" }}>
          <AppFrame empty={<p style={{ padding: "1rem" }}>Choose an app above.</p>} />
        </main>
      </div>
    </RackShell>
  );
}

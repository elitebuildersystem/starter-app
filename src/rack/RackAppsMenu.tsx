// Elite Builders (added by rack init). The Apps menu, for your own header or sidebar:
//   <RackAppsMenu />
// Choosing an app opens it on the /apps page.
import { useNavigate } from "react-router-dom";
import { AppsMenu } from "@elitebuilders/react";
import { RackShell } from "./RackShell";

export function RackAppsMenu({ className }: { className?: string }) {
  const navigate = useNavigate();
  return (
    <RackShell>
      <AppsMenu className={className} onOpen={(a) => navigate(`/apps/${a.app}`)} />
    </RackShell>
  );
}

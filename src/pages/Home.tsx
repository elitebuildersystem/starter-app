import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function Home() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: 720, margin: "0 auto" }}>
      <h1>My App</h1>
      {email ? (
        <>
          <p>Signed in as {email}.</p>
          <p>
            <Link to="/apps">Open your apps</Link>
          </p>
          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate("/sign-in");
            }}
          >
            Sign out
          </button>
        </>
      ) : (
        <p>
          <Link to="/sign-in">Sign in</Link> to open your apps.
        </p>
      )}
    </div>
  );
}

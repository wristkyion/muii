import "../styles/tokens.css";
import "./assets/auth.css";
import { useApp } from "./AppState";
import { StartupAnimation } from "./StartupAnimation";
import { LoginScreen } from "./screens/LoginScreen";
import { NewUserScreen } from "./screens/NewUserScreen";
import { DevPanel } from "./DevPanel";
import { DevOverlay } from "./DevOverlay";
import Shell from "./Shell";

// Decides which screen to show: startup, new user, login, or the main shell
export function Root() {
  const { startupDone, finishStartup, profiles, activeProfile, addingUser } = useApp();

  let screen;
  if (!startupDone) {
    screen = <StartupAnimation onDone={finishStartup} />;
  } else if (profiles.length === 0 || addingUser) {
    // With no profiles, creating one is required. Otherwise Escape can cancel.
    screen = <NewUserScreen allowBack={profiles.length > 0} />;
  } else if (!activeProfile) {
    screen = <LoginScreen />;
  } else {
    screen = <Shell />;
  }

  return (
    <>
      {screen}
      <DevOverlay />
      <DevPanel />
    </>
  );
}
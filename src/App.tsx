import DesktopInterface from "./desktop/interface";
import BigPictureInterface from "./bigpicture/interface";

export default function App() {
  const mode = new URLSearchParams(window.location.search).get("mode");
  return mode === "bigpicture" ? <BigPictureInterface /> : <DesktopInterface />;
}
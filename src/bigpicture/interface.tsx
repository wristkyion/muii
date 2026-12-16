import { AppProvider } from "./AppState";
import { Root } from "./Root";

export default function BigPictureInterface() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  );
}
import { AppProvider } from "./AppState";
import { TextInputProvider } from "./TextInput";
import { Root } from "./Root";

export default function BigPictureInterface() {
  return (
    <AppProvider>
      <TextInputProvider>
        <Root />
      </TextInputProvider>
    </AppProvider>
  );
}
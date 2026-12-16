export type ControllerStyle = "xbox" | "ps5" | "nintendo";

export const controllerStyleList: { id: ControllerStyle; label: string }[] = [
  { id: "xbox", label: "Xbox" },
  { id: "ps5", label: "PS5" },
  { id: "nintendo", label: "Nintendo" },
];

// Footer labels for each style. "swapped" reverses the order of the hints (Nintendo).
export const buttonLabels: Record<
  ControllerStyle,
  { confirm: string; back: string; swapped: boolean }
> = {
  xbox: { confirm: "A", back: "B", swapped: false },
  ps5: { confirm: "✕", back: "○", swapped: false },
  nintendo: { confirm: "A", back: "B", swapped: true },
};

export function nextStyle(current: ControllerStyle): ControllerStyle {
  const i = controllerStyleList.findIndex((s) => s.id === current);
  return controllerStyleList[(i + 1) % controllerStyleList.length].id;
}
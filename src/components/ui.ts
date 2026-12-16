export function storeUrl(appid: number | null): string | null {
  return appid ? `https://store.steampowered.com/app/${appid}/` : null;
}
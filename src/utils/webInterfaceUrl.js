// Plugins implementing IWebInterface report the WebPath their files are served under, e.g. "/MyPlugin"
// A WebPath of "/" replaces ASF-ui itself, so there is nothing to link to
export default function webInterfaceUrl(plugin) {
  const webPath = (plugin.WebPath ?? '').replace(/^\/+|\/+$/g, '');
  if (!webPath) return null;

  // The trailing slash matters, otherwise ASF-ui's router handles the address instead of the plugin
  return `${window.__BASE_PATH__ ?? '/'}${webPath}/`;
}

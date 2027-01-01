import { onScopeDispose } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { basePath } from '@/utils/basePath';
import { notify } from '@/utils/notify';

/** Calls the function with every line ASF logs, until the component is closed. ASF starts with the latest ones. */
export default function useLiveLog(onLine: (line: string) => void) {
  const { password } = useAuthStore();

  const url = new URL(`${basePath}api/nlog`, window.location.href);
  url.protocol = url.protocol.replace('http', 'ws');
  // Browsers can't send headers with a WebSocket
  if (password) url.searchParams.set('password', password);

  const socket = new WebSocket(url);
  const controller = new AbortController();
  const { signal } = controller;

  socket.addEventListener('message', ({ data }) => onLine(JSON.parse(data).Result), { signal });
  socket.addEventListener('close', ({ code }) => {
    // See https://www.rfc-editor.org/rfc/rfc6455#section-11.7, 1006 means that the connection was lost
    if (code === 1006) console.error(`Websocket error! Error code: ${code}`);
    else if (code !== 1000) notify.error(`Websocket error! Error code: ${code}`);
  }, { signal });

  onScopeDispose(() => {
    controller.abort();
    socket.close();
  });
}

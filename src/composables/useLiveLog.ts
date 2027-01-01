import { onScopeDispose } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { basePath } from '@/utils/basePath';
import { notify } from '@/utils/notify';

/** Calls the function with the lines ASF logs, until the component is closed. ASF starts with the latest ones. */
export default function useLiveLog(onLines: (lines: string[]) => void) {
  const { password } = useAuthStore();

  const url = new URL(`${basePath}api/nlog`, window.location.href);
  url.protocol = url.protocol.replace('http', 'ws');
  // Browsers can't send headers with a WebSocket
  if (password) url.searchParams.set('password', password);

  const socket = new WebSocket(url);
  const controller = new AbortController();
  const { signal } = controller;

  // Every line is a message of its own. They are collected until the next frame, as updating the page for each of them
  // takes very long when ASF sends thousands of them at once.
  let pending: string[] = [];
  let frame = 0;

  function flush() {
    frame = 0;
    const lines = pending;
    pending = [];
    onLines(lines);
  }

  socket.addEventListener('message', ({ data }) => {
    pending.push(JSON.parse(data).Result);
    frame ||= requestAnimationFrame(flush);
  }, { signal });
  socket.addEventListener('close', ({ code }) => {
    // See https://www.rfc-editor.org/rfc/rfc6455#section-11.7, 1006 means that the connection was lost
    if (code === 1006) console.error(`Websocket error! Error code: ${code}`);
    else if (code !== 1000) notify.error(`Websocket error! Error code: ${code}`);
  }, { signal });

  onScopeDispose(() => {
    controller.abort();
    cancelAnimationFrame(frame);
    socket.close();
  });
}

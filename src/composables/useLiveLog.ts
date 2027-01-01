import { onScopeDispose } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { basePath } from '@/utils/basePath';
import { notify } from '@/utils/notify';

const maxDelay = 30_000;

/**
 * Calls the function with the lines ASF logs, until the component is closed.
 * ASF starts every connection with the latest lines. If the connection was lost, they replace those from before.
 */
export default function useLiveLog(onLines: (lines: string[], isReconnected: boolean) => void) {
  const auth = useAuthStore();
  const controller = new AbortController();
  const { signal } = controller;

  let socket: WebSocket;
  let timer = 0;
  let failures = 0;
  let isReconnected = false;

  // Every line is a message of its own. They are collected until the next frame, as updating the page for each of them
  // takes very long when ASF sends thousands of them at once.
  let pending: string[] = [];
  let frame = 0;

  function flush() {
    frame = 0;
    const lines = pending;
    pending = [];
    onLines(lines, isReconnected);
    isReconnected = false;
  }

  function onMessage({ data }: MessageEvent<string>) {
    failures = 0;
    pending.push(JSON.parse(data).Result);
    frame ||= requestAnimationFrame(flush);
  }

  function onClose({ code }: CloseEvent) {
    // See https://www.rfc-editor.org/rfc/rfc6455#section-11.7, 1006 means that the connection was lost
    if (code !== 1000 && code !== 1006 && !failures) notify.error(`Websocket error! Error code: ${code}`);
    reconnectLater();
  }

  function connect() {
    const url = new URL(`${basePath}api/nlog`, window.location.href);
    url.protocol = url.protocol.replace('http', 'ws');
    // Browsers can't send headers with a WebSocket
    if (auth.password) url.searchParams.set('password', auth.password);

    socket = new WebSocket(url);
    socket.addEventListener('message', onMessage, { signal });
    socket.addEventListener('close', onClose, { signal });
  }

  function reconnectLater() {
    timer = window.setTimeout(reconnect, Math.min(1000 * 2 ** failures, maxDelay));
    failures++;
  }

  async function reconnect() {
    // ASF bans addresses that fail to authenticate too often. Unlike a WebSocket, this notices when the password is wrong
    // and does not try it again. The setup page opens if ASF can't be reached, which closes this component.
    await auth.updateStatus();
    if (signal.aborted) return;
    if (!auth.authenticated) return reconnectLater();

    // Lines that were not shown yet are part of what ASF sends again
    cancelAnimationFrame(frame);
    frame = 0;
    pending = [];
    isReconnected = true;
    connect();
  }

  connect();

  onScopeDispose(() => {
    controller.abort();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    socket.close();
  });
}

const getKey = (key: string) => `asf-ui:${key}`;

export function set(key: string, value: unknown) {
  localStorage.setItem(getKey(key), JSON.stringify(value));
}

export function get<T>(key: string): T | undefined;
export function get<T>(key: string, defaultValue: T): T;
export function get(key: string, defaultValue?: unknown): unknown {
  const storedValue = localStorage.getItem(getKey(key));
  if (!storedValue) return defaultValue;

  try {
    return JSON.parse(storedValue);
  } catch {
    return storedValue;
  }
}

export function remove(key: string) {
  localStorage.removeItem(getKey(key));
}

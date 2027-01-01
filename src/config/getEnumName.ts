import type { EnumValues } from './types';

/** Gets the name of a value, or the value itself if it has none, like one from a newer ASF. */
export default function getEnumName(values: EnumValues, value: number | string) {
  return Object.keys(values).find(name => values[name] === value) ?? String(value);
}

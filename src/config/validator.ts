import type { ValueType } from './types';

const steamIdRegex = /^[1-9]\d{16,17}$/;

const maximums: Partial<Record<ValueType['type'], number>> = { byte: 255, uint16: 65_535, uint32: 4_294_967_295 };

/** Returns what is wrong with a value, nothing if it is valid. */
export function getErrors(type: ValueType['type'], value: unknown) {
  if (type === 'uint64') return steamIdRegex.test(`${value}`) || `${value}` === '0' ? [] : ['not valid steamid'];

  const maximum = maximums[type];
  if (maximum === undefined) return [];
  if (Number(value) < 0) return ['lesser than allowed (0)'];
  if (Number(value) > maximum) return [`greater than allowed (${maximum})`];
  return [];
}

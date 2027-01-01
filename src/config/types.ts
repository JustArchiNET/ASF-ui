export type NumberType = 'byte' | 'uint16' | 'uint32';
export type KeyType = 'boolean' | 'string' | 'uint64' | NumberType | 'unknown';
export type EnumValues = Record<string, number | string>;

/** What kind of value a config property holds. Decides which input the editor shows. */
export type ValueType =
  | { type: 'boolean' | 'string' | 'uint64' | NumberType | 'unknown' }
  | { type: 'enum'; values: EnumValues }
  | { type: 'flag'; values: Record<string, number> }
    /** A set contains every value only once and has no order, a list has one */
  | { type: 'hashSet' | 'list'; values: ValueType; validValues?: number[] }
  | { type: 'dictionary'; key: { type: KeyType }; value: ValueType };

/** A property in the config editor. */
export type ConfigField = ValueType & {
  /** Name shown to the user */
  param: string;
  /** Name in the config, 64-bit numbers use their "s_" copy */
  paramName: string;
  defaultValue?: unknown;
  /** HTML from the wiki */
  description?: string;
  placeholder?: string;
  /** Shows a button that removes the current value, for secrets ASF never sends */
  clearable?: boolean;
  /** Lets the games of this bot be searched */
  botName?: string;
};

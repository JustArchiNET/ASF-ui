import { cloneDeep } from 'lodash-es';
import type { ConfigField, KeyType, NumberType, ValueType } from './types';
import { getRequestBody, type OpenApiSchema } from '@/api/openApi';

// The config schemas are read from the request bodies the UI posts them with, which is where ASF inlines them in its OpenAPI document
const configs = {
  asf: { path: '/Api/ASF', property: 'GlobalConfig' },
  bot: { path: '/Api/Bot/{botNames}', property: 'BotConfig' },
};

const numberTypes: Record<string, NumberType | 'uint64'> = {
  uint8: 'byte',
  uint16: 'uint16',
  uint32: 'uint32',
  uint64: 'uint64',
};

// CLR key types ASF reports for dictionaries in x-key-type
const keyTypes: Record<string, KeyType> = {
  'System.Boolean': 'boolean',
  'System.Byte': 'byte',
  'System.Guid': 'string',
  'System.String': 'string',
  'System.UInt16': 'uint16',
  'System.UInt32': 'uint32',
  'System.UInt64': 'uint64',
};

function getValueType(schema: OpenApiSchema): ValueType {
  // Enums carry their name → value map in x-definition
  if (schema['x-definition']) return { type: schema.format === 'flags' ? 'flag' : 'enum', values: { ...schema['x-definition'] } };

  const numberType = numberTypes[schema.format ?? ''];
  if (numberType) return { type: numberType };

  // ASF describes a GUID, like the LicenseID, only by its format
  if (schema.format === 'uuid') return { type: 'string' };

  const types = [schema.type ?? []].flat();
  if (types.includes('boolean')) return { type: 'boolean' };
  if (types.includes('string')) return { type: 'string' };

  if (types.includes('array')) {
    return {
      type: schema.uniqueItems ? 'hashSet' : 'list',
      values: getValueType(schema.items ?? {}),
      validValues: cloneDeep(schema['x-valid-values']),
    };
  }

  if (types.includes('object') && schema.additionalProperties) {
    return {
      type: 'dictionary',
      key: { type: keyTypes[schema['x-key-type'] ?? ''] ?? 'unknown' },
      value: getValueType(schema.additionalProperties),
    };
  }

  return { type: 'unknown' };
}

function getDefaultValue({ type }: ValueType, schema: OpenApiSchema) {
  // The "s_" copy of a 64-bit number is a string
  return type === 'uint64' && schema.default != null ? String(schema.default) : cloneDeep(schema.default);
}

/** Gets every property of the ASF or bot config, in the order ASF lists them. */
export async function fetchConfigFields(config: keyof typeof configs): Promise<ConfigField[]> {
  const { path, property } = configs[config];
  const properties = (await getRequestBody(path)).properties?.[property]?.properties;
  if (!properties) throw new Error(`No ${property} schema in ${path} request body`);

  return Object.entries(properties)
    // 64-bit numbers are listed twice, the "s_" copy is a string that keeps its precision in JS.
    // We derive its name from the number instead of showing the copy as a separate property.
    .filter(([param]) => !param.startsWith('s_'))
    .map(([param, schema]) => {
      const valueType = getValueType(schema);

      return {
        ...valueType,
        param,
        paramName: valueType.type === 'uint64' ? `s_${param}` : param,
        // ASF never reveals the current value of security-critical properties, so the UI can't tell whether one is set.
        // They get no default: an untouched field then stays out of the request and ASF keeps the existing value, while a null would clear it.
        defaultValue: schema['x-security-critical'] ? undefined : getDefaultValue(valueType, schema),
      };
    });
}

import { isEqual } from 'lodash-es';
import type { Config } from '@/api/types';

/** Whether saving the new config would change nothing. Properties the new config does not contain are ignored. */
export default function isSameConfig(newConfig: Config, oldConfig: Config) {
  return Object.entries(newConfig).every(([property, value]) => {
    // ASF sends "s_" values as strings, the editor may contain them as numbers
    const newValue = property.startsWith('s_') && value != null ? String(value) : value;
    return isEqual(oldConfig[property], newValue);
  });
}

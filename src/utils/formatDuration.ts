import humanizeDuration, { type Options } from 'humanize-duration';
import getLocaleForHD from './getLocaleForHD';

/** Describes a duration in the current language, like "2 hours, 5 minutes". */
export default function formatDuration(seconds: number, options?: Options) {
  return humanizeDuration(seconds * 1000, { language: getLocaleForHD(), ...options });
}

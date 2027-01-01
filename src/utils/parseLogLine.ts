export interface LogLine {
  time?: Date;
  process?: string;
  level?: string;
  logger?: string;
  text: string;
}

/** Splits a line like "2026-12-31 10:00:00|ArchiSteamFarm-1|INFO|ASF|Text". */
export default function parseLogLine(line: string): LogLine {
  const [time = '', process, level, logger, ...text] = line.split('|');
  // Plugins can log messages in their own format
  if (!process) return { text: line };
  return { time: new Date(time), process, level, logger, text: text.join('|') };
}

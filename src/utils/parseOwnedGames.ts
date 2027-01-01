export interface OwnedGame {
  appid: number;
  name: string;
}

// The answer of the "owns" command is translated, so we only rely on "<bot> ... app/<appID> <separator> <name>".
// Lines of other bots and the overview that ASF appends per game are skipped.
export default function parseOwnedGames(response: string, botName: string): OwnedGame[] {
  return response.split(/\r?\n/)
    .filter(line => line.startsWith(`<${botName}> `))
    .map(line => line.match(/app\/(\d+) \S+ (.+)$/))
    .filter(match => match !== null)
    .map(([, appid, name]) => ({ appid: Number(appid), name: name!.trim() }));
}

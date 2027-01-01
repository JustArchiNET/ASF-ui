import { nameToEmoji } from 'gemoji';
import { parseHtml } from './wiki';

const githubUrl = 'https://github.com';
const repositoryUrl = `${githubUrl}/JustArchiNET/ArchiSteamFarm`;

const referenceRegex = /(?<url>https?:\/\/[^\s<>"]*[^\s<>"'.,:;!?()*[\]])|(?<prefix>^|[^\w/@.-])(?:@(?<user>[a-z\d]+(?:-[a-z\d]+)*)|#(?<issue>\d+)|(?<advisory>GHSA(?:-[a-z\d]{4}){3})|(?<commit>[a-f\d]{40}))(?![\w-])|:(?<emoji>[a-z\d_+-]+):/gi;

function createLink(text: string, href: string) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  return link;
}

function createReference({ url, user, issue, advisory, commit, emoji }: Record<string, string | undefined>) {
  if (url) return createLink(url, url);
  if (user) return createLink(`@${user}`, `${githubUrl}/${user}`);
  if (issue) return createLink(`#${issue}`, `${repositoryUrl}/issues/${issue}`); // GitHub redirects to the pull request if needed
  if (advisory) return createLink(advisory, `${repositoryUrl}/security/advisories/${advisory}`);
  if (commit) return createLink(commit.slice(0, 7), `${repositoryUrl}/commit/${commit}`);
  if (emoji && Object.hasOwn(nameToEmoji, emoji)) return nameToEmoji[emoji];
}

function renderText(text: string) {
  const fragment = document.createDocumentFragment();
  let position = 0;

  for (const match of text.matchAll(referenceRegex)) {
    const reference = createReference(match.groups!);
    if (!reference) continue;

    fragment.append(text.slice(position, match.index) + (match.groups!.prefix ?? ''), reference);
    position = match.index + match[0].length;
  }

  fragment.append(text.slice(position));
  return fragment;
}

// GitHub adds emojis and links to addresses, users, issues, advisories and commits when displaying a release,
// they're not part of the markdown itself and therefore missing from the HTML that ASF gives us
export default function renderGitHubReferences(html: string) {
  const { body } = parseHtml(html);
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];

  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  textNodes
    .filter(node => !node.parentElement?.closest('a, code, pre'))
    .forEach(node => node.replaceWith(renderText(node.data)));

  for (const link of body.querySelectorAll('a')) {
    link.target = '_blank';
    link.rel = 'noreferrer noopener';
  }

  return body.innerHTML;
}

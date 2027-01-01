import { nameToEmoji } from 'gemoji';

const GITHUB_URL = 'https://github.com';
const REPOSITORY_URL = `${GITHUB_URL}/JustArchiNET/ArchiSteamFarm`;
const IGNORED_ELEMENTS = 'a, code, pre';

// Groups: prefix, user, issue, security advisory, commit, emoji
const REFERENCE_REGEX = /(^|[^\w/@.-])(?:@([a-z\d]+(?:-[a-z\d]+)*)|#(\d+)|(GHSA(?:-[a-z\d]{4}){3})|([a-f\d]{40}))(?![\w-])|:([a-z\d_+-]+):/gi;

function createLink(text, href) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  return link;
}

function createReference([, , user, issue, advisory, commit]) {
  if (user) return createLink(`@${user}`, `${GITHUB_URL}/${user}`);
  if (issue) return createLink(`#${issue}`, `${REPOSITORY_URL}/issues/${issue}`); // GitHub redirects to the pull request if needed
  if (advisory) return createLink(advisory, `${REPOSITORY_URL}/security/advisories/${advisory}`);
  return createLink(commit.slice(0, 7), `${REPOSITORY_URL}/commit/${commit}`);
}

function renderText(text) {
  const fragment = document.createDocumentFragment();
  let position = 0;

  Array.from(text.matchAll(REFERENCE_REGEX)).forEach(match => {
    const [fullMatch, prefix = '', , , , , emoji] = match;
    if (emoji && !Object.hasOwn(nameToEmoji, emoji)) return;

    fragment.append(text.slice(position, match.index) + prefix);
    fragment.append(emoji ? nameToEmoji[emoji] : createReference(match));
    position = match.index + fullMatch.length;
  });

  fragment.append(text.slice(position));
  return fragment;
}

// GitHub adds emojis and links to users, issues, advisories and commits when displaying a release,
// they're not part of the markdown itself and therefore missing from the HTML that ASF gives us
export default function renderGitHubReferences(html) {
  const virtualDocument = document.implementation.createHTMLDocument();
  virtualDocument.body.innerHTML = html;

  const walker = virtualDocument.createTreeWalker(virtualDocument.body, NodeFilter.SHOW_TEXT);
  const textNodes = [];

  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes
    .filter(node => !node.parentElement.closest(IGNORED_ELEMENTS))
    .forEach(node => node.replaceWith(renderText(node.textContent)));

  return virtualDocument.body.innerHTML;
}

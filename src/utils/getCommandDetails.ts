const normalizeText = (text: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();

// Turns a part of the wiki into plain text for the terminal
function formatElement(element: Element) {
  if (element.matches('hr')) return '';

  const table = element.matches('table') ? element : element.querySelector('table');
  if (table) {
    return [...table.querySelectorAll<HTMLTableRowElement>('tbody tr')]
      .map(row => `  ${[...row.cells].map(cell => normalizeText(cell.textContent)).filter(Boolean).join(' - ')}`)
      .join('\n');
  }

  const code = element.matches('pre') ? element : element.querySelector('pre');
  if (code) return code.textContent.trimEnd().split('\n').map(line => `  ${line}`).join('\n');

  if (element.matches('ul, ol')) return [...element.children].map(item => `  - ${normalizeText(item.textContent)}`).join('\n');

  return normalizeText(element.textContent);
}

function getSectionElements(heading: Element) {
  const elements: Element[] = [];
  let element = heading.nextElementSibling;

  while (element && !element.querySelector('h1, h2')) {
    elements.push(element);
    element = element.nextElementSibling;
  }

  return elements;
}

function findLinkedHeading(headings: Element[], row: Element) {
  const anchors = [...row.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].map(link => link.hash);
  return headings.find((heading) => {
    const permalink = heading.querySelector<HTMLAnchorElement>('a.anchor');
    return permalink && anchors.includes(permalink.hash);
  });
}

// Links in translated wiki pages often point to anchors that don't exist, but most of them keep the original command names
function findHeadingByCommand(headings: Element[], commandName: string) {
  const mentionsCommand = (element: Element | null) => !!element && [...element.querySelectorAll('code')].some(code => code.textContent === commandName);

  return headings.find(heading => mentionsCommand(heading))
    ?? headings.find(heading => mentionsCommand(heading.nextElementSibling));
}

/** Finds the section of the commands wiki page that explains a command, as plain text. */
export default function getCommandDetails(wiki: ParentNode, row: Element, commandName: string) {
  // The first section is the commands table itself
  const headings = [...wiki.querySelectorAll('.markdown-heading')].filter(heading => heading.querySelector('h2')).slice(1);
  const heading = findLinkedHeading(headings, row) ?? findHeadingByCommand(headings, commandName);
  return heading ? getSectionElements(heading).map(formatElement).filter(Boolean).join('\n\n') : '';
}

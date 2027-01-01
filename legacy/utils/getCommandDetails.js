function normalizeText(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function formatElement(element) {
  if (element.matches('hr')) return '';

  const table = element.matches('table') ? element : element.querySelector('table');
  if (table) {
    return Array.from(table.querySelectorAll('tbody tr'))
      .map(row => Array.from(row.cells).map(cell => normalizeText(cell.textContent)).filter(Boolean).join(' - '))
      .map(row => `  ${row}`)
      .join('\n');
  }

  const code = element.matches('pre') ? element : element.querySelector('pre');
  if (code) return code.textContent.trimEnd().split('\n').map(line => `  ${line}`).join('\n');

  if (element.matches('ul, ol')) {
    return Array.from(element.children).map(item => `  - ${normalizeText(item.textContent)}`).join('\n');
  }

  return normalizeText(element.textContent);
}

function getSectionElements(heading) {
  const elements = [];
  let element = heading.nextElementSibling;

  while (element && !element.querySelector('h1, h2')) {
    elements.push(element);
    element = element.nextElementSibling;
  }

  return elements;
}

function findLinkedHeading(headings, row) {
  const anchors = Array.from(row.querySelectorAll('a[href^="#"]')).map(link => link.hash);

  return headings.find(heading => {
    const permalink = heading.querySelector('a.anchor');
    return permalink && anchors.includes(permalink.hash);
  });
}

// Links in translated wiki pages often point to anchors that don't exist, but most of them keep the original command names
function findHeadingByCommand(headings, commandName) {
  const mentionsCommand = element => !!element && Array.from(element.querySelectorAll('code')).some(code => code.textContent === commandName);

  return headings.find(heading => mentionsCommand(heading))
    || headings.find(heading => mentionsCommand(heading.nextElementSibling));
}

export default function getCommandDetails(virtualDOM, row, commandName) {
  // First section is the commands table itself
  const headings = Array.from(virtualDOM.querySelectorAll('.markdown-heading'))
    .filter(heading => heading.querySelector('h2'))
    .slice(1);

  const heading = findLinkedHeading(headings, row) || findHeadingByCommand(headings, commandName);
  if (!heading) return '';

  return getSectionElements(heading).map(formatElement).filter(Boolean).join('\n\n');
}

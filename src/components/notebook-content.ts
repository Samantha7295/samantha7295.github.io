import { companyLogo, pixelArt } from './pixel-art';
import { createBookshelf } from './bookshelf';
import { contactLinks, experiences, type NotebookTab } from '../data/profile';

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text: string, className?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function createNotebookContent(tab: NotebookTab): HTMLElement {
  if (tab === 'experience') {
    const list = document.createElement('ul');
    list.className = 'experience-list';
    for (const experience of experiences) {
      const item = document.createElement('li');
      const top = document.createElement('div');
      top.className = 'experience-top';
      const company = element('h3', '', 'company-name');
      company.append(companyLogo(experience.company), document.createTextNode(experience.company));
      top.append(company, element('span', experience.dates, 'experience-dates'));
      item.append(top, element('p', experience.title));
      list.append(item);
    }
    return list;
  }
  if (tab === 'hobbies') {
    const hobbies = element('div', '', 'hobbies-content');
    const games = element('p', '', 'hobby-intro');
    const gameLink = (label: string, href: string): HTMLAnchorElement => {
      const link = element('a', label);
      link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
      return link;
    };
    const club = element('p', '', 'hobby-intro');
    const clubText = document.createElement('span');
    clubText.append(document.createTextNode('outside of school and work, i am the co-president of the waterloo quant club. you can check it out '),
      gameLink('here', 'https://waterlooquantclub.com/'), document.createTextNode('.'));
    club.append(clubText);
    games.append(pixelArt('games'), document.createTextNode('i enjoy playing games like '),
      gameLink('24', 'https://waterlooquantclub.com/games/24'), document.createTextNode(', '),
      gameLink('wordle', 'https://www.nytimes.com/games/wordle/index.html'),
      document.createTextNode(', and minecraft. let me know if you have any reccomendations!'));
    const reading = element('p', '', 'hobby-intro');
    reading.append(pixelArt('books'), document.createTextNode('i also love reading.'));
    const fact = element('p', 'fun fact: i read approximately 21 million words on my phone in 2025.', 'reading-fact');
    hobbies.append(club, games, reading, fact, createBookshelf());
    return hobbies;
  }
  const list = document.createElement('ul');
  list.className = 'contact-list';
  for (const contact of contactLinks) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = contact.href;
    if (contact.href.startsWith('https:')) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    link.append(element('span', contact.label, 'contact-label'), element('span', contact.value, 'contact-value'));
    item.append(link); list.append(item);
  }
  return list;
}

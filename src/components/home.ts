export function createHome(): HTMLElement {
  const main = document.createElement('main');
  main.className = 'home';

  const introduction = document.createElement('section');
  introduction.className = 'introduction';
  introduction.setAttribute('aria-labelledby', 'greeting');

  const heading = document.createElement('h1');
  heading.id = 'greeting';
  heading.textContent = "hi, i'm sam!";

  const description = document.createElement('p');
  description.textContent = 'i am studying systems design engineering at the university of waterloo.';

  for (const element of [heading, description]) {
    const words = (element.textContent ?? '').split(/(\s+)/);
    element.replaceChildren(...words.map((word) => {
      if (/^\s+$/.test(word)) return document.createTextNode(word);
      const span = document.createElement('span');
      span.className = 'ripple-word';
      span.textContent = word;
      return span;
    }));
  }

  introduction.append(heading, description);
  main.append(introduction);
  return main;
}

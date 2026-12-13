/** Only reduce the specialization when the role would wrap at its normal size. */
export function fitExperienceSpecialization(root: HTMLElement): void {
  const specialization = root.querySelector<HTMLElement>('.experience-specialization');
  const role = specialization?.parentElement;
  if (!specialization || !role || !role.clientWidth) return;
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return;
  const style = getComputedStyle(role);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const wouldWrap = context.measureText(role.textContent ?? '').width > role.clientWidth;
  specialization.style.fontSize = wouldWrap ? '.86em' : '';
}

/** Fit the complete experience list into the available paper, including on resize. */
export function fitExperiencePage(root: HTMLElement): void {
  const list = root.querySelector<HTMLElement>('.experience-list');
  if (!list || !root.clientHeight) return;
  list.style.zoom = '1';
  list.style.setProperty('--experience-spacing', '1');
  fitExperienceSpecialization(root);
  const fits = () => root.scrollHeight <= root.clientHeight;
  if (fits()) return;

  // Tighten the space between entries before reducing any lettering.
  list.style.setProperty('--experience-spacing', '.25');
  if (fits()) {
    let low = .25, high = 1;
    for (let step = 0; step < 8; step++) {
      const spacing = (low + high) / 2;
      list.style.setProperty('--experience-spacing', String(spacing));
      if (fits()) low = spacing;
      else high = spacing;
    }
    list.style.setProperty('--experience-spacing', String(low));
    return;
  }

  // Zoom participates in layout, so the text reflows and snapshots retain the fit.
  let low = .1, high = 1;
  for (let step = 0; step < 10; step++) {
    const scale = (low + high) / 2;
    list.style.zoom = String(scale);
    fitExperienceSpecialization(root);
    if (fits()) low = scale;
    else high = scale;
  }
  list.style.zoom = String(low);
  fitExperienceSpecialization(root);
}

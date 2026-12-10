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

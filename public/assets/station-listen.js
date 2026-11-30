export function dismissListen(button, nextFocus) {
  if (button.hidden) return;
  const center = button.offsetWidth / 2;
  const height = button.offsetHeight / 2;
  const holder = button.parentElement;
  const shouldAnimate = !matchMedia('(prefers-reduced-motion: reduce)').matches && Element.prototype.animate;
  if (shouldAnimate) {
    holder.style.minWidth = holder.offsetWidth + 'px';
    holder.style.minHeight = holder.offsetHeight + 'px';
  }
  if (document.activeElement === button) nextFocus.focus({ preventScroll: true });
  button.hidden = true;
  if (!shouldAnimate) return;

  const animations = [];
  const sparks = [];
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const distance = i % 2 ? 56 : 32;
    const spark = document.createElement('span');
    sparks.push(spark);
    spark.className = 'station-listen__spark';
    spark.style.left = center + 'px';
    spark.style.top = height + 'px';
    spark.setAttribute('aria-hidden', 'true');
    holder.append(spark);
    const transform = 'translate(' + Math.cos(angle) * distance + 'px,' + Math.sin(angle) * distance + 'px)';
    const animation = spark.animate([{ opacity: 1 }, { opacity: 0, transform: transform + ' scale(.25)' }],
      { duration: 420, easing: 'ease-out' });
    animations.push(animation.finished);
  }
  void Promise.allSettled(animations).then(() => {
    sparks.forEach((spark) => spark.remove());
    if (!holder.querySelector('.station-listen__spark')) {
      holder.style.removeProperty('min-width');
      holder.style.removeProperty('min-height');
    }
  });
}

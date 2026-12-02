/** Splits an element's plain text into word spans for GSAP stagger reveals. */
export function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  const inners = [];
  words.forEach((word, i) => {
    const wrap = document.createElement('span');
    wrap.className = 'w-wrap';
    const inner = document.createElement('span');
    inner.className = 'w-inner';
    inner.textContent = word;
    wrap.appendChild(inner);
    el.appendChild(wrap);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    inners.push(inner);
  });
  return inners;
}

export const EASE_OUT = 'power3.out';
export const EASE_EXPO = 'expo.out';
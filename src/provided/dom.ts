export function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  options: {
    className?: string;
    children?: Node[];
    textContent?: string;
  } = {}
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);

  if (options.className) {
    element.className = options.className;
  }

  element.append(...(options.children ?? []));

  if (options.textContent) {
    element.textContent = options.textContent;
  }

  return element;
}

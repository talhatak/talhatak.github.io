(() => {
  const timeline = document.getElementById('experience-list');
  const toggle = document.querySelector('.experience-toggle');
  const status = document.querySelector('.experience-load-status');
  const initiallyVisible = 2;
  let rows = [];
  let expanded = false;

  function updateVisibility() {
    rows.forEach((row, index) => {
      row.hidden = !expanded && index >= initiallyVisible;
    });
    toggle.hidden = rows.length <= initiallyVisible;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show less experience' : 'Show more experience';
  }

  toggle.addEventListener('click', () => {
    expanded = !expanded;
    updateVisibility();
    // Keep the control in view when collapsing a long list above it.
    if (!expanded) toggle.scrollIntoView({ block: 'nearest' });
  });

  function textElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function validEntry(entry) {
    const strings = (value) => Array.isArray(value) && value.every((text) => typeof text === 'string');
    return entry && ['period', 'title', 'company'].every((key) =>
      typeof entry[key] === 'string' && entry[key].trim().length > 0
    ) && strings(entry.description) &&
      (entry.achievements === undefined || strings(entry.achievements));
  }

  function renderEntry(entry) {
    const article = document.createElement('article');
    article.className = 'experience-row';
    const content = document.createElement('div');
    content.append(textElement('h3', entry.title), textElement('p', entry.company, 'company'));
    entry.description.forEach((paragraph) => content.append(textElement('p', paragraph)));
    if (entry.achievements?.length) {
      const list = document.createElement('ul');
      list.className = 'achievements';
      entry.achievements.forEach((item) => list.append(textElement('li', item)));
      content.append(list);
    }
    article.append(textElement('div', entry.period, 'experience-date'), content);
    return article;
  }

  async function loadExperience() {
    status.textContent = 'Loading experience...';
    try {
      const response = await fetch('data/experiences.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Experience request failed: ${response.status}`);
      const entries = await response.json();
      if (!Array.isArray(entries) || !entries.every(validEntry)) {
        throw new Error('Experience data has an invalid format.');
      }
      rows = entries.map(renderEntry);
      updateVisibility();
      timeline.replaceChildren(...rows);
      status.textContent = rows.length ? '' : 'Experience details will be added soon.';
    } catch (error) {
      status.textContent = 'Experience details could not load. ';
      const cvLink = textElement('a', 'View my CV instead.', 'text-link');
      cvLink.href = 'Talha%20Arshad%20Khan%20CV.pdf';
      status.append(cvLink);
      console.error('Unable to load experience:', error);
    } finally {
      timeline.setAttribute('aria-busy', 'false');
    }
  }

  loadExperience();
})();

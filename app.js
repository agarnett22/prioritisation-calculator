const form = document.querySelector('#opportunity-form');
const results = document.querySelector('#results');

const storageKey = 'rice-opportunities';

let opportunities = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');

  if (Array.isArray(saved)) {
    opportunities = saved.filter((item) =>
      item &&
      typeof item.name === 'string' &&
      Number.isFinite(item.score) &&
      item.score >= 0
    );
  }
} catch {
  opportunities = [];
}

opportunities.sort((a, b) => b.score - a.score);
renderResults();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = document.querySelector('#name').value.trim();
  const reach = Number(document.querySelector('#reach').value);
  const impact = Number(document.querySelector('#impact').value);
  const confidence = Number(document.querySelector('#confidence').value);
  const effort = Number(document.querySelector('#effort').value);

  if (!name) {
    document.querySelector('#name').focus();
    return;
  }

  const score = (reach * impact * confidence) / effort;

  opportunities.push({ name, score });
  opportunities.sort((a, b) => b.score - a.score);

try {
  localStorage.setItem(storageKey, JSON.stringify(opportunities));
} catch {
  alert('Your browser could not save this list. Keep this tab open to retain it.');
}

renderResults();
form.reset();
  document.querySelector('#name').focus();
});

function renderResults() {
  results.replaceChildren();

  opportunities.forEach((opportunity, index) => {
    const row = document.createElement('tr');
    const nameCell = document.createElement('td');
    const scoreCell = document.createElement('td');
    const actionsCell = document.createElement('td');
    const deleteButton = document.createElement('button');

    nameCell.textContent = opportunity.name;
    scoreCell.textContent = opportunity.score.toLocaleString('en-GB', {
      maximumFractionDigits: 1,
    });

    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.className = 'delete-button';
    deleteButton.setAttribute(
      'aria-label',
      `Delete ${opportunity.name}`
    );

    deleteButton.addEventListener('click', () => {
      opportunities.splice(index, 1);

      try {
        localStorage.setItem(storageKey, JSON.stringify(opportunities));
      } catch {
        alert('This deletion could not be saved. The item may return after refreshing.');
      }

      renderResults();
    });

    actionsCell.append(deleteButton);
    row.append(nameCell, scoreCell, actionsCell);
    results.append(row);
  });
}
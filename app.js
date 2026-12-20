const form = document.querySelector('#opportunity-form');
const results = document.querySelector('#results');

const opportunities = [];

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

  renderResults();
  form.reset();
  document.querySelector('#name').focus();
});

function renderResults() {
  results.replaceChildren();

  opportunities.forEach((opportunity) => {
    const row = document.createElement('tr');
    const nameCell = document.createElement('td');
    const scoreCell = document.createElement('td');

    nameCell.textContent = opportunity.name;
    scoreCell.textContent = opportunity.score.toLocaleString('en-GB', {
      maximumFractionDigits: 1,
    });

    row.append(nameCell, scoreCell);
    results.append(row);
  });
}
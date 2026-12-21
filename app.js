const form = document.querySelector('#opportunity-form');
const results = document.querySelector('#results');
const formTitle = document.querySelector('#form-title');
const submitButton = document.querySelector('#submit-button');
const cancelButton = document.querySelector('#cancel-edit');
const emptyState = document.querySelector('#empty-state');
const table = document.querySelector('#opportunities-table');
const statusMessage = document.querySelector('#status-message');

const fields = {
  name: document.querySelector('#name'),
  reach: document.querySelector('#reach'),
  impact: document.querySelector('#impact'),
  confidence: document.querySelector('#confidence'),
  effort: document.querySelector('#effort'),
};

const storageKey = 'rice-opportunities';
const impactValues = [0.25, 0.5, 1, 2, 3];
const confidenceValues = [0.5, 0.8, 1];

let opportunities = [];
let editingOpportunity = null;

function hasInputs(item) {
  return (
    Number.isInteger(item.reach) &&
    item.reach >= 1 &&
    impactValues.includes(item.impact) &&
    confidenceValues.includes(item.confidence) &&
    Number.isFinite(item.effort) &&
    item.effort >= 0.1
  );
}

function calculateScore(item) {
  return (item.reach * item.impact * item.confidence) / item.effort;
}

function formatNumber(value) {
  return value.toLocaleString('en-GB', {
    maximumFractionDigits: 1,
  });
}

// Load both older name-and-score entries and newer complete entries.
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');

  if (Array.isArray(saved)) {
    opportunities = saved
      .filter((item) =>
        item &&
        typeof item.name === 'string' &&
        item.name.trim() &&
        Number.isFinite(item.score) &&
        item.score >= 0
      )
      .map((item) => {
        const opportunity = {
          name: item.name.trim(),
          score: item.score,
        };

        if (hasInputs(item) && Number.isFinite(calculateScore(item))) {
          Object.assign(opportunity, {
            reach: item.reach,
            impact: item.impact,
            confidence: item.confidence,
            effort: item.effort,
            score: calculateScore(item),
          });
        }

        return opportunity;
      });
  }
} catch {
  statusMessage.textContent =
    'Saved opportunities could not be loaded. You can still use the calculator.';
}

function saveOpportunities(message) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(opportunities));
    statusMessage.textContent = message;
  } catch {
    statusMessage.textContent =
      'The list changed in this tab, but could not be saved. ' +
      'Refreshing may lose your latest changes.';
  }
}

function resetForm() {
  editingOpportunity = null;
  form.reset();
  formTitle.textContent = 'Add an opportunity';
  submitButton.textContent = 'Add opportunity';
  cancelButton.hidden = true;
}

function startEditing(opportunity) {
  resetForm();
  editingOpportunity = opportunity;

  fields.name.value = opportunity.name;

  if (hasInputs(opportunity)) {
    fields.reach.value = opportunity.reach;
    fields.impact.value = opportunity.impact;
    fields.confidence.value = opportunity.confidence;
    fields.effort.value = opportunity.effort;

    statusMessage.textContent =
      'Update the inputs, then select Save changes.';
  } else {
    fields.reach.value = '';
    fields.impact.value = '';
    fields.confidence.value = '';
    fields.effort.value = '';

    statusMessage.textContent =
      'This older opportunity has no recorded inputs. ' +
      'Enter all four inputs to calculate its updated score.';
  }

  formTitle.textContent = 'Edit opportunity';
  submitButton.textContent = 'Save changes';
  cancelButton.hidden = false;
  fields.name.focus();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const opportunity = {
    name: fields.name.value.trim(),
    reach: Number(fields.reach.value),
    impact: Number(fields.impact.value),
    confidence: Number(fields.confidence.value),
    effort: Number(fields.effort.value),
  };

  if (!opportunity.name) {
    statusMessage.textContent = 'Enter an opportunity name.';
    fields.name.focus();
    return;
  }

  if (!form.reportValidity() || !hasInputs(opportunity)) {
    statusMessage.textContent =
      'Check that all scoring inputs have valid values.';
    return;
  }

  opportunity.score = calculateScore(opportunity);

  if (!Number.isFinite(opportunity.score)) {
    statusMessage.textContent =
      'These values produce a score that is too large. Use smaller numbers.';
    return;
  }

  const wasEditing = editingOpportunity !== null;

  if (wasEditing) {
    Object.assign(editingOpportunity, opportunity);
  } else {
    opportunities.push(opportunity);
  }

  saveOpportunities(
    wasEditing ? 'Opportunity updated.' : 'Opportunity added.'
  );

  resetForm();
  renderResults();
  fields.name.focus();
});

cancelButton.addEventListener('click', () => {
  resetForm();
  statusMessage.textContent = 'Editing cancelled. No changes were made.';
  fields.name.focus();
});

function renderResults() {
  opportunities.sort((a, b) => b.score - a.score);
  results.replaceChildren();

  emptyState.hidden = opportunities.length > 0;
  table.hidden = opportunities.length === 0;

  opportunities.forEach((opportunity) => {
    const row = document.createElement('tr');
    const recorded = hasInputs(opportunity);

    const values = [
      opportunity.name,
      recorded ? formatNumber(opportunity.reach) : 'Not recorded',
      recorded ? formatNumber(opportunity.impact) : 'Not recorded',
      recorded ? `${Math.round(opportunity.confidence * 100)}%` : 'Not recorded',
      recorded ? formatNumber(opportunity.effort) : 'Not recorded',
      formatNumber(opportunity.score),
    ];

    values.forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions-cell';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.textContent = 'Edit';
    editButton.className = 'edit-button';
    editButton.setAttribute('aria-label', `Edit ${opportunity.name}`);
    editButton.addEventListener('click', () => {
      startEditing(opportunity);
    });

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.textContent = 'Delete';
    deleteButton.className = 'delete-button';
    deleteButton.setAttribute('aria-label', `Delete ${opportunity.name}`);

    deleteButton.addEventListener('click', () => {
      const index = opportunities.indexOf(opportunity);
      if (index === -1) return;

      if (editingOpportunity === opportunity) {
        resetForm();
      }

      opportunities.splice(index, 1);
      saveOpportunities('Opportunity deleted.');
      renderResults();
      fields.name.focus();
    });

    actionsCell.append(editButton, deleteButton);
    row.append(actionsCell);
    results.append(row);
  });
}

renderResults();
// public/js/script.js
document.addEventListener('DOMContentLoaded', () => {
  const countEl = document.getElementById('count');
  const increaseBtn = document.getElementById('increase');
  const decreaseBtn = document.getElementById('decrease');
  const resetBtn = document.getElementById('reset');

  // Fetch current count
  fetch('/api/count')
    .then(res => res.json())
    .then(data => {
      countEl.textContent = data.count;
    });

  function updateCount(newCount) {
    fetch('/api/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: newCount })
    })
    .then(res => res.json())
    .then(data => {
      countEl.textContent = data.count;
    });
  }

  increaseBtn.addEventListener('click', () => {
    let current = parseInt(countEl.textContent);
    updateCount(current + 1);
  });

  decreaseBtn.addEventListener('click', () => {
    let current = parseInt(countEl.textContent);
    updateCount(current > 0 ? current - 1 : 0);
  });

  resetBtn.addEventListener('click', () => {
    fetch('/api/reset', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        countEl.textContent = data.count;
      });
  });
});


const counters = document.querySelectorAll('.counter');

function getTotal() {
  let total = 0;
  counters.forEach(counter => {
    total += parseInt(counter.querySelector('.count').innerText);
  });
  return total;
}

counters.forEach(counter => {
  const minusBtn = counter.querySelector('.counter-btn:first-child');
  const plusBtn = counter.querySelector('.counter-btn:last-child');
  const countEl = counter.querySelector('.count');

  minusBtn.addEventListener('click', () => {
    let value = parseInt(countEl.innerText);
    if (value > 0) {
      countEl.innerText = value - 1;
    }
  });

  plusBtn.addEventListener('click', () => {
    let value = parseInt(countEl.innerText);
    const total = getTotal();

    // Maximum per counter 9
    if (value >= 9) return;

    // Total cannot exceed 9
    if (total >= 9) return;

    // Max increase limited by remaining total
    const remaining = 9 - total;
    countEl.innerText = value + Math.min(1, remaining);
  });
});



































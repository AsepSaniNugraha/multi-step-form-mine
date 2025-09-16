'use strict';

const steps = [
  { step: document.querySelector('.step-1'), form: document.querySelector('.personal-info') },
  { step: document.querySelector('.step-2'), form: document.querySelector('.plan') },
  { step: document.querySelector('.step-3'), form: document.querySelector('.addon') },
  { step: document.querySelector('.step-4'), form: document.querySelector('.summary') }
];

const btnBack = document.querySelector('.btn-back');
const btnNext = document.querySelector('.btn-next');
const btnConfirm = document.querySelector('.btn-confirm');
const buttonContainer = document.querySelector('.button-container');
const confirmationPage = document.querySelector('.confirmation');

let currentStep = 0;
let isNavigating = false;


function showStep(index) {
  const lastIndex = steps.length - 1;
  index = Math.max(0, Math.min(index, lastIndex));
  steps.forEach((item, i) => {
    item.step.classList.toggle('active', i <= index);
    item.form.classList.toggle('active', i === index);
  });

  btnBack.style.display = index === 0 ? 'none' : 'inline-block';
  btnNext.style.display = index === lastIndex ? 'none' : 'inline-block';
  btnConfirm.style.display = index === lastIndex ? 'inline-block' : 'none';

  buttonContainer.classList.remove('hidden');
  confirmationPage.style.display = 'none';
}

showStep(currentStep);


function validatePersonalInfo() {
  const form = document.querySelector('.personal-info .step-info');
  const nameInput = form.querySelector('#name');
  const emailInput = form.querySelector('#email');
  const phoneInput = form.querySelector('#phone');

  
  const namePattern = /^[A-Za-z\s]{2,}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\+?[0-9\s]{7,15}$/;

  let valid = true;

  const nameErrorEl = nameInput.closest('.input-container').querySelector('.error');
  const emailErrorEl = emailInput.closest('.input-container').querySelector('.error');
  const phoneErrorEl = phoneInput.closest('.input-container').querySelector('.error');

  if (!namePattern.test(nameInput.value.trim())) {
    valid = false;
    if (nameErrorEl) nameErrorEl.style.display = 'block';
  } else {
    if (nameErrorEl) nameErrorEl.style.display = 'none';
  }

  if (!emailPattern.test(emailInput.value.trim())) {
    valid = false;
    if (emailErrorEl) emailErrorEl.style.display = 'block';
  } else {
    if (emailErrorEl) emailErrorEl.style.display = 'none';
  }

  if (!phonePattern.test(phoneInput.value.trim())) {
    valid = false;
    if (phoneErrorEl) phoneErrorEl.style.display = 'block';
  } else {
    if (phoneErrorEl) phoneErrorEl.style.display = 'none';
  }

  
  form.classList.toggle('incorrect', !valid);

  return valid;
}


document.querySelectorAll('.personal-info input').forEach(input => {
  input.addEventListener('input', () => {
      validatePersonalInfo();
  });
});


function validatePlan() {
  const selected = document.querySelector('.plan input[name="plan"]:checked');
  let errorMsg = document.querySelector('.plan-error');

  if (!errorMsg) {
    errorMsg = document.createElement('p');
    errorMsg.className = 'plan-error';
    errorMsg.textContent = 'Please select a plan to continue.';
    errorMsg.style.color = 'var(--color-strawberry-red)';
    errorMsg.style.fontSize = '.85rem';
    errorMsg.style.marginTop = '.5rem';
  }

  if (!selected) {
    errorMsg.style.display = 'block';
    return false;
  } else {
    errorMsg.style.display = 'none';
    return true;
  }
}


document.querySelectorAll('.card-plan input[type="radio"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const planErr = document.querySelector('.plan-error');
    if (planErr) planErr.style.display = 'none';
  });
});


const planToggle = document.querySelector('#plan-toggle');
const cardPlans = document.querySelectorAll('.card-plan');

function updatePlanPrices() {
  const yearly = planToggle.checked;
  cardPlans.forEach(card => {
    const title = (card.querySelector('.card-title') || { textContent: '' }).textContent.trim();
    const priceEl = card.querySelector('.card-price');
    const discountEl = card.querySelector('.discount');

    if (!priceEl) return;

    if (yearly) {
      if (discountEl) discountEl.style.display = 'block';
      if (title === 'Arcade') priceEl.textContent = '$90/yr';
      if (title === 'Advanced') priceEl.textContent = '$120/yr';
      if (title === 'Pro') priceEl.textContent = '$150/yr';
    } else {
      if (discountEl) discountEl.style.display = 'none';
      if (title === 'Arcade') priceEl.textContent = '$9/mo';
      if (title === 'Advanced') priceEl.textContent = '$12/mo';
      if (title === 'Pro') priceEl.textContent = '$15/mo';
    }
  });
}


function updateAddonPrices() {
  const yearly = planToggle.checked;

  const addons = [
    { selector: '#addon-online', mo: 1, yr: 10 },
    { selector: '#addon-storage', mo: 2, yr: 20 },
    { selector: '#addon-profile', mo: 2, yr: 20 }
  ];

  addons.forEach(a => {
    const addonCard = document.querySelector(a.selector)?.closest('.addon-card');
    if (!addonCard) return;
    const priceEl = addonCard.querySelector('.card-price');
    if (!priceEl) return;

    priceEl.textContent = yearly ? `+$${a.yr}/yr` : `+$${a.mo}/mo`;
  });
}

planToggle.checked = false;
updatePlanPrices();
planToggle.addEventListener('change', () => {
  updatePlanPrices();
  if (currentStep === 3) updateSummary();
});


function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function updateSummary() {
  const yearly = planToggle.checked;
  const planSelectedInput = document.querySelector('.plan input[name="plan"]:checked');

  const planTitleEl = document.querySelector('.summary .plan-title');
  const planPriceEl = document.querySelector('.summary .plan-price');
  const addonContainer = document.querySelector('.summary .addon-container');
  const totalTitle = document.querySelector('.summary .total-title');
  const totalPriceEl = document.querySelector('.summary .total-price');

  
  addonContainer.innerHTML = '';

  let total = 0;

  if (planSelectedInput) {
    const planValue = planSelectedInput.value;
    let price = 0;
    if (planValue === 'arcade') price = yearly ? 90 : 9;
    if (planValue === 'advanced') price = yearly ? 120 : 12;
    if (planValue === 'pro') price = yearly ? 150 : 15;

    planTitleEl.textContent = `${capitalize(planValue)} (${yearly ? 'Yearly' : 'Monthly'})`;
    planPriceEl.textContent = yearly ? `$${price}/yr` : `$${price}/mo`;

    total += price;
  } else {
    
    planTitleEl.textContent = 'No plan selected';
    planPriceEl.textContent = '';
  }

  
  const addons = [
    { selector: '#addon-online', title: 'Online Service', priceMo: 1, priceYr: 10 },
    { selector: '#addon-storage', title: 'Larger Storage', priceMo: 2, priceYr: 20 },
    { selector: '#addon-profile', title: 'Customizable Profile', priceMo: 2, priceYr: 20 }
  ];

  addons.forEach(a => {
    const el = document.querySelector(a.selector);
    if (el && el.checked) {
      const price = yearly ? a.priceYr : a.priceMo;
      const row = document.createElement('div');
      row.className = 'picked-addon';
      row.innerHTML = `<p class="addon-title">${a.title}</p><span class="addon-price">+${price}/${yearly ? 'yr' : 'mo'}</span>`;
      addonContainer.appendChild(row);
      total += price;
    }
  });

  totalTitle.textContent = `Total (per ${yearly ? 'year' : 'month'})`;
  totalPriceEl.textContent = yearly ? `$${total}/yr` : `$${total}/mo`;
}


document.querySelectorAll('.addon-card input[type="checkbox"]').forEach(cb => {
  cb.addEventListener('change', () => {
    if (currentStep === 3) updateSummary();
  });
});
document.querySelectorAll('.card-plan input[type="radio"]').forEach(r => {
  r.addEventListener('change', () => {
    if (currentStep === 3) updateSummary();
  });
});


btnNext.addEventListener('click', (e) => {
  e.preventDefault();
  if (isNavigating) return;
  isNavigating = true;

  try {
    if (currentStep >= steps.length - 1) return;

    if (currentStep === 0 && !validatePersonalInfo()) {
      showStep(0);
      return;
    }

    if (currentStep === 1 && !validatePlan()) {
      showStep(1);
      return;
    }

   
    currentStep = Math.min(currentStep + 1, steps.length - 1);
    showStep(currentStep);

    
    if (currentStep === 3) updateSummary();
  } finally {
    isNavigating = false;
  }
});

btnBack.addEventListener('click', () => {
  if (isNavigating) return;
  if (currentStep > 0) {
    currentStep--;
    showStep(currentStep);
  }
});

btnConfirm.addEventListener('click', () => {
  steps.forEach(item => item.form.classList.remove('active'));
  buttonContainer.classList.add('hidden');
  confirmationPage.style.display = 'flex';
});


const changeBtn = document.querySelector('.btn-change');
if (changeBtn) {
  changeBtn.addEventListener('click', () => {
    currentStep = 1;
    showStep(currentStep);
  });
}


planToggle.addEventListener('change', () => {
  updatePlanPrices();
  updateAddonPrices();
  if (currentStep === 3) updateSummary();
});

planToggle.checked = false;
updatePlanPrices();
updateAddonPrices();


const btnHome = document.querySelector('.btn-home');
if (btnHome) {
  btnHome.addEventListener('click', () => {
    currentStep = 0;
    confirmationPage.style.display = 'none';
    showStep(currentStep);
    document.querySelectorAll('form').forEach(f => f.reset());
    planToggle.checked = false;
    updatePlanPrices();
    updateAddonPrices();
  });
}

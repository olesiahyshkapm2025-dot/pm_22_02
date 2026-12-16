'use strict';

const printBtn = document.querySelector('[data-print]');
if (printBtn) {
  printBtn.addEventListener('click', () => window.print());
}

// Функція підстановки повного імені користувача 
function setPersonName(elementId, fullName) {
  const nameElement = document.getElementById(elementId);
  if (nameElement) {
    nameElement.textContent = fullName;
  }
}

//Функція згортання/розгортання блоків по кліку на стрілку
function initBlockToggles() {
  const arrows = document.querySelectorAll('.toggle-arrow');

  arrows.forEach((arrow) => {
    arrow.addEventListener('click', () => {
      const targetId = arrow.getAttribute('data-target');
      const contentBlock = document.getElementById(targetId);

      if (contentBlock) {
        contentBlock.classList.toggle('is-hidden');
        arrow.classList.toggle('rotated');
      }
    });
  });
}

// Функція динамічного рендеру навичок з попереднім очищенням контейнера
function renderSkills(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container || !Array.isArray(items)) return;

  // Очищення вмісту контейнера перед вставленням
  container.innerHTML = '';

  items.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${item.name}</span>
      <div class="progress">
        <div class="progress-bar" style="width: ${item.level}%;"></div>
      </div>
    `;
    container.appendChild(li);
  });
}

function showServiceMessage(containerId, message) {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = `<li class="load-error">${message}</li>`;
  }
}
async function fetchJsonData(paths) {
  for (const path of paths) {
    try {
      const response = await fetch(path);
      if (response.ok) {
        return await response.json();
      }
    } catch (_) {
    }
  }
  throw new Error('Не вдалося завантажити data.json');
}

async function loadLab5Data() {
  try {
    const data = await fetchJsonData(['data.json', './data.json', 'src/data.json']);

    if (data.person) {
      const firstName = data.person.firstName || '';
      const lastName = data.person.lastName || '';
      setPersonName('personName', `${firstName} ${lastName}`.trim());
    }

    if (data.skills) {
      renderSkills('skills-content', data.skills);
    }
  } catch (error) {
    console.error('AJAX error:', error);
    showServiceMessage(
      'skills-content',
      'Помилка завантаження даних. Запустіть сторінку через локальний сервер.'
    );
  }
}

// Виклик функцій після завантаження документа
document.addEventListener('DOMContentLoaded', () => {
  initBlockToggles();
  loadLab5Data();
});
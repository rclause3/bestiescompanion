(() => {
  const chatPanel = document.querySelector('#chatPanel');
  const chatToggle = document.querySelector('#chatToggle');
  const chatClose = document.querySelector('#chatClose');
  const chatForm = document.querySelector('#chatForm');
  const chatInput = document.querySelector('#chatInput');
  const messages = document.querySelector('#messages');
  const modalBackdrop = document.querySelector('#modalBackdrop');
  const modalTitle = document.querySelector('#modalTitle');
  const modalEyebrow = document.querySelector('#modalEyebrow');
  const modalContent = document.querySelector('#modalContent');
  let socket = null;
  let anonymousToken = null;

  async function openChat() {
    chatPanel.classList.add('open');
    chatPanel.setAttribute('aria-hidden', 'false');
    chatToggle.setAttribute('aria-expanded', 'true');
    chatInput.focus();

    if (!socket) {
      try {
        if (!anonymousToken) {
          const response = await fetch('/api/token', { cache: 'no-store' });
          if (response.ok) anonymousToken = (await response.json()).token;
        }
        socket = io();
        socket.on('chat message', (message) => {
          const item = document.createElement('div');
          item.className = 'message';
          item.textContent = message;
          messages.appendChild(item);
          messages.scrollTop = messages.scrollHeight;
        });
      } catch (error) {
        console.warn('Chat connection unavailable');
      }
    }
  }

  function closeChat() {
    chatPanel.classList.remove('open');
    chatPanel.setAttribute('aria-hidden', 'true');
    chatToggle.setAttribute('aria-expanded', 'false');
  }

  chatToggle.addEventListener('click', openChat);
  chatClose.addEventListener('click', closeChat);
  document.querySelector('#communityChat').addEventListener('click', openChat);

  chatForm.onsubmit = (event) => {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    if (socket) socket.emit('chat message', text);
    const item = document.createElement('div');
    item.className = 'message mine';
    item.textContent = text;
    messages.appendChild(item);
    chatInput.value = '';
    messages.scrollTop = messages.scrollHeight;
  };

  function openModal(title, eyebrow, content) {
    modalTitle.textContent = title;
    modalEyebrow.textContent = eyebrow;
    modalContent.innerHTML = content;
    modalBackdrop.hidden = false;
  }

  document.querySelector('#modalClose').addEventListener('click', () => {
    modalBackdrop.hidden = true;
  });
  modalBackdrop.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) modalBackdrop.hidden = true;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      modalBackdrop.hidden = true;
      closeChat();
    }
  });

  document.querySelector('#checkInButton').addEventListener('click', () => {
    openModal('How are you feeling?', 'Check-in', `
      <p>Choose the number that feels closest right now.</p>
      <div class="checkin-options" id="checkInOptions">
        ${[1,2,3,4,5].map(number => `<button type="button" data-level="${number}" aria-label="Level ${number}">${number}</button>`).join('')}
      </div>
      <p id="checkInResult" aria-live="polite"></p>
    `);
    document.querySelector('#checkInOptions').addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      document.querySelectorAll('#checkInOptions button').forEach(item => item.classList.remove('selected'));
      button.classList.add('selected');
      document.querySelector('#checkInResult').textContent = Number(button.dataset.level) < 4
        ? 'Thank you for noticing. Try one small grounding tool below.'
        : 'That sounds close to the limit. A slow breath and a smaller step may help.';
    });
  });

  document.querySelectorAll('.tool-card').forEach(card => {
    card.addEventListener('click', () => {
      const tool = card.dataset.tool;
      if (tool === 'breathe') {
        openModal('Follow the circle', 'Breathing', `
          <div class="breathing-circle" id="breathingText">Breathe in</div>
          <p style="text-align:center">If it doesn't feel comfortable, stop and breathe normally.</p>
        `);
        const breathingText = document.querySelector('#breathingText');
        let inhale = true;
        setInterval(() => {
          inhale = !inhale;
          breathingText.textContent = inhale ? 'Breathe in' : 'Breathe out';
        }, 4000);
      }
      if (tool === 'ground') {
        openModal('Return to the present', '5-4-3-2-1', `
          <div class="ground-list">
            <div><strong>5</strong><span>Things you can see</span></div>
            <div><strong>4</strong><span>Things you can feel</span></div>
            <div><strong>3</strong><span>Things you can hear</span></div>
            <div><strong>2</strong><span>Things you can smell</span></div>
            <div><strong>1</strong><span>Thing you are grateful for</span></div>
          </div>
        `);
      }
      if (tool === 'step') {
        openModal('Choose one small step', 'Gentle plan', `
          <form class="step-form" id="stepForm">
            <label for="stepInput">What feels manageable in the next 10 minutes?</label>
            <input id="stepInput" maxlength="120" required placeholder="Example: stand near the door">
            <button type="submit">Make this my small step</button>
            <p id="stepResult" aria-live="polite"></p>
          </form>
        `);
        document.querySelector('#stepForm').addEventListener('submit', (event) => {
          event.preventDefault();
          const step = document.querySelector('#stepInput').value.trim();
          document.querySelector('#stepResult').textContent = `Today's step: ${step}`;
        });
      }
    });
  });
})();

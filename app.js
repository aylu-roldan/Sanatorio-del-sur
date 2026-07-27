/* ==========================================================================
   SANATORIO DEL SUR - APLICACIÓN ÚNICA UNIFICADA (ESTÁNDAR + SAAC + ALTO CONTRASTE)
   ========================================================================== */

let selectedSpecialty = "Cardiología";
let selectedDoctor = "Dr. Juan García";
let selectedDate = "Sábado, 25 de Julio de 2026";
let selectedTime = "10:00 hs.";

let assistantStep = 0;
let isAssistantActive = false;
let manualStop = false;
let isSpeakingBot = false;
let isDarkMode = false;
let currentAppMode = 'standard';

const synth = window.speechSynthesis;
let recognition = null;
let isListening = false;

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = 'es-AR';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = function(event) {
    if (isSpeakingBot) return;
    const transcript = event.results[0][0].transcript.trim();
    if (transcript.length > 0) {
      processVoiceInput(transcript);
    }
  };

  recognition.onend = function() {
    isListening = false;
    if (isAssistantActive && !manualStop && !isSpeakingBot) {
      setTimeout(() => {
        if (isAssistantActive && !manualStop && !isSpeakingBot) {
          startListening();
        }
      }, 400);
    }
  };

  recognition.onerror = function() {
    isListening = false;
    if (isAssistantActive && !manualStop && !isSpeakingBot) {
      setTimeout(() => {
        if (isAssistantActive && !manualStop && !isSpeakingBot) {
          startListening();
        }
      }, 600);
    }
  };
}

/* CAMBIO DE MODO 100% INSTANTÁNEO Y SIN ERRORES (PANTALLAS 2 Y 3 UNIFICADAS) */
function switchAppMode(mode) {
  currentAppMode = mode;
  toggleMenu(false);

  const standardView2 = document.getElementById('standard-specialty-view');
  const saacView2 = document.getElementById('saac-specialty-view');

  const standardView3 = document.getElementById('standard-booking-view');
  const saacView3 = document.getElementById('saac-booking-view');

  const btnStandard = document.getElementById('btn-mode-standard');
  const btnSaac = document.getElementById('btn-mode-saac');

  if (mode === 'saac') {
    if (standardView2) standardView2.style.display = 'none';
    if (saacView2) saacView2.style.display = 'grid';

    if (standardView3) standardView3.style.display = 'none';
    if (saacView3) saacView3.style.display = 'block';

    if (btnStandard) btnStandard.classList.remove('active-mode');
    if (btnSaac) btnSaac.classList.add('active-mode');
  } else {
    if (standardView2) standardView2.style.display = 'flex';
    if (saacView2) saacView2.style.display = 'none';

    if (standardView3) standardView3.style.display = 'block';
    if (saacView3) saacView3.style.display = 'none';

    if (btnStandard) btnStandard.classList.add('active-mode');
    if (btnSaac) btnSaac.classList.remove('active-mode');
  }
}

function toggleMenu(open) {
  const overlay = document.getElementById('hamburger-overlay');
  const drawer = document.getElementById('hamburger-drawer');

  if (!overlay || !drawer) return;

  if (open === undefined) {
    open = !drawer.classList.contains('active');
  }

  if (open) {
    overlay.classList.add('active');
    drawer.classList.add('active');
  } else {
    overlay.classList.remove('active');
    drawer.classList.remove('active');
  }
}

function toggleHighContrast() {
  const emulator = document.getElementById('app-emulator');
  const toggleCheckbox = document.getElementById('toggle-dark-mode');

  isDarkMode = !isDarkMode;

  if (isDarkMode) {
    if (emulator) emulator.classList.add('dark-mode');
    if (toggleCheckbox) toggleCheckbox.checked = true;
  } else {
    if (emulator) emulator.classList.remove('dark-mode');
    if (toggleCheckbox) toggleCheckbox.checked = false;
  }
}

function speakText(text, onEndCallback) {
  if (!synth) return;

  isSpeakingBot = true;

  if (recognition) {
    try { recognition.abort(); } catch(e) {}
    isListening = false;
  }

  synth.cancel();

  const cleanText = text.replace(/<[^>]*>?/gm, '');
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'es-AR';
  utterance.rate = 0.95;
  utterance.pitch = 1.0;

  utterance.onend = function() {
    setTimeout(() => {
      isSpeakingBot = false;

      if (isAssistantActive && !manualStop) {
        if (onEndCallback) {
          onEndCallback();
        } else {
          startListening();
        }
      }
    }, 1000);
  };

  synth.speak(utterance);
}

function goToScreen(screenNumber) {
  if (synth) synth.cancel();
  if (recognition) { try { recognition.abort(); } catch(e) {} }

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

  if (screenNumber === 'assistant') {
    const assistantScreen = document.getElementById('screen-assistant');
    if (assistantScreen) assistantScreen.classList.add('active');
    
    isAssistantActive = true;
    manualStop = false;
    
    updateListeningUI(true);
    resetAssistantFlow();
  } else {
    isAssistantActive = false;
    manualStop = true;
    isSpeakingBot = false;
    updateListeningUI(false);

    const target = document.getElementById(`screen-${screenNumber}`);
    if (target) target.classList.add('active');
  }

  if (screenNumber === 4) {
    updateSummary();
  }
}

function resetAssistantFlow() {
  assistantStep = 0;
  manualStop = false;
  isSpeakingBot = false;
  if (synth) synth.cancel();

  const chatContainer = document.getElementById('chat-dynamic-container');
  if (chatContainer) {
    chatContainer.innerHTML = '';
  }

  appendChatBubble('bot', 'Hola, soy el asistente de voz del Sanatorio del Sur.<br>¿En qué puedo ayudarte?');

  setTimeout(() => {
    speakText("Hola, soy el asistente de voz del Sanatorio del Sur. ¿En qué puedo ayudarte?", () => {
      startListening();
    });
  }, 400);
}

function startListening() {
  if (!isAssistantActive || manualStop || isSpeakingBot) return;

  if (recognition) {
    try {
      recognition.start();
      isListening = true;
    } catch (e) {
      isListening = true;
    }
  }
}

function stopListening() {
  manualStop = true;
  isAssistantActive = false;
  isSpeakingBot = false;

  if (synth) synth.cancel();
  if (recognition) {
    try { recognition.abort(); } catch(e) {}
  }
  
  isListening = false;
  updateListeningUI(false);
  goToScreen(1);
}

function updateListeningUI(active) {
  const statusText = document.querySelector('.listening-bold-text');
  const sphere = document.querySelector('.voice-sphere-glowing');

  if (active || isAssistantActive) {
    if (statusText) statusText.textContent = "Escuchando...";
    if (sphere) sphere.style.animation = "pulse-sphere 1.4s infinite ease-in-out";
  } else {
    if (statusText) statusText.textContent = "Asistente pausado";
    if (sphere) sphere.style.animation = "none";
  }
}

function appendChatBubble(role, text) {
  const chatContainer = document.getElementById('chat-dynamic-container');
  if (!chatContainer) return;

  const row = document.createElement('div');
  row.className = `chat-bubble-row ${role === 'user' ? 'user-row' : ''}`;

  if (role === 'bot') {
    row.innerHTML = `
      <div class="bot-avatar-material">
        <span class="material-symbols-outlined" style="font-size:18px;">smart_toy</span>
      </div>
      <div class="chat-bubble bot-bubble">${text}</div>
    `;
  } else {
    row.innerHTML = `<div class="chat-bubble user-bubble">${text}</div>`;
  }

  chatContainer.appendChild(row);
  
  const contentBody = document.querySelector('#screen-assistant .content-body');
  if (contentBody) contentBody.scrollTop = contentBody.scrollHeight;
}

function processVoiceInput(textInput) {
  if (isSpeakingBot) return;

  appendChatBubble('user', textInput);
  const cleanInput = textInput.toLowerCase();

  setTimeout(() => {
    if (assistantStep === 0) {
      assistantStep = 1;
      const botMsg = "¿Con qué especialidad necesitas el turno? Tenemos Cardiología, Neurología o Medicina General.";
      appendChatBubble('bot', botMsg);
      speakText(botMsg);

    } else if (assistantStep === 1) {
      selectedSpecialty = cleanInput.includes('neuro') ? 'Neurología' : 'Cardiología';
      assistantStep = 2;
      const botMsg = `Excelente. En ${selectedSpecialty} están disponibles el Dr. Juan García y la Dra. Lucía Ruiz. ¿Con quién deseas atenderte?`;
      appendChatBubble('bot', botMsg);
      speakText(botMsg);

    } else if (assistantStep === 2) {
      selectedDoctor = cleanInput.includes('lucía') || cleanInput.includes('lucia') ? 'Dra. Lucía Ruiz' : 'Dr. Juan García';
      assistantStep = 3;
      const botMsg = `Perfecto. Para el ${selectedDoctor} tenemos fechas disponibles el Sábado 25 de Julio de 2026 y el Lunes 27 de Julio de 2026. ¿Qué fecha prefieres?`;
      appendChatBubble('bot', botMsg);
      speakText(botMsg);

    } else if (assistantStep === 3) {
      if (cleanInput.includes('27')) {
        selectedDate = "Lunes, 27 de Julio de 2026";
      } else {
        selectedDate = "Sábado, 25 de Julio de 2026";
      }
      assistantStep = 4;
      const botMsg = `Para el ${selectedDate} los horarios disponibles son a las 09:00, 10:00 o 11:30 hs. ¿Cuál te conviene?`;
      appendChatBubble('bot', botMsg);
      speakText(botMsg);

    } else if (assistantStep === 4) {
      if (cleanInput.includes('9') || cleanInput.includes('09')) selectedTime = "09:00 hs.";
      else if (cleanInput.includes('11')) selectedTime = "11:30 hs.";
      else selectedTime = "10:00 hs.";

      assistantStep = 5;

      const botSummaryMsg = `¡Perfecto! Tu turno ha sido confirmado con éxito para el ${selectedDate} a las ${selectedTime} con el ${selectedDoctor} en el consultorio 4. Te enviamos un recordatorio a tu correo electrónico. ¿Deseas solicitar otro turno o finalizar la operación?`;

      appendChatBubble('bot', botSummaryMsg);
      speakText(botSummaryMsg, () => startListening());

    } else if (assistantStep === 5) {
      if (cleanInput.includes('otro') || cleanInput.includes('nuevo') || cleanInput.includes('sí') || cleanInput.includes('si')) {
        assistantStep = 1;
        const restartMsg = "¡Con gusto! Comencemos a agendar un nuevo turno. ¿Con qué especialidad necesitas el turno?";
        appendChatBubble('bot', restartMsg);
        speakText(restartMsg);
      } else {
        assistantStep = 6;
        const goodbyeMsg = "¡Muchas gracias por utilizar el servicio de voz del Sanatorio del Sur! Que tengas un excelente día. Hasta luego.";
        appendChatBubble('bot', goodbyeMsg);
        
        speakText(goodbyeMsg, () => {
          manualStop = true;
          isAssistantActive = false;
          updateListeningUI(false);
        });
      }
    }
  }, 400);
}

function selectCard(element, specialtyName) {
  document.querySelectorAll('.specialty-card, .saac-card-button').forEach(c => c.classList.remove('selected'));
  element.classList.add('selected');
  selectedSpecialty = specialtyName;

  const headerTitle = document.getElementById('title-spec-header');
  if (headerTitle) {
    headerTitle.textContent = specialtyName;
  }
}

function selectSaacDoctor(element, doctorName) {
  document.querySelectorAll('.doc-card-saac').forEach(d => d.classList.remove('selected'));
  element.classList.add('selected');
  selectedDoctor = doctorName;
}

function selectSaacDay(element, dateStr) {
  document.querySelectorAll('.day-card-saac').forEach(d => d.classList.remove('selected'));
  element.classList.add('selected');
  selectedDate = dateStr;
}

function selectDate(element, dayNum) {
  if (element.classList.contains('muted')) return;
  document.querySelectorAll('.day-num-cell').forEach(d => d.classList.remove('selected'));
  element.classList.add('selected');
  
  const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const dateObj = new Date(2026, 6, parseInt(dayNum));
  const nameDay = dayNames[dateObj.getDay()];
  
  selectedDate = `${nameDay}, ${dayNum} de Julio de 2026`;
}

function selectTime(element, timeStr) {
  document.querySelectorAll('.time-chip-btn, .time-btn-saac').forEach(t => t.classList.remove('selected'));
  element.classList.add('selected');
  selectedTime = timeStr;
}

function updateSummary() {
  const outDoc = document.getElementById('out-doctor');
  const outSpec = document.getElementById('out-specialty');
  const outDate = document.getElementById('out-date');
  const outTime = document.getElementById('out-time');

  if (outDoc) outDoc.textContent = selectedDoctor;
  if (outSpec) outSpec.textContent = selectedSpecialty;
  if (outDate) outDate.textContent = selectedDate;
  if (outTime) outTime.textContent = selectedTime;
}

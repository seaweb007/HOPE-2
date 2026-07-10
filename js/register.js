/* ==========================================================================
   REGISTER.JS — multi-step registration form
   Handles step navigation, validation, and submission to Google Sheets
   via a Google Apps Script Web App endpoint.

   ---------------------------------------------------------------------
   SETUP INSTRUCTIONS (Google Sheets integration)
   ---------------------------------------------------------------------
   1. Create a new Google Sheet. Add a header row matching the field
      names sent below (see FIELD ORDER comment near submitForm()).
   2. Open Extensions > Apps Script and paste the contents of the
      "Apps Script" block at the bottom of this file into Code.gs.
   3. Click Deploy > New deployment > type: Web app.
        - Execute as: Me
        - Who has access: Anyone
   4. Copy the deployment URL and paste it into GOOGLE_SHEETS_ENDPOINT
      below.
   5. Redeploy (Deploy > Manage deployments > Edit > New version) any
      time you change Code.gs.
   ========================================================================== */

const GOOGLE_SHEETS_ENDPOINT = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('registerForm');
  if (!form) return;

  const steps = Array.from(form.querySelectorAll('.form-step'));
  const indicatorSteps = Array.from(document.querySelectorAll('.step-indicator .step'));
  const nextBtns = form.querySelectorAll('[data-action="next"]');
  const prevBtns = form.querySelectorAll('[data-action="prev"]');
  const successPanel = document.getElementById('successPanel');
  let current = 0;

  function showStep(index) {
    steps.forEach((step, i) => step.classList.toggle('active', i === index));
    indicatorSteps.forEach((ind, i) => {
      ind.classList.toggle('active', i === index);
      ind.classList.toggle('done', i < index);
    });
    current = index;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function validateStep(index) {
    const step = steps[index];
    let valid = true;
    step.querySelectorAll('input[required], select[required], textarea[required]').forEach(field => {
      const group = field.closest('.form-group');
      const isValid = field.type === 'checkbox' ? field.checked : field.value.trim() !== '';
      if (group) group.classList.toggle('invalid', !isValid);
      if (!isValid) valid = false;
    });
    return valid;
  }

  nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (validateStep(current) && current < steps.length - 1) {
        showStep(current + 1);
      }
    });
  });

  prevBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (current > 0) showStep(current - 1);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateStep(current)) return;

    const submitBtn = form.querySelector('.submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner spin"></i> Submitting...';

    const data = new FormData(form);
    // FIELD ORDER expected by the Apps Script / Sheet header row:
    // Timestamp | PlayerName | PlayerDOB | Program | ParentName | ParentPhone |
    // ParentEmail | MedicalNotes | EmergencyContact | EmergencyPhone | Consent
    const payload = {
      timestamp: new Date().toISOString(),
      playerName: data.get('playerName') || '',
      playerDob: data.get('playerDob') || '',
      program: data.get('program') || '',
      parentName: data.get('parentName') || '',
      parentPhone: data.get('parentPhone') || '',
      parentEmail: data.get('parentEmail') || '',
      medicalNotes: data.get('medicalNotes') || '',
      emergencyContact: data.get('emergencyContact') || '',
      emergencyPhone: data.get('emergencyPhone') || '',
      consent: data.get('consent') ? 'Yes' : 'No'
    };

    submitForm(payload)
      .then(() => {
        form.classList.add('hidden');
        document.querySelector('.step-indicator').classList.add('hidden');
        successPanel.classList.remove('hidden');
      })
      .catch(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit Registration';
        alert('Something went wrong submitting your registration. Please try again or contact us directly on WhatsApp.');
      });
  });

  function submitForm(payload) {
    // If the endpoint hasn't been configured yet, resolve locally so the
    // demo flow (success screen) still works during development.
    if (GOOGLE_SHEETS_ENDPOINT.includes('YOUR_DEPLOYMENT_ID')) {
      console.warn('Google Sheets endpoint not configured — see setup instructions at the top of register.js. Payload:', payload);
      return Promise.resolve();
    }
    return fetch(GOOGLE_SHEETS_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors', // Apps Script web apps commonly require no-cors from the browser
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }

  showStep(0);
});

/* ==========================================================================
   APPS SCRIPT (paste into Code.gs in your Google Sheet's Apps Script editor)
   ==========================================================================

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    data.timestamp,
    data.playerName,
    data.playerDob,
    data.program,
    data.parentName,
    data.parentPhone,
    data.parentEmail,
    data.medicalNotes,
    data.emergencyContact,
    data.emergencyPhone,
    data.consent
  ]);

  // Optional: email notification to the academy
  MailApp.sendEmail({
    to: "hopebasketballacademy7@gmail.com",
    subject: "New Registration: " + data.playerName,
    body: "New player registration received.\n\n" +
          "Player: " + data.playerName + "\n" +
          "Program: " + data.program + "\n" +
          "Parent: " + data.parentName + " (" + data.parentPhone + ")\n" +
          "Email: " + data.parentEmail
  });

  return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}

========================================================================== */

// 🌐 Detect language
const urlParams = new URLSearchParams(window.location.search);
const lang = urlParams.get("lang") || "en";

// 🔢 State
let step = -1;
let currentForm = null; // "PAN" or "VOTER"
let panFormData = {};
let voterFormData = {};

// 🌍 Texts
const texts = {
  en: {
    title: "AI Government Form Assistant",
    greeting: "Hello 👋 Which form do you want to apply for?",
    panStart: "Great 👍 Let’s start your PAN Card application.",
    voterStart: "🗳️ Starting Voter ID application (basic)",
    panQuestions: [
      "Please enter your full name as per Aadhaar",
      "Enter your Date of Birth (DD/MM/YYYY)",
      "Enter your Mobile Number",
      "Enter your Aadhaar Number"
    ],
    voterQuestions: [
      "Enter your full name",
      "Enter your age",
      "Enter your city/village"
    ],
    voterComing: "🟡 Voter ID full submission coming soon",
    onlyForms: "I can currently help with PAN Card , Adhaar Upload and basic Voter ID.",
    done: "✅ Form data collected successfully!"
  },
  hi: {
    title: "एआई सरकारी फॉर्म सहायक",
    greeting: "नमस्ते 👋 आप कौन सा फॉर्म भरना चाहते हैं?",
    panStart: "बहुत बढ़िया 👍 आइए पैन कार्ड आवेदन शुरू करें।",
    voterStart: "🗳️ मतदाता ID आवेदन शुरू (बेसिक)",
    panQuestions: [
      "आधार के अनुसार अपना पूरा नाम दर्ज करें",
      "अपनी जन्म तिथि दर्ज करें (DD/MM/YYYY)",
      "अपना मोबाइल नंबर दर्ज करें",
      "अपना आधार नंबर दर्ज करें"
    ],
    voterQuestions: [
      "अपना पूरा नाम दर्ज करें",
      "अपनी उम्र दर्ज करें",
      "अपना शहर / गांव दर्ज करें"
    ],
    voterComing: "🟡 मतदाता ID सबमिशन जल्द आ रहा है",
    onlyForms: "फिलहाल मैं पैन कार्ड, आधार अपलोड और बेसिक मतदाता ID में मदद कर सकता हूँ।",
    done: "✅ फॉर्म की जानकारी सेव हो गई है!"
  }
};

const panQuestions = texts[lang].panQuestions;
const voterQuestions = texts[lang].voterQuestions;

// ✅ DOM SAFE LOAD
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("title").innerText = texts[lang].title;
  addMessage(texts[lang].greeting, "bot");
});

// 📨 Send message
function sendMessage(voiceText = null) {
  const input = document.getElementById("userInput");
  const message = voiceText || input.value;
  if (message.trim() === "") return;

  addMessage(message, "user");
  input.value = "";

  const msg = message.toLowerCase();

  const isPan = msg.includes("pan") || msg.includes("पैन");
  const isVoter = msg.includes("voter") || msg.includes("मतदाता");

  // 🚦 Intent detection
  if (step === -1) {
    if (isPan) {
      currentForm = "PAN";
      step = 0;
      panFormData = {};
      addMessage(texts[lang].panStart, "bot");
      addMessage(panQuestions[step], "bot");
    }
    else if (isVoter) {
      currentForm = "VOTER";
      step = 0;
      voterFormData = {};
      addMessage(texts[lang].voterStart, "bot");
      addMessage(voterQuestions[step], "bot");
    }
    else {
      addMessage(texts[lang].onlyForms, "bot");
    }
    return;
  }

  // 📄 Collect PAN data
  if (currentForm === "PAN") {
    panFormData[`field${step + 1}`] = message;
    step++;

    if (step < panQuestions.length) {
      addMessage(panQuestions[step], "bot");
    } else {
      addMessage(texts[lang].done, "bot");
      addMessage("📄 " + JSON.stringify(panFormData, null, 2), "bot");
      step = -1;
      currentForm = null;
    }
  }

  // 🗳️ Collect Voter data
  else if (currentForm === "VOTER") {
    voterFormData[`field${step + 1}`] = message;
    step++;

    if (step < voterQuestions.length) {
      addMessage(voterQuestions[step], "bot");
    } else {
      addMessage(texts[lang].voterComing, "bot");
      addMessage("📄 " + JSON.stringify(voterFormData, null, 2), "bot");
      step = -1;
      currentForm = null;
    }
  }
}

// 💬 Add message
function addMessage(text, type) {
  const chatBox = document.getElementById("chatBox");
  const msg = document.createElement("div");
  msg.className = type;
  msg.innerText = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// 🎤 Voice
function startVoice() {
  const recognition = new webkitSpeechRecognition();
  recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
  recognition.onresult = e => sendMessage(e.results[0][0].transcript);
  recognition.start();
}

// 📤 Submit PAN (unchanged)
function submitForm() {
  fetch("/generate-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body:
      "name=" + panFormData.field1 +
      "&dob=" + panFormData.field2 +
      "&mobile=" + panFormData.field3 +
      "&aadhaar=" + panFormData.field4
  })
  .then(r => r.text())
  .then(msg => addMessage(msg, "bot"));
}

// 🟢 Aadhaar OCR → Auto‑Fill Chat (unchanged)
function uploadAadhaar() {
  const fileInput = document.getElementById("aadhaarFile");

  if (!fileInput || !fileInput.files.length) {
    addMessage("❌ Please select Aadhaar image", "bot");
    return;
  }

  addMessage("⏳ Processing Aadhaar image...", "bot");

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  fetch("/ocr-aadhaar", { method: "POST", body: formData })
    .then(res => res.json())
    .then(data => {

      // ALWAYS show result
      addMessage("📄 Aadhaar OCR Result:", "bot");

      addMessage(
        "Name: " + (data.name || "Not detected") + "\n" +
        "DOB: " + (data.dob || "Not detected") + "\n" +
        "Aadhaar: " + (data.aadhaar || "Not detected"),
        "bot"
      );

      // Fill detected fields only
      if (data.name) panFormData.field1 = data.name;
      if (data.dob) panFormData.field2 = data.dob;
      if (data.aadhaar) panFormData.field4 = data.aadhaar;

      step = 2; // ask for mobile number
      addMessage("📱 Please enter your mobile number", "bot");
    })
    .catch(err => {
      console.error(err);
      addMessage("❌ OCR service error. Please try again.", "bot");
    });
}

  if (currentForm === "VOTER") {
    voterFormData[`field${step + 1}`] = message;
    step++;

    if (step < voterQuestions.length) {
      addMessage(voterQuestions[step], "bot");
    } else {
      addMessage(texts[lang].voterComing, "bot");
      step = -1;
      currentForm = null;
    }
  }
}

// Add message
function addMessage(text, type) {
  const chatBox = document.getElementById("chatBox");
  const msg = document.createElement("div");
  msg.className = type;
  msg.innerText = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// 🎤 FIXED MIC FUNCTION
function startVoice() {
  if (!('webkitSpeechRecognition' in window)) {
    alert("❌ Voice not supported in this browser");
    return;
  }

  const recognition = new webkitSpeechRecognition();
  recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";

  recognition.onstart = () => {
    addMessage("🎤 Listening...", "bot");
  };

  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    sendMessage(text);
  };

  recognition.onerror = (event) => {
    console.error(event);
    addMessage("❌ Mic error: " + event.error, "bot");
  };

  recognition.start();
}

// Submit form
function submitForm() {
  fetch("/generate-pdf", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body:
      "name=" + panFormData.field1 +
      "&dob=" + panFormData.field2 +
      "&mobile=" + panFormData.field3 +
      "&aadhaar=" + panFormData.field4
  })
    .then(r => r.text())
    .then(msg => addMessage(msg, "bot"));
}

// Upload Aadhaar
function uploadAadhaar() {
  const fileInput = document.getElementById("aadhaarFile");

  if (!fileInput.files.length) {
    addMessage("❌ Please select Aadhaar image", "bot");
    return;
  }

  addMessage("⏳ Processing Aadhaar image...", "bot");

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  fetch("/ocr-aadhaar", {
    method: "POST",
    body: formData
  })
    .then(res => res.json())
    .then(data => {
      addMessage(
        "Name: " + (data.name || "Not detected") + "\n" +
        "DOB: " + (data.dob || "Not detected") + "\n" +
        "Aadhaar: " + (data.aadhaar || "Not detected"),
        "bot"
      );

      if (data.name) panFormData.field1 = data.name;
      if (data.dob) panFormData.field2 = data.dob;
      if (data.aadhaar) panFormData.field4 = data.aadhaar;

      step = 2;
      addMessage("📱 Please enter your mobile number", "bot");
    })
    .catch(() => {
      addMessage("❌ OCR error", "bot");
    });
}
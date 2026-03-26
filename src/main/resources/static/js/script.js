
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


      addMessage("📄 Aadhaar OCR Result:", "bot");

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
    .catch(err => {
      console.error(err);
      addMessage("❌ OCR service error. Please try again.", "bot");
    });
}
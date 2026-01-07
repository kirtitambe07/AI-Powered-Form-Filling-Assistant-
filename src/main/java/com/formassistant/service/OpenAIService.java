package com.formassistant.service;

import org.springframework.stereotype.Service;

@Service
public class OpenAIService {

    // 🔹 SIMULATED AI (NO API, NO BILLING)
    public String askAI(String userMessage) {

        userMessage = userMessage.toLowerCase();

        if (userMessage.contains("pan")) {
            return "PAN application requires Aadhaar, correct DOB, and valid mobile number.";
        }

        if (userMessage.contains("aadhaar")) {
            return "Aadhaar number must be 12 digits and linked with mobile.";
        }

        if (userMessage.contains("dob")) {
            return "Please ensure DOB matches Aadhaar records.";
        }

        return "✅ PAN form data received successfully. Please verify details before submission.";
    }

    // 🔹 RAG + AI (still works, but simulated)
    public String getRagResponse(String question, String context) {
        return askAI(question + " " + context);
    }
}

package com.formassistant.controller;

import com.formassistant.model.PanSubmission;
import com.formassistant.service.PDFService;
import com.formassistant.service.PanSubmissionService;
import net.sourceforge.tess4j.ITesseract;
import net.sourceforge.tess4j.Tesseract;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpSession;   // ✅ SESSION IMPORT

import java.io.File;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Controller
public class FormController {

    @Autowired
    private PDFService pdfService;

    @Autowired
    private PanSubmissionService panSubmissionService;

    // ===============================
    // HOME
    // ===============================
    @GetMapping("/")
    public String home(Model model) {
        return "index";
    }

    // ===============================
    // OCR AADHAAR API (AUTO‑FILL CHAT)
    // ===============================
    @PostMapping("/ocr-aadhaar")
    @ResponseBody
    public Map<String, String> ocrAadhaar(@RequestParam("file") MultipartFile file) throws Exception {
        File tempFile = File.createTempFile("aadhaar", ".jpg");
        file.transferTo(tempFile);

        ITesseract tesseract = new Tesseract();
        tesseract.setDatapath("C:/Program Files/Tesseract-OCR/tessdata");
        tesseract.setLanguage("eng+hin");

        tesseract.setPageSegMode(1);
        tesseract.setOcrEngineMode(1);
        tesseract.setPageSegMode(6);
        tesseract.setOcrEngineMode(1);


        String text = tesseract.doOCR(tempFile);
        System.out.println("OCR TEXT:\n"+text);

        System.out.println("===== OCR RAW OUTPUT =====");
        System.out.println(text);
        System.out.println("==========================");
        text = text.replaceAll("[^0-9A-Za-z/\\- ]", " ");

        Map<String, String> data = new HashMap<>();
        data.put("name", extractName(text));
        data.put("dob", extractDob(text));
        data.put("aadhaar", extractAadhaar(text));
        data.put("rawText", text);   // 🔍 DEBUG


        if (data.get("aadhaar").isEmpty()) {
            data.put("aadhaar", "");
            data.put("warning", "⚠ Aadhaar not detected clearly. Please verify manually.");
        }
        return data;



    }

    // ===============================
    // PDF GENERATION + SAVE SUBMISSION
    // ===============================
    @PostMapping("/generate-pdf")
    @ResponseBody
    public String generatePdf(
            @RequestParam String name,
            @RequestParam String dob,
            @RequestParam String mobile,
            @RequestParam String aadhaar
    ) throws Exception {

        Map<String, String> map = new HashMap<>();
        map.put("name", name);
        map.put("dob", dob);
        map.put("mobile", mobile);
        map.put("aadhaar", aadhaar);

        // ✅ SAVE submission for Admin Dashboard
        panSubmissionService.save(
                new PanSubmission(name, dob, mobile, aadhaar)
        );

        pdfService.generatePanPdf(map);
        return "✅ Form PDF Generated successfully!";
    }

    // ===============================
    // 🔐 PROTECTED ADMIN DASHBOARD
    // ===============================
    @GetMapping("/admin")
    public String adminDashboard(Model model, HttpSession session) {

        Boolean isLoggedIn = (Boolean) session.getAttribute("adminLoggedIn");

        if (isLoggedIn == null || !isLoggedIn) {
            return "redirect:/admin-login";
        }

        model.addAttribute("submissions", panSubmissionService.getAll());
        return "admin";
    }

    // ===============================
    // 🔐 ADMIN LOGIN PAGE
    // ===============================
    @GetMapping("/admin-login")
    public String adminLoginPage() {
        return "admin-login";
    }

    // ===============================
    // 🔐 ADMIN LOGIN CHECK
    // ===============================
    @PostMapping("/admin-login")
    public String adminLogin(
            @RequestParam String username,
            @RequestParam String password,
            Model model,
            HttpSession session
    ) {
        if (username.equals("admin") && password.equals("admin123")) {
            session.setAttribute("adminLoggedIn", true);
            return "redirect:/admin";
        } else {
            model.addAttribute("error", "❌ Invalid Admin Credentials");
            return "admin-login";
        }
    }

    // ===============================
    // HELPER METHODS (OCR)
    // ===============================
    private String extractName(String text) {

        for (String line : text.split("\\n")) {

            line = line.trim();

            // Ignore useless lines
            if (line.length() < 4) continue;
            if (line.matches(".*\\d.*")) continue; // skip numbers
            if (line.toLowerCase().contains("government")) continue;
            if (line.toLowerCase().contains("india")) continue;
            if (line.toLowerCase().contains("dob")) continue;
            if (line.toLowerCase().contains("year")) continue;

            // Accept alphabetic names
            if (line.matches("[A-Za-z ]+")) {
                return line;
            }
        }
        return "";
    }
    // ===============================
// 🚪 ADMIN LOGOUT
// ===============================
    @GetMapping("/admin-logout")
    public String adminLogout(HttpSession session) {
        session.invalidate();   // clear admin session
        return "redirect:/admin-login";
    }
    private String extractDob(String text) {
        Pattern p = Pattern.compile("\\d{2}[-/]\\d{2}[-/]\\d{4}");
        Matcher m = p.matcher(text);
        return m.find() ? m.group() : "";
    }

    private String extractAadhaar(String text) {
        text = text.replaceAll("[^0-9]", "");
        if (text.length() >= 12) {
            return text.substring(0, 12);
        }
        return "";
    }
}
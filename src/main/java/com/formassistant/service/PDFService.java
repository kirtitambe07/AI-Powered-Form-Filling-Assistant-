package com.formassistant.service;

import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PDFService {

    public void generatePanPdf(Map<String, String> data) throws Exception {

        // ✅ Save PDF to Downloads folder
        String userHome = System.getProperty("user.home");
        String filePath = userHome + "/Downloads/filled_pan.pdf";

        PdfWriter writer = new PdfWriter(filePath);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        document.add(new Paragraph("PAN APPLICATION FORM"));
        document.add(new Paragraph(" "));
        document.add(new Paragraph("Name : " + data.get("name")));
        document.add(new Paragraph("Date of Birth : " + data.get("dob")));
        document.add(new Paragraph("Mobile : " + data.get("mobile")));
        document.add(new Paragraph("Aadhaar : " + data.get("aadhaar")));

        document.close();

        System.out.println("✅ PAN PDF generated at: " + filePath);
    }
}



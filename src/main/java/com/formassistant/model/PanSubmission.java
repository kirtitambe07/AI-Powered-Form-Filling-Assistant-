package com.formassistant.model;

public class PanSubmission {

    private String name;
    private String dob;
    private String mobile;
    private String aadhaar;

    public PanSubmission(String name, String dob, String mobile, String aadhaar) {
        this.name = name;
        this.dob = dob;
        this.mobile = mobile;
        this.aadhaar = aadhaar;
    }

    public String getName() {
        return name;
    }

    public String getDob() {
        return dob;
    }

    public String getMobile() {
        return mobile;
    }

    public String getAadhaar() {
        return aadhaar;
    }
}


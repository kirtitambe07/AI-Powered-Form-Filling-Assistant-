package com.formassistant.service;

import com.formassistant.model.PanSubmission;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class PanSubmissionService {

    private final List<PanSubmission> submissions = new ArrayList<>();

    public void save(PanSubmission submission) {
        submissions.add(submission);
    }

    public List<PanSubmission> getAll() {
        return submissions;
    }
}


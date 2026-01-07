package com.formassistant.service;

import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RAGService {

    private final List<String> panDocs;

    public RAGService() throws IOException {
        panDocs = Files.readAllLines(
                Paths.get("src/main/resources/data/pan.txt")
        );
    }

    public String getRelevantContext(String question) {
        return panDocs.stream()
                .limit(2)
                .collect(Collectors.joining("\n"));
    }
}



package com.formassistant.controller;

import com.formassistant.service.RAGService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final RAGService ragService;

    public ChatController(RAGService ragService) {
        this.ragService = ragService;
    }

    @PostMapping
    public String chat(@RequestParam String message) {
        return ragService.getRelevantContext(message);
    }
}

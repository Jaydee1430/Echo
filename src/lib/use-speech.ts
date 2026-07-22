"use client";

import { useState, useEffect, useCallback } from "react";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function useSpeech() {
  const [isListening, setIsListening] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setError("Speech recognition is not supported in this browser. Please use Chrome or Safari.");
        return;
      }
      
      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = "en-US";
      
      recog.onresult = (event: any) => {
        let currentFinal = "";
        let currentInterim = "";

        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentFinal += event.results[i][0].transcript + " ";
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }
        
        setFinalTranscript(currentFinal);
        setInterimTranscript(currentInterim);
      };

      recog.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        if (event.error !== "no-speech" && event.error !== "aborted") {
          setError(`Error: ${event.error}`);
        }
      };

      recog.onend = () => {
        setIsListening(false);
      };

      setRecognition(recog);

      return () => {
        try {
          recog.onresult = null;
          recog.onerror = null;
          recog.onend = null;
          recog.abort();
        } catch (e) {}
      };
    }
  }, []);

  const startListening = useCallback(() => {
    if (recognition && !isListening) {
      setFinalTranscript("");
      setInterimTranscript("");
      setError(null);
      try {
        recognition.start();
        setIsListening(true);
      } catch (err: any) {
        console.error("Speech recognition start error:", err);
      }
    }
  }, [recognition, isListening]);

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      try {
        recognition.stop();
      } catch (e) {}
      setIsListening(false);
    }
  }, [recognition, isListening]);

  const resetTranscript = useCallback(() => {
    setFinalTranscript("");
    setInterimTranscript("");
    setError(null);
  }, []);

  return {
    isListening,
    transcript: finalTranscript + interimTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript
  };
}

"use client";

import { useState, useRef, useCallback } from "react";

export interface RecordedAudioResult {
  audioBase64: string;
  mimeType: string;
}

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = useCallback(async () => {
    setError(null);
    setAudioBase64(null);
    audioChunksRef.current = [];

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Audio recording is not supported in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(100);
      setIsRecording(true);
    } catch (err: any) {
      console.error("Error starting recording:", err);
      setError(err.message || "Could not access microphone.");
      setIsRecording(false);
    }
  }, []);

  const stopRecording = useCallback((): Promise<RecordedAudioResult | null> => {
    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current;

      if (!mediaRecorder || mediaRecorder.state === "inactive") {
        setIsRecording(false);
        resolve(null);
        return;
      }

      mediaRecorder.onstop = () => {
        setIsRecording(false);
        const mimeType = mediaRecorder.mimeType || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });

        // Clean up media tracks
        mediaRecorder.stream.getTracks().forEach((track) => track.stop());

        if (audioBlob.size < 1500) {
          setError("No speech recorded. Please hold the button and speak into your microphone.");
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64Data = result.split(",")[1];
          setAudioBase64(base64Data);
          resolve({ audioBase64: base64Data, mimeType });
        };
        reader.onerror = () => {
          setError("Failed to process recorded audio.");
          resolve(null);
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorder.stop();
    });
  }, []);

  const resetAudio = useCallback(() => {
    setAudioBase64(null);
    setError(null);
    audioChunksRef.current = [];
  }, []);

  return {
    isRecording,
    audioBase64,
    error,
    startRecording,
    stopRecording,
    resetAudio,
  };
}

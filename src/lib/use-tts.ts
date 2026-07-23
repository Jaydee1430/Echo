"use client";

import { useCallback, useRef, useEffect } from "react";

export function useTTS() {
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const isUnlockedRef = useRef(false);

  // Pre-unlock browser audio context on initial user gesture (touch or click)
  const unlockAudio = useCallback(() => {
    if (typeof window === "undefined" || isUnlockedRef.current) return;
    try {
      if (!currentAudioRef.current) {
        currentAudioRef.current = new Audio();
      }
      // Play a tiny silent WAV snippet to activate browser audio permission
      currentAudioRef.current.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
      currentAudioRef.current
        .play()
        .then(() => {
          isUnlockedRef.current = true;
        })
        .catch(() => {});
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleUserGesture = () => {
      unlockAudio();
    };

    window.addEventListener("touchstart", handleUserGesture, { capture: true, once: true });
    window.addEventListener("click", handleUserGesture, { capture: true, once: true });

    return () => {
      window.removeEventListener("touchstart", handleUserGesture, { capture: true });
      window.removeEventListener("click", handleUserGesture, { capture: true });
    };
  }, [unlockAudio]);

  const speakText = useCallback(async (text: string) => {
    // Attempt audio unlock if not already done
    unlockAudio();

    if (!text || !text.trim()) return;

    // Sanitize markdown and emojis
    const sanitizedText = text
      .replace(/[*_#`~[\]()]/g, "")
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!sanitizedText) return;

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sanitizedText }),
      });

      if (!res.ok) {
        throw new Error("TTS endpoint request failed");
      }

      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);

      if (!currentAudioRef.current) {
        currentAudioRef.current = new Audio();
      }

      const audio = currentAudioRef.current;
      audio.pause();
      audio.src = audioUrl;

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        await playPromise;
      }
    } catch (err) {
      console.warn("Server TTS playback issue, attempting browser fallback:", err);

      // Fallback to browser SpeechSynthesis
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(sanitizedText);
        utterance.rate = 0.95;

        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = voices.find((v) => {
          const nameLower = v.name.toLowerCase();
          return (
            nameLower.includes("female") ||
            nameLower.includes("zira") ||
            nameLower.includes("samantha") ||
            nameLower.includes("google us english")
          );
        }) || voices.find((v) => v.lang.startsWith("en"));

        if (femaleVoice) utterance.voice = femaleVoice;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [unlockAudio]);

  const stopSpeaking = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return { speakText, stopSpeaking, unlockAudio };
}

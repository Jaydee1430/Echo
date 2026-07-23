const googleTTS = require("google-tts-api");

async function test() {
  const base64 = await googleTTS.getAudioBase64("Hello, this is a test of Google TTS.", {
    lang: "en",
    slow: false,
    host: "https://translate.google.com",
    timeout: 10000,
  });
  console.log("Success! Generated base64 length:", base64.length);
}

test().catch(console.error);

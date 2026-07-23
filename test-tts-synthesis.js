const { MsEdgeTTS, OUTPUT_FORMAT } = require("edge-tts-node");

async function testVoice(voiceName, locale) {
  const tts = new MsEdgeTTS({});
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, locale);
  const stream = tts.toStream("Hello, I am testing this voice model.");
  const chunks = [];
  for await (const chunk of stream) {
    if (chunk) chunks.push(Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  console.log(`Voice ${voiceName} generated buffer size: ${buffer.length}`);
}

async function run() {
  await testVoice("en-US-AvaNeural", "en-US");
  await testVoice("en-US-AndrewNeural", "en-US");
  await testVoice("en-GB-SoniaNeural", "en-GB");
}

run().catch(console.error);

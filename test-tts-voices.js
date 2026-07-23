const { MsEdgeTTS, OUTPUT_FORMAT } = require("edge-tts-node");

async function test() {
  const tts = new MsEdgeTTS({});
  const voices = await tts.getVoices();
  console.log("Voices count:", voices.length);
  const sampleVoices = voices.filter(v => v.Locale.startsWith("en-")).slice(0, 15);
  console.log("Sample English voices:", sampleVoices.map(v => ({ Name: v.Name, ShortName: v.ShortName })));
}

test().catch(console.error);

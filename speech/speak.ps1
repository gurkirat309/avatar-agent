# Long-running speech worker. One JSON request per stdin line, one JSON reply per stdout line.
#   in : {"id":1,"text":"Hello","rate":-2}
#   out: {"id":1,"wav":"<base64>","ms":812,"phones":[{"t":0,"d":60,"p":26},...]}  (p = SAPI phone id)
# Windows' own voice engine is used because it reports every phoneme with its exact
# audio position, which is what the mouth on screen is drawn from.
# Keep the output at 16 kHz: at other rates Windows reports positions scaled by rate/16000.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies System.Speech, System.Web.Extensions -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Speech.AudioFormat;
using System.Speech.Synthesis;
using System.Text;
using System.Web.Script.Serialization;

public static class Worker {
  public static void Run() {
    var json = new JavaScriptSerializer(); json.MaxJsonLength = int.MaxValue;
    var stdin = new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false));
    var stdout = new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)); stdout.AutoFlush = true;
    var format = new SpeechAudioFormatInfo(16000, AudioBitsPerSample.Sixteen, AudioChannel.Mono);
    using (var synth = new SpeechSynthesizer()) {
      try { synth.SelectVoiceByHints(VoiceGender.Female, VoiceAge.Adult, 0, new System.Globalization.CultureInfo("en-US")); } catch { }
      List<object> phones = null;
      synth.PhonemeReached += (s, e) => {
        phones.Add(new Dictionary<string, object> {
          { "t", Math.Round(e.AudioPosition.TotalMilliseconds) },
          { "d", Math.Round(e.Duration.TotalMilliseconds) },
          { "p", e.Phoneme.Length > 0 ? (int)e.Phoneme[0] : 7 } });
      };
      stdout.WriteLine("{\"ready\":true,\"voice\":" + json.Serialize(synth.Voice.Name) + "}");
      string line;
      while ((line = stdin.ReadLine()) != null) {
        if (line.Trim().Length == 0) continue;
        object id = null;
        try {
          var req = json.Deserialize<Dictionary<string, object>>(line);
          id = req["id"];
          phones = new List<object>();
          synth.Rate = Math.Max(-10, Math.Min(10, Convert.ToInt32(req["rate"])));
          using (var ms = new MemoryStream()) {
            synth.SetOutputToAudioStream(ms, format);
            synth.Speak((string)req["text"]);
            synth.SetOutputToNull();
            var pcm = ms.ToArray();
            stdout.WriteLine(json.Serialize(new Dictionary<string, object> {
              { "id", id }, { "ms", Math.Round(pcm.Length / 32.0) },
              { "wav", Convert.ToBase64String(Wav(pcm)) }, { "phones", phones } }));
          }
        } catch (Exception ex) {
          stdout.WriteLine(json.Serialize(new Dictionary<string, object> { { "id", id }, { "error", ex.Message } }));
        }
      }
    }
  }
  static byte[] Wav(byte[] pcm) {
    using (var ms = new MemoryStream()) using (var w = new BinaryWriter(ms)) {
      w.Write(Encoding.ASCII.GetBytes("RIFF")); w.Write(36 + pcm.Length);
      w.Write(Encoding.ASCII.GetBytes("WAVEfmt ")); w.Write(16); w.Write((short)1); w.Write((short)1);
      w.Write(16000); w.Write(32000); w.Write((short)2); w.Write((short)16);
      w.Write(Encoding.ASCII.GetBytes("data")); w.Write(pcm.Length); w.Write(pcm);
      w.Flush(); return ms.ToArray();
    }
  }
}
'@
[Worker]::Run()

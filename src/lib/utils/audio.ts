export type AudioAnalyser = {
    context: AudioContext;
    analyser: AnalyserNode;
    dataArray: Uint8Array<ArrayBuffer>;
    connect: () => void;
    disconnect: () => void;
  };
  
  export function createAnalyserFromElement(audioEl: HTMLAudioElement, fftSize = 2048): AudioAnalyser {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const context = new AudioCtx();
    const src = context.createMediaElementSource(audioEl);
    const analyser = context.createAnalyser();
    analyser.fftSize = fftSize;
    src.connect(analyser);
    analyser.connect(context.destination);
    const bufferLen = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(new ArrayBuffer(bufferLen));
  
    const connect = () => {
      try {
        if (context.state === "suspended") context.resume();
      } catch (e) {
        console.warn("resume failed", e);
      }
    };
  
    const disconnect = () => {
      try {
        analyser.disconnect();
        src.disconnect();
        // context.close(); // optional
      } catch (e) {}
    };
  
    return { context, analyser, dataArray, connect, disconnect };
  }
import React, { useEffect, useRef, useState } from "react";
import "./Voice.css";
import { getAccessToken } from "../../../interceptor";

const MAX_DURATION_SEC = 5 * 60;
const BAR_WIDTH = 3;
const BAR_GAP = 3;
const MIN_BAR_HEIGHT = 3;
const SAMPLE_INTERVAL_MS = 60;
const PREVIEW_BARS = 40;

interface VoiceRecorderProps {
  getUploadUrlEndpoint?: string;
  authToken?: string;
  onFileReady?: (file: File) => void;
  handleSend: () => void;
  setFiles: (file: File[]) => void;
  file: File[];
}

const formatTime = (totalSec: number): string => {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  getUploadUrlEndpoint = "/api/getUploadUrl",
  authToken = getAccessToken(),
  onFileReady,
  handleSend,
  setFiles,
  file,
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isSending] = useState<boolean>(false);
  const [elapsed, setElapsed] = useState<number>(0);
  const [error, setError] = useState<string>("");

  // Felvétel utáni előnézet
  const [recordedFile, setRecordedFile] = useState<File | null>(null);
  const [recordedDuration, setRecordedDuration] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [peaks, setPeaks] = useState<number[]>(
    new Array(PREVIEW_BARS).fill(0.15)
  );

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const cancelledRef = useRef<boolean>(false);
  const startedAtRef = useRef<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  const releaseAudio = (): void => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => undefined);
    }
    audioCtxRef.current = null;
  };

  // Unmount takarítás
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      const rec = mediaRecorderRef.current;
      if (rec && rec.state !== "inactive") rec.stop();
      releaseAudio();
    };
  }, []);

  // Ha a szülő kiürítette a fájlokat (pl. küldés után), az előnézet is tűnjön el
  useEffect(() => {
    if (!onFileReady && file.length === 0 && recordedFile && !isRecording) {
      setRecordedFile(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  // Lejátszó + statikus hullámforma a felvett fájlhoz
  useEffect(() => {
    if (!recordedFile) {
      setIsPlaying(false);
      setCurrentTime(0);
      return;
    }

    const url = URL.createObjectURL(recordedFile);
    const audio = new Audio(url);
    audioElRef.current = audio;

    audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    audio.onpause = () => setIsPlaying(false);
    audio.onplay = () => setIsPlaying(true);

    let cancelled = false;
    (async () => {
      try {
        const AudioCtx: typeof AudioContext =
          window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const decoded = await ctx.decodeAudioData(
          await recordedFile.arrayBuffer()
        );
        ctx.close().catch(() => undefined);
        if (cancelled) return;

        const channel = decoded.getChannelData(0);
        const block = Math.floor(channel.length / PREVIEW_BARS) || 1;
        const result: number[] = [];
        for (let i = 0; i < PREVIEW_BARS; i++) {
          let max = 0;
          const start = i * block;
          const end = Math.min(start + block, channel.length);
          for (let j = start; j < end; j++) {
            const v = Math.abs(channel[j]);
            if (v > max) max = v;
          }
          result.push(max);
        }
        const top = Math.max(...result, 0.01);
        setPeaks(result.map((p) => Math.max(0.1, p / top)));
      } catch {
        // Ha a böngésző nem tudja dekódolni, marad az egyenletes alapmintázat
        if (!cancelled) setPeaks(new Array(PREVIEW_BARS).fill(0.3));
      }
    })();

    return () => {
      cancelled = true;
      audio.pause();
      audio.src = "";
      audioElRef.current = null;
      URL.revokeObjectURL(url);
    };
  }, [recordedFile]);

  // Időmérő + élő hullámforma felvétel közben
  useEffect(() => {
    if (!isRecording) return;

    const startedAt = Date.now();
    startedAtRef.current = startedAt;
    setElapsed(0);

    const timer = window.setInterval(() => {
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      setElapsed(sec);
      if (sec >= MAX_DURATION_SEC) {
        const rec = mediaRecorderRef.current;
        if (rec && rec.state !== "inactive") rec.stop();
        setIsRecording(false);
      }
    }, 250);

    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !analyser || !ctx) {
      return () => window.clearInterval(timer);
    }

    const dpr = window.devicePixelRatio || 1;
    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    canvas.width = cssWidth * dpr;
    canvas.height = cssHeight * dpr;
    ctx.scale(dpr, dpr);

    const barCount = Math.max(1, Math.floor(cssWidth / (BAR_WIDTH + BAR_GAP)));
    const history: number[] = new Array(barCount).fill(0);
    const data = new Uint8Array(analyser.fftSize);
    const color = getComputedStyle(canvas).color;

    let rafId = 0;
    let lastSample = 0;

    const draw = (now: number): void => {
      if (now - lastSample >= SAMPLE_INTERVAL_MS) {
        lastSample = now;
        analyser.getByteTimeDomainData(data);

        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        history.push(Math.min(1, rms * 4));
        history.shift();
      }

      ctx.clearRect(0, 0, cssWidth, cssHeight);
      ctx.fillStyle = color;

      const midY = cssHeight / 2;
      for (let i = 0; i < history.length; i++) {
        const h = Math.max(MIN_BAR_HEIGHT, history[i] * cssHeight);
        const x = i * (BAR_WIDTH + BAR_GAP);
        const y = midY - h / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, BAR_WIDTH, h, BAR_WIDTH / 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(rafId);
    };
  }, [isRecording]);

  const createFileFromBlob = (blob: Blob): File => {
    const rawType = blob.type || "audio/webm";
    const cleanType = rawType.split(";")[0];

    const extension = cleanType.includes("ogg")
      ? "ogg"
      : cleanType.includes("mp4")
      ? "m4a"
      : "webm";

    return new File([blob], `voice-${Date.now()}.${extension}`, {
      type: cleanType,
    });
  };

  const startRecording = async (): Promise<void> => {
    setError("");
    setFiles([]);
    setRecordedFile(null);
    cancelledRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx: typeof AudioContext =
        window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const preferredMimeType = "audio/webm;codecs=opus";
      const options: MediaRecorderOptions | undefined =
        MediaRecorder.isTypeSupported(preferredMimeType)
          ? { mimeType: preferredMimeType }
          : undefined;

      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const wasCancelled = cancelledRef.current;
        const durationSec = (Date.now() - startedAtRef.current) / 1000;
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        chunksRef.current = [];
        releaseAudio();

        if (wasCancelled || blob.size === 0) return;

        const voiceFile = createFileFromBlob(blob);
        setRecordedDuration(durationSec);
        setRecordedFile(voiceFile);

        if (onFileReady) {
          onFileReady(voiceFile);
        } else {
          setFiles([voiceFile]);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      releaseAudio();
      setError("Nincs mikrofon");
      console.error(err);
    }
  };

  const stopRecording = (): void => {
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      cancelledRef.current = false;
      rec.stop();
    }
    setIsRecording(false);
  };

  const cancelRecording = (): void => {
    const rec = mediaRecorderRef.current;
    cancelledRef.current = true;
    if (rec && rec.state !== "inactive") {
      rec.stop();
    }
    setIsRecording(false);
  };

  const deleteRecording = (): void => {
    audioElRef.current?.pause();
    setRecordedFile(null);
    setFiles([]);
  };

  const togglePlay = (): void => {
    const audio = audioElRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch((e) => console.error(e));
    } else {
      audio.pause();
    }
  };

  // 1) Felvétel folyamatban
  if (isRecording) {
    return (
      <div className="vr-recording-bar" role="status" aria-live="polite">
        <button
          type="button"
          className="vr-circle-btn vr-circle-btn--cancel"
          onClick={cancelRecording}
          title="Mégse"
          aria-label="Felvétel elvetése"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M6 6L18 18M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <canvas ref={canvasRef} className="vr-waveform" />

        <span className="vr-timer">{formatTime(elapsed)}</span>

        <button
          type="button"
          className="vr-circle-btn vr-circle-btn--stop"
          onClick={stopRecording}
          title="Felvétel leállítása"
          aria-label="Felvétel leállítása"
        >
          <span className="vr-stop-square" />
        </button>
      </div>
    );
  }

  // 2) Felvétel kész: előnézet lejátszással és törléssel
  if (recordedFile) {
    const total = recordedDuration || 1;
    const progress = Math.min(1, currentTime / total);

    return (
      <div className="vr-recording-bar vr-preview-bar">
        <button
          type="button"
          className="vr-circle-btn vr-circle-btn--delete"
          onClick={deleteRecording}
          title="Delete recording"
          aria-label="Delete recording"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" />
          </svg>
        </button>

        <button
          type="button"
          className="vr-circle-btn vr-circle-btn--play"
          onClick={togglePlay}
          title={isPlaying ? "Pause" : "Play"}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5V19L19 12L8 5Z" />
            </svg>
          )}
        </button>

        <div className="vr-preview-wave" aria-hidden="true">
          {peaks.map((p, i) => (
            <span
              key={i}
              className={
                "vr-preview-bar-item" +
                (i / peaks.length <= progress ? " vr-preview-bar-item--played" : "")
              }
              style={{ height: `${Math.max(12, p * 100)}%` }}
            />
          ))}
        </div>

        <span className="vr-timer">
          {formatTime(isPlaying || currentTime > 0 ? currentTime : recordedDuration)}
        </span>

      </div>
    );
  }

  // 3) Alaphelyzet: mikrofon gomb
  return (
    <div className="vr-inline">
      <button
        type="button"
        className="vr-icon-btn"
        onClick={startRecording}
        disabled={isSending}
        title={error || "Record voice message"}
        aria-label="Record voice message"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 15C13.66 15 15 13.66 15 12V6C15 4.34 13.66 3 12 3C10.34 3 9 4.34 9 6V12C9 13.66 10.34 15 12 15Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M19 12C19 15.87 15.87 19 12 19C8.13 19 5 15.87 5 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 19V22"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};

export default VoiceRecorder;
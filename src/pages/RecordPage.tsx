import { PageTransition } from "@/components/shared/PageTransition";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Upload, Loader2, Pause, Play, Check, AlertCircle } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import apiService from "@/services/api";

type RecordingState = "idle" | "recording" | "paused" | "uploading" | "transcribing" | "generating" | "done" | "error";

const statusMessages: Record<RecordingState, string> = {
  idle: "Ready to record",
  recording: "Recording in progress...",
  paused: "Recording paused",
  uploading: "Uploading audio...",
  transcribing: "Transcribing conversation...",
  generating: "Generating summaries...",
  done: "Complete!",
  error: "Error processing recording",
};

const RecordPage = () => {
  const [state, setState] = useState<RecordingState>("idle");
  const [timer, setTimer] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  
  const intervalRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (state === "recording") {
      intervalRef.current = window.setInterval(() => setTimer((t) => t + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [state]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const handleRecord = async () => {
    if (state === "idle" || state === "paused") {
      try {
        if (!streamRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          streamRef.current = stream;
          
          const mediaRecorder = new MediaRecorder(stream);
          mediaRecorderRef.current = mediaRecorder;
          audioChunksRef.current = [];

          mediaRecorder.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
          };

          mediaRecorder.start();
        } else {
          mediaRecorderRef.current?.resume();
        }
        
        setState("recording");
        if (state === "idle") setTimer(0);
      } catch (err) {
        setError("Failed to access microphone. Please check permissions.");
        setState("error");
      }
    }
  };

  const handlePause = () => {
    mediaRecorderRef.current?.pause();
    setState("paused");
  };

  const handleSubmit = async () => {
    if (!user || !mediaRecorderRef.current) {
      setError("Recording not found or user not authenticated");
      setState("error");
      return;
    }

    try {
      mediaRecorderRef.current.stop();

      // Wait for the last data to be added
      await new Promise(resolve => {
        mediaRecorderRef.current!.onstop = () => resolve(null);
      });

      setState("uploading");

      // Create blob from audio chunks
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const audioFile = new File([audioBlob], `recording_${Date.now()}.webm`, { type: "audio/webm" });

      // Upload to backend
      const response = await apiService.audio.upload(audioFile, user.user_id, user.user_id);
      setRecordId(response.record_id);

      // Poll for status updates
      let currentStatus = "uploading";
      let pollCount = 0;
      const maxPolls = 120; // 4 minutes with 2-second intervals

      while (pollCount < maxPolls && !["done", "error", "completed"].includes(currentStatus)) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        pollCount++;

        try {
          const statusResponse = await apiService.summary.getStatus(response.record_id);
          currentStatus = statusResponse.status.toLowerCase();

          if (currentStatus === "uploading") {
            setState("uploading");
          } else if (currentStatus === "transcribing") {
            setState("transcribing");
          } else if (currentStatus === "generating") {
            setState("generating");
          } else if (currentStatus === "completed" || currentStatus === "done") {
            setState("done");
            setTimeout(() => navigate(`/summary?recordId=${response.record_id}`), 1000);
            return;
          }
        } catch (pollErr) {
          console.error("Polling error:", pollErr);
        }
      }

      if (pollCount >= maxPolls) {
        setState("error");
        setError("Processing timeout. Please try again.");
      }
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Failed to upload recording");
    } finally {
      // Clean up
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }
  };

  const isProcessing = ["uploading", "transcribing", "generating"].includes(state);

  return (
    <PageTransition>
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">Record Session</h1>
          <p className="text-muted-foreground mt-1">Record a doctor-patient conversation</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-xl p-4 flex items-start gap-3 border border-destructive/30 bg-destructive/5"
          >
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-destructive">{error}</p>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card rounded-2xl p-12 text-center"
        >
          <div className="relative inline-flex items-center justify-center mb-8 min-h-[160px]">
            {state === "recording" && (
              <>
                <motion.div
                  className="absolute w-32 h-32 rounded-full bg-destructive/10"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                  className="absolute w-40 h-40 rounded-full bg-destructive/5"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                />
              </>
            )}

            {isProcessing ? (
              <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
            ) : state === "done" ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-24 h-24 rounded-full bg-success/10 flex items-center justify-center"
              >
                <motion.svg viewBox="0 0 24 24" className="w-10 h-10 text-success">
                  <motion.path
                    d="M5 13l4 4L19 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.5 }}
                  />
                </motion.svg>
              </motion.div>
            ) : state === "recording" || state === "paused" ? (
              <div className="flex items-center justify-center gap-6 relative z-10">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={state === "recording" ? handlePause : handleRecord}
                  className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-colors ${
                    state === "recording" ? "bg-secondary text-foreground shadow-secondary/30" : "bg-primary text-primary-foreground shadow-primary/30"
                  }`}
                  title={state === "recording" ? "Pause Recording" : "Resume Recording"}
                  disabled={isProcessing}
                >
                  {state === "recording" ? (
                    <Pause className="w-8 h-8" />
                  ) : (
                    <Play className="w-8 h-8 text-primary-foreground ml-1" />
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  className="w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-colors gradient-primary shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Submit Recording"
                  disabled={isProcessing}
                >
                  <Check className="w-8 h-8 text-primary-foreground" />
                </motion.button>
              </div>
            ) : state === "error" ? (
              <div className="w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-10 h-10 text-destructive" />
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRecord}
                className="relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-colors gradient-primary shadow-primary/30"
              >
                <Mic className="w-8 h-8 text-primary-foreground" />
              </motion.button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {(state === "recording" || state === "paused") && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <p className={`text-3xl font-mono font-bold mb-4 transition-colors ${state === "paused" ? "text-muted-foreground" : "text-foreground"}`}>
                  {formatTime(timer)}
                </p>
                <div className="flex items-center justify-center gap-1 h-12 mb-6">
                  {[...Array(24)].map((_, i) => (
                    <motion.div
                      key={i}
                      className={`w-1 rounded-full ${state === "recording" ? "bg-primary" : "bg-muted"}`}
                      animate={state === "recording" ? { height: [8, Math.random() * 40 + 8, 8] } : { height: 8 }}
                      transition={{ duration: 0.5 + Math.random() * 0.5, repeat: Infinity, ease: "easeInOut", delay: i * 0.05 }}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.p key={state} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`text-sm font-medium ${state === "recording" ? "text-destructive" : "text-muted-foreground"}`}>
            {statusMessages[state]}
          </motion.p>

          {isProcessing && (
            <div className="mt-6 max-w-xs mx-auto">
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full gradient-primary rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: state === "uploading" ? "33%" : state === "transcribing" ? "66%" : "90%" }}
                  transition={{ duration: 1.5 }}
                />
              </div>
            </div>
          )}
        </motion.div>

        {state === "idle" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-xl p-6 text-center">
            <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">Or upload an audio file</p>
            <p className="text-xs text-muted-foreground mb-4">MP3, WAV, M4A up to 100MB</p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium cursor-pointer hover:bg-secondary/80 transition-colors">
              <Upload className="w-4 h-4" />
              Choose File
              <input type="file" accept="audio/*" className="hidden" />
            </label>
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
};

export default RecordPage;
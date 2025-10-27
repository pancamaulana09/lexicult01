// components/Live2DAssistant.tsx
"use client";

import React, { useEffect, useRef } from "react";
import * as PIXI from "pixi.js";

export default function Live2DAssistant() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<PIXI.Application | null>(null);
  const modelRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!containerRef.current) return;

      // dynamic import of pixi-live2d-display (avoid SSR issues)
      const { Live2DModel } = await import("pixi-live2d-display");
      appRef.current = new PIXI.Application({
        width: 480,
        height: 640,
        transparent: true,
        resolution: window.devicePixelRatio || 1,
      });
      containerRef.current.appendChild(appRef.current.view as HTMLCanvasElement);

      // load model (replace with your model json url)
      const modelPath = "/live2d/haru/haru.model3.json";
      modelRef.current = await Live2DModel.from(modelPath);
      // scale & center
      modelRef.current.scale.set(0.6);
      modelRef.current.x = appRef.current.renderer.width / 2;
      modelRef.current.y = appRef.current.renderer.height / 1.3;
      modelRef.current.anchor.set(0.5, 0.5);

      appRef.current.stage.addChild(modelRef.current);

      // animate using Pixi ticker
      appRef.current.ticker.add(() => {
        // model updates on its own; you can call param updates here
      });

      // Start microphone + analyser for lip-sync
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        const src = audioCtxRef.current.createMediaStreamSource(stream);
        analyserRef.current = audioCtxRef.current.createAnalyser();
        analyserRef.current.fftSize = 512;
        src.connect(analyserRef.current);

        const data = new Uint8Array(analyserRef.current.frequencyBinCount);

        const tick = () => {
          if (!mounted) return;
          analyserRef.current!.getByteFrequencyData(data);
          // compute RMS or simple loudness
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
          const rms = Math.sqrt(sum / data.length) / 255; // 0..1
          // Map RMS to Live2D mouth open parameter (example param id)
          // Common Live2D mouth parameter keys: "ParamMouthOpenY" or custom
          const mouthVal = Math.min(1, Math.max(0, (rms - 0.02) * 2.5)); // tune offsets
          if (modelRef.current) {
            // try a few common param names
            const paramNames = ["ParamMouthOpenY", "MOUTH_OPEN", "ParamMouthOpen"];
            for (const p of paramNames) {
              if (modelRef.current.internalModel && modelRef.current.internalModel.parameters.getParameterIndexById) {
                const idx = modelRef.current.internalModel.parameters.getParameterIndexById(p);
                if (idx >= 0) {
                  modelRef.current.internalModel.parameters.setValueById(p, mouthVal);
                  break;
                }
              } else if (modelRef.current.expression) {
                // some wrappers expose param setter
                try { modelRef.current.setParam(p, mouthVal); } catch {}
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch (err) {
        console.warn("Microphone not allowed or error:", err);
      }

      // Start simple speech recognition + reply
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = "en-US";

        recog.onresult = (ev: SpeechRecognitionEvent) => {
          const text = ev.results[0][0].transcript;
          console.log("Heard:", text);
          // Basic rule-based reply; replace with backend call for NLU
          let reply = "I didn't understand that.";
          if (/hello|hi/i.test(text)) reply = "Hello! How can I help you?";
          if (/your name/i.test(text)) reply = "I'm your 2D assistant.";
          // Speak reply
          const utter = new SpeechSynthesisUtterance(reply);
          utter.onstart = () => {
            // optional: start mouth animation while speaking
          };
          utter.onend = () => {
            // optional: reset mouth
          };
          window.speechSynthesis.speak(utter);
        };

        recog.onerror = (e: any) => console.warn("Recognition error", e);
        // start on user click to satisfy browser autoplay policies
        const startButtonHandler = () => {
          try { recog.start(); } catch (e) { console.warn(e); }
        };
        // create a small overlay button to start listening
        const btn = document.createElement("button");
        btn.textContent = "Talk";
        btn.style.position = "absolute";
        btn.style.left = "12px";
        btn.style.bottom = "12px";
        btn.onclick = startButtonHandler;
        containerRef.current.appendChild(btn);
      } else {
        console.warn("SpeechRecognition not supported in this browser."); 
      }
    })();

    return () => {
      mounted = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (appRef.current) {
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return <div ref={containerRef} style={{ width: 480, height: 640, position: "relative" }} />;
}

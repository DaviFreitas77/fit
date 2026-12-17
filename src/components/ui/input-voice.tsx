"use client";

import { useEffect, useRef } from "react";
import { FiMic } from "react-icons/fi";
import { motion } from "motion/react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

interface InputVoiceProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  textArea: boolean;
}
export function InputVoice({
  value,
  onChange,
  placeholder,
  textArea,
}: InputVoiceProps) {
  const {
    transcript,
    resetTranscript,
    listening,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const baseTextRef = useRef(value);

  useEffect(() => {
    const spokenText = transcript.trim();
    if (!spokenText) return;

    const baseText = baseTextRef.current.trim();
    onChange(baseText ? `${baseText} ${spokenText}` : spokenText);
  }, [onChange, transcript]);

  if (!browserSupportsSpeechRecognition) {
    return <p>Navegador não suporta reconhecimento de voz.</p>;
  }

  return (
    <div className="flex w-full">
      {textArea ? (
        <div className="w-full relative">
          <motion.textarea
            className="h-[82px] min-h-[82px] w-full resize-none border-0 px-0 py-3 text-[14px] leading-[1.45] text-primary outline-none placeholder:text-muted focus:border-border focus:ring-0 md:text-[13px]"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            rows={3}
          />
          <button
            type="button"
            className={`absolute bottom-1 right-3 ${listening ? 'text-green-800' : 'text-muted'}`}
            aria-label="Iniciar gravação por voz"
            onClick={() => {
              baseTextRef.current = value;
              resetTranscript();
              void SpeechRecognition.startListening({
                continuous: false,
                language: "pt-BR",
              }).catch(() => {
                console.error("Não foi possível iniciar o reconhecimento de voz.");
              });
            }}
          >
            <FiMic aria-hidden="true" size={14} />
          </button>
        </div>
      ) : (
        <input
          className="text-[14px] md:text-[13px]"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

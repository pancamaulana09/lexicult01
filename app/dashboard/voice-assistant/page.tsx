'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Play, Pause, Volume2, VolumeX, MessageSquare, Clock, User, Bot, Settings } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface VoiceSession {
  id: string;
  timestamp: string;
  messages: Message[];
}

interface VoiceSettings {
  language: string;
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
}

export default function VoiceAssistantPage() {
  const { themeClasses } = useTheme();

  // State management
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentSession, setCurrentSession] = useState<VoiceSession | null>(null);
  const [sessions, setSessions] = useState<VoiceSession[]>([]);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Speech Recognition & Synthesis
  const [recognition, setRecognition] = useState<any>(null);
  const [synthesis, setSynthesis] = useState<SpeechSynthesis | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSupported, setIsSupported] = useState(true);
  const [interimTranscript, setInterimTranscript] = useState('');

  // Voice Settings
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    language: 'en-US',
    voice: '',
    rate: 1,
    pitch: 1,
    volume: 0.8,
  });

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Speech APIs
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const speechSynthesis = window.speechSynthesis;

    if (!SpeechRecognition || !speechSynthesis) {
      setIsSupported(false);
      return;
    }

    // Check if running on HTTPS or localhost
    const isSecure = window.location.protocol === 'https:' ||
                     window.location.hostname === 'localhost' ||
                     window.location.hostname === '127.0.0.1';
    if (!isSecure) {
      // console.loglogloglogwarn('Speech Recognition works best on HTTPS or localhost');
    }

    try {
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = voiceSettings.language;
      recognitionInstance.maxAlternatives = 1;

      recognitionInstance.onstart = () => {
        // console.logloglogloglog('Speech recognition started');
        setIsListening(true);
        setInterimTranscript('');
      };

      recognitionInstance.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setInterimTranscript(interimTranscript);
        if (finalTranscript) {
          // console.logloglogloglog('Final transcript:', finalTranscript);
          handleVoiceInput(finalTranscript.trim());
          recognitionInstance.stop();
        }
      };

      recognitionInstance.onerror = (event: any) => {
        // console.loglogloglogerror('Speech recognition error:', event.error);
        setIsListening(false);
        setInterimTranscript('');
        let errorMessage = '';
        switch (event.error) {
          case 'network':
            errorMessage = 'Network error. Please check your internet connection and try again.';
            break;
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone permissions.';
            break;
          case 'no-speech':
            errorMessage = 'No speech detected. Please try speaking again.';
            break;
          case 'audio-capture':
            errorMessage = 'Audio capture failed. Please check your microphone.';
            break;
          case 'service-not-allowed':
            errorMessage = 'Speech recognition service not allowed. Try using HTTPS.';
            break;
          default:
            errorMessage = `Speech recognition error: ${event.error}`;
        }

        if (currentSession) {
          const errorMsg: Message = {
            id: `msg-${Date.now()}-error`,
            type: 'assistant',
            content: `🚨 ${errorMessage}`,
            timestamp: new Date().toISOString(),
          };
          setCurrentSession(prev => prev ? { ...prev, messages: [...prev.messages, errorMsg] } : null);
        }
      };

      recognitionInstance.onend = () => {
        // console.logloglogloglog('Speech recognition ended');
        setIsListening(false);
        setInterimTranscript('');
      };

      setRecognition(recognitionInstance);
      setSynthesis(speechSynthesis);

      const loadVoices = () => {
        const voices = speechSynthesis.getVoices();
        setAvailableVoices(voices);
        const englishVoice = voices.find(voice => voice.lang.startsWith('en'));
        if (englishVoice && !voiceSettings.voice) {
          setVoiceSettings(prev => ({ ...prev, voice: englishVoice.name }));
        }
      };

      loadVoices();
      speechSynthesis.onvoiceschanged = loadVoices;
    } catch (error) {
      // console.loglogloglogerror('Failed to initialize speech recognition:', error);
      setIsSupported(false);
    }
  }, [voiceSettings.language]);

  // Initialize session
  useEffect(() => {
    if (!currentSession) {
      const newSession: VoiceSession = {
        id: `session-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messages: [],
      };
      setCurrentSession(newSession);
    }
  }, [currentSession]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages]);

  // Voice Recognition Functions
  const startListening = () => {
    if (recognition && !isListening) {
      try {
        const isSecure = window.location.protocol === 'https:' ||
                         window.location.hostname === 'localhost' ||
                         window.location.hostname === '127.0.0.1';
        if (!isSecure) {
          throw new Error('Speech recognition requires HTTPS or localhost');
        }
        recognition.lang = voiceSettings.language;
        recognition.start();
      } catch (error: any) {
        // console.loglogloglogerror('Failed to start speech recognition:', error);
        if (currentSession) {
          const errorMsg: Message = {
            id: `msg-${Date.now()}-error`,
            type: 'assistant',
            content: `🚨 Cannot start speech recognition: ${error.message}. Please use HTTPS or localhost.`,
            timestamp: new Date().toISOString(),
          };
          setCurrentSession(prev => prev ? { ...prev, messages: [...prev.messages, errorMsg] } : null);
        }
      }
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  // Handle voice input
  const handleVoiceInput = async (transcript: string) => {
    if (!transcript.trim()) return;
    setIsProcessing(true);

    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      type: 'user',
      content: transcript,
      timestamp: new Date().toISOString(),
    };

    if (currentSession) {
      setCurrentSession(prev => prev ? { ...prev, messages: [...prev.messages, userMessage] } : null);
    }

    try {
      // 🔥 MODIFIKASI: Tambahkan instruksi agar AI merespons dalam bahasa Jerman
      const prompt = `
        User berbicara dalam ${voiceSettings.language === 'de-DE' ? 'Jerman' : 
                                voiceSettings.language === 'id-ID' ? 'Bahasa Indonesia' : 'Bahasa Inggris'}: "${transcript}"
        Jawab dalam bahasa Jerman sebagai tutor bahasa yang ramah dan edukatif.
        Gunakan kalimat sederhana (A1/A2), dan jelaskan artinya jika perlu.
      `;

      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: currentSession?.id || `voice-session-${Date.now()}`,
          action: 'voice_chat_german',
          chatInput: prompt.trim(),
        }),
      });

      if (!response.ok) throw new Error('Failed to get response from AI chat endpoint');

      const data = await response.json();

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        type: 'assistant',
        content: data.output || 'Keine Antwort vom Assistenten.',
        timestamp: new Date().toISOString(),
      };

      if (currentSession) {
        setCurrentSession(prev => prev ? { ...prev, messages: [...prev.messages, assistantMessage] } : null);
        if (!isMuted) {
          speakGerman(assistantMessage.content, assistantMessage.id); // 🔊 Mainkan suara Jerman
        }
      }
    } catch (error) {
      // console.loglogloglogerror('Error processing voice request:', error);
      const errorMessage: Message = {
        id: `msg-${Date.now()}-error`,
        type: 'assistant',
        content: 'Maaf, terjadi kesalahan saat memproses permintaan Anda.',
        timestamp: new Date().toISOString(),
      };
      if (currentSession) {
        setCurrentSession(prev => prev ? { ...prev, messages: [...prev.messages, errorMessage] } : null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // 🔊 TTS: Mainkan dalam bahasa Jerman
  const speakGerman = (text: string, messageId: string) => {
    if (!synthesis) return;
    synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE'; // 🇩🇪 Set ke bahasa Jerman

    // Cari suara Jerman
    const germanVoice = availableVoices.find(voice => voice.lang === 'de-DE');
    if (germanVoice) {
      utterance.voice = germanVoice;
    } else {
      // console.loglogloglogwarn('Suara Jerman tidak ditemukan, gunakan default');
    }

    utterance.rate = voiceSettings.rate;
    utterance.pitch = voiceSettings.pitch;
    utterance.volume = voiceSettings.volume;

    utterance.onstart = () => setIsPlaying(messageId);
    utterance.onend = () => setIsPlaying(null);
    utterance.onerror = () => setIsPlaying(null);

    currentUtteranceRef.current = utterance;
    synthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthesis) synthesis.cancel();
    setIsPlaying(null);
  };

  const toggleMute = () => setIsMuted(!isMuted);

  const newSession = () => {
    if (currentSession && currentSession.messages.length > 0) {
      setSessions(prev => [currentSession, ...prev]);
    }
    const newSession: VoiceSession = {
      id: `session-${Date.now()}`,
      timestamp: new Date().toISOString(),
      messages: [],
    };
    setCurrentSession(newSession);
  };

  const loadSession = (session: VoiceSession) => {
    if (currentSession && currentSession.messages.length > 0) {
      setSessions(prev => {
        const filtered = prev.filter(s => s.id !== currentSession.id);
        return [currentSession, ...filtered];
      });
    }
    setCurrentSession(session);
    setSessions(prev => prev.filter(s => s.id !== session.id));
  };

  const handleVoiceSettingChange = (key: keyof VoiceSettings, value: string | number) => {
    setVoiceSettings(prev => ({ ...prev, [key]: value }));
  };

  if (!isSupported) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bot size={32} className="text-gray-500" />
          </div>
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-2`}>
            Voice Assistant Not Supported
          </h3>
          <p className="text-gray-500">
            Your browser doesn't support Web Speech API. Please use Chrome, Safari, or Edge.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className={`${themeClasses.card} ${themeClasses.border} rounded-xl p-6 mb-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${themeClasses.text} mb-2`}>
                Voice Assistant
              </h1>
              <p className="text-gray-500">
                Practice conversation with AI voice assistant using Web Speech API
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleMute}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors"
                title="Voice Settings"
              >
                <Settings size={20} />
              </button>
              <button
                onClick={newSession}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium transition-colors"
              >
                New Chat
              </button>
            </div>
          </div>

          {showSettings && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h3 className={`font-semibold ${themeClasses.text} mb-3`}>Voice Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className={`block text-sm font-medium ${themeClasses.text} mb-1`}>
                    Language
                  </label>
                  <select
                    value={voiceSettings.language}
                    onChange={(e) => handleVoiceSettingChange('language', e.target.value)}
                    className={`w-full px-3 py-2 ${themeClasses.card} ${themeClasses.border} rounded-lg text-sm`}
                  >
                    <option value="en-US">English (US)</option>
                    <option value="en-GB">English (UK)</option>
                    <option value="id-ID">Bahasa Indonesia</option>
                    <option value="de-DE">Deutsch (German)</option> {/* ✅ Tambahkan pilihan Jerman */}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${themeClasses.text} mb-1`}>
                    Voice
                  </label>
                  <select
                    value={voiceSettings.voice}
                    onChange={(e) => handleVoiceSettingChange('voice', e.target.value)}
                    className={`w-full px-3 py-2 ${themeClasses.card} ${themeClasses.border} rounded-lg text-sm`}
                  >
                    {availableVoices
                      .filter(voice => voice.lang.startsWith(voiceSettings.language.split('-')[0]))
                      .map(voice => (
                        <option key={voice.name} value={voice.name}>
                          {voice.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${themeClasses.text} mb-1`}>
                    Speed: {voiceSettings.rate}x
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={voiceSettings.rate}
                    onChange={(e) => handleVoiceSettingChange('rate', parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium ${themeClasses.text} mb-1`}>
                    Volume: {Math.round(voiceSettings.volume * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={voiceSettings.volume}
                    onChange={(e) => handleVoiceSettingChange('volume', parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={`flex-1 ${themeClasses.card} ${themeClasses.border} rounded-xl p-6 flex flex-col min-h-0`}>
          <div className="flex-1 overflow-y-auto space-y-4 mb-6">
            {currentSession?.messages.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Bot size={32} className="text-white" />
                  </div>
                  <h3 className={`text-lg font-semibold ${themeClasses.text} mb-2`}>
                    Start Your Voice Conversation
                  </h3>
                  <p className="text-gray-500">
                    Click the microphone button to start speaking with your AI assistant
                  </p>
                </div>
              </div>
            ) : (
              currentSession?.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    message.type === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-green-600 text-black'
                  }`}>
                    {message.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`flex-1 max-w-[80%] ${
                    message.type === 'user' ? 'text-right' : 'text-left'
                  }`}>
                    <div className={`inline-block p-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : `bg-black dark:bg-black text-white`
                    }`}>
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      {message.type === 'assistant' && (
                        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-opacity-20">
                          <button
                            onClick={() => {
                              if (isPlaying === message.id) {
                                stopSpeaking();
                              } else {
                                speakGerman(message.content, message.id); // 🔊 Ganti ke speakGerman
                              }
                            }}
                            className="p-1 rounded hover:bg-white hover:bg-opacity-10 transition-colors"
                            disabled={isMuted}
                          >
                            {isPlaying === message.id ? (
                              <Pause size={14} />
                            ) : (
                              <Play size={14} />
                            )}
                          </button>
                          <span className="text-xs opacity-70">
                            {isPlaying === message.id ? 'Speaking...' : 'Speak'}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-black mt-1">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex flex-col items-center gap-4">
            {interimTranscript && (
              <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg max-w-md">
                <span className="text-sm text-gray-500 italic">
                  {interimTranscript}
                </span>
              </div>
            )}
            {isProcessing ? (
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="text-gray-500">Processing...</span>
              </div>
            ) : (
              <button
                onClick={isListening ? stopListening : startListening}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 ${
                  isListening
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isListening ? <MicOff size={24} /> : <Mic size={24} />}
              </button>
            )}
            <div className="text-center">
              {isListening ? (
                <span className="text-sm text-gray-500">
                  Listening... Speak now or click to stop
                </span>
              ) : (
                <span className="text-sm text-gray-500">
                  Click the microphone to start voice conversation
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Session History Sidebar */}
      <div className="w-full lg:w-80">
        <div className={`${themeClasses.card} ${themeClasses.border} rounded-xl p-6`}>
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={20} className="text-gray-500" />
            <h2 className={`font-semibold ${themeClasses.text}`}>
              Session History
            </h2>
          </div>
          <div className="space-y-3">
            {sessions.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">
                No previous sessions
              </p>
            ) : (
              sessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => loadSession(session)}
                  className="w-full p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:opacity-80 transition-opacity text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Clock size={14} className="text-gray-500" />
                    <span className="text-sm text-gray-500">
                      {new Date(session.timestamp).toLocaleDateString()} {' '}
                      {new Date(session.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className={`text-sm ${themeClasses.text} font-medium`}>
                    {session.messages.length} messages
                  </p>
                  {session.messages.length > 0 && (
                    <p className="text-xs text-gray-500 truncate mt-1">
                      {session.messages[0].content}
                    </p>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
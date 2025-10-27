'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Volume2, Eye, Zap, Accessibility,
  Palette, Type, Sliders, Play, Pause, RotateCcw,
  Save, X, ChevronDown, ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export interface VoiceSettings {
  // Subtitle settings
  subtitlePosition: 'top' | 'bottom' | 'inline';
  subtitleSize: number;
  subtitleColor: string;
  subtitleOpacity: number;
  subtitleFont: string;

  // Audio controls
  volume: number;
  speed: number;
  pitch: number;
  equalizer: {
    bass: number;
    mid: number;
    treble: number;
  };

  // Reading mode
  autoScroll: boolean;
  highlightSpeed: number;
  pauseOnInteraction: boolean;
  highlightColor: string;

  // Accessibility
  highContrast: boolean;
  largerText: boolean;
  reducedMotion: boolean;

  // Performance
  preload: boolean;
  bufferSize: number;
  quality: 'low' | 'medium' | 'high';

  // Additional features
  voicePreset: string;
  keyboardShortcuts: boolean;
  analytics: boolean;

  // Reading preferences
  readingMode: 'focus' | 'comfort' | 'speed';
  focusMode: boolean;
  nightMode: boolean;
  dyslexiaFriendly: boolean;
}

interface VoiceSettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  onSettingsChange: (settings: VoiceSettings) => void;
  onApplySettings: () => void;
  onResetSettings: () => void;
}

const defaultSettings: VoiceSettings = {
  subtitlePosition: 'bottom',
  subtitleSize: 16,
  subtitleColor: '#ffffff',
  subtitleOpacity: 0.9,
  subtitleFont: 'Inter',

  volume: 0.8,
  speed: 1.0,
  pitch: 1.0,
  equalizer: { bass: 0, mid: 0, treble: 0 },

  autoScroll: true,
  highlightSpeed: 0.3,
  pauseOnInteraction: true,
  highlightColor: '#3b82f6',

  highContrast: false,
  largerText: false,
  reducedMotion: false,

  preload: true,
  bufferSize: 30,
  quality: 'medium',

  voicePreset: 'default',
  keyboardShortcuts: true,
  analytics: true,

  readingMode: 'comfort',
  focusMode: false,
  nightMode: false,
  dyslexiaFriendly: false,
};

const voicePresets = [
  { id: 'slow', name: 'Slow & Clear', speed: 0.7, pitch: 0.9 },
  { id: 'default', name: 'Default', speed: 1.0, pitch: 1.0 },
  { id: 'fast', name: 'Fast & Energetic', speed: 1.3, pitch: 1.1 },
  { id: 'deep', name: 'Deep Voice', speed: 0.9, pitch: 0.7 },
];

const fontOptions = ['Inter', 'Arial', 'Georgia', 'Times New Roman', 'Courier New'];

export function VoiceSettingsPanel({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
  onApplySettings,
  onResetSettings,
}: VoiceSettingsPanelProps) {
  const [localSettings, setLocalSettings] = useState<VoiceSettings>(settings);
  const [activeTab, setActiveTab] = useState('subtitles');

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const updateSetting = useCallback(<K extends keyof VoiceSettings>(
    key: K,
    value: VoiceSettings[K]
  ) => {
    setLocalSettings(prev => {
      const newSettings = { ...prev, [key]: value };
      // Provide real-time preview for certain settings
      if (key === 'volume' || key === 'speed' || key === 'pitch') {
        onSettingsChange(newSettings);
      }
      return newSettings;
    });
  }, [onSettingsChange]);

  const updateNestedSetting = useCallback(<K extends keyof VoiceSettings>(
    key: K,
    nestedKey: string,
    value: any
  ) => {
    setLocalSettings(prev => {
      const newSettings = {
        ...prev,
        [key]: { ...(prev[key] as any), [nestedKey]: value }
      };
      // Provide real-time preview for equalizer settings
      if (key === 'equalizer') {
        onSettingsChange(newSettings);
      }
      return newSettings;
    });
  }, [onSettingsChange]);

  const applyPreset = useCallback((presetId: string) => {
    const preset = voicePresets.find(p => p.id === presetId);
    if (preset) {
      setLocalSettings(prev => {
        const newSettings = {
          ...prev,
          speed: preset.speed,
          pitch: preset.pitch,
          voicePreset: presetId,
        };
        // Provide real-time preview for preset changes
        onSettingsChange(newSettings);
        return newSettings;
      });
    }
  }, [onSettingsChange]);

  const handleApply = () => {
    onSettingsChange(localSettings);
    onApplySettings();
    // Provide immediate feedback for settings that can be previewed
    if (localSettings.volume !== settings.volume) {
      // Volume preview would be handled by parent component
    }
    if (localSettings.speed !== settings.speed) {
      // Speed preview would be handled by parent component
    }
  };

  const handleReset = () => {
    setLocalSettings(defaultSettings);
    onResetSettings();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-[--card] rounded-xl border border-[--border] shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-settings-title"
          aria-describedby="voice-settings-description"
        >
          <div className="flex items-center justify-between p-6 border-b border-[--border]">
            <div className="flex items-center gap-3">
              <Settings className="h-6 w-6 text-[--primary]" />
              <h2 id="voice-settings-title" className="text-xl font-semibold">Voice Settings</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close voice settings">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            <div id="voice-settings-description" className="sr-only">
              Configure voice reading settings including subtitles, audio controls, reading mode, accessibility options, and performance settings.
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-5 mb-6" role="tablist" aria-label="Voice settings categories">
                <TabsTrigger value="subtitles" className="flex items-center gap-2" aria-label="Subtitle settings">
                  <Eye className="h-4 w-4" />
                  <span className="hidden sm:inline">Subtitles</span>
                </TabsTrigger>
                <TabsTrigger value="audio" className="flex items-center gap-2" aria-label="Audio settings">
                  <Volume2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Audio</span>
                </TabsTrigger>
                <TabsTrigger value="reading" className="flex items-center gap-2" aria-label="Reading mode settings">
                  <Play className="h-4 w-4" />
                  <span className="hidden sm:inline">Reading</span>
                </TabsTrigger>
                <TabsTrigger value="accessibility" className="flex items-center gap-2" aria-label="Accessibility settings">
                  <Accessibility className="h-4 w-4" />
                  <span className="hidden sm:inline">Access</span>
                </TabsTrigger>
                <TabsTrigger value="performance" className="flex items-center gap-2" aria-label="Performance settings">
                  <Zap className="h-4 w-4" />
                  <span className="hidden sm:inline">Perf</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="subtitles" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Type className="h-5 w-5" />
                      Subtitle Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Position</Label>
                        <Select
                          value={localSettings.subtitlePosition}
                          onValueChange={(value: 'top' | 'bottom' | 'inline') =>
                            updateSetting('subtitlePosition', value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="top">Top</SelectItem>
                            <SelectItem value="bottom">Bottom</SelectItem>
                            <SelectItem value="inline">Inline Overlay</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Font</Label>
                        <Select
                          value={localSettings.subtitleFont}
                          onValueChange={(value) => updateSetting('subtitleFont', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {fontOptions.map(font => (
                              <SelectItem key={font} value={font}>{font}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>Size: {localSettings.subtitleSize}px</Label>
                        <Slider
                          value={[localSettings.subtitleSize]}
                          onValueChange={([value]) => updateSetting('subtitleSize', value)}
                          min={12}
                          max={24}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>Opacity: {Math.round(localSettings.subtitleOpacity * 100)}%</Label>
                        <Slider
                          value={[localSettings.subtitleOpacity]}
                          onValueChange={([value]) => updateSetting('subtitleOpacity', value)}
                          min={0.1}
                          max={1}
                          step={0.1}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>Color</Label>
                        <input
                          type="color"
                          value={localSettings.subtitleColor}
                          onChange={(e) => updateSetting('subtitleColor', e.target.value)}
                          className="w-full h-10 rounded border border-[--border] mt-2"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="audio" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Volume2 className="h-5 w-5" />
                      Audio Controls
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Voice Preset</Label>
                      <Select
                        value={localSettings.voicePreset}
                        onValueChange={applyPreset}
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {voicePresets.map(preset => (
                            <SelectItem key={preset.id} value={preset.id}>
                              {preset.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label>Volume: {Math.round(localSettings.volume * 100)}%</Label>
                        <Slider
                          value={[localSettings.volume]}
                          onValueChange={([value]) => updateSetting('volume', value)}
                          min={0}
                          max={1}
                          step={0.1}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>Speed: {localSettings.speed.toFixed(1)}x</Label>
                        <Slider
                          value={[localSettings.speed]}
                          onValueChange={([value]) => updateSetting('speed', value)}
                          min={0.5}
                          max={2}
                          step={0.1}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>Pitch: {localSettings.pitch.toFixed(1)}</Label>
                        <Slider
                          value={[localSettings.pitch]}
                          onValueChange={([value]) => updateSetting('pitch', value)}
                          min={0.5}
                          max={2}
                          step={0.1}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <Label className="text-base font-medium">Equalizer</Label>
                      <div className="grid grid-cols-3 gap-4 mt-2">
                        <div>
                          <Label>Bass: {localSettings.equalizer.bass}dB</Label>
                          <Slider
                            value={[localSettings.equalizer.bass]}
                            onValueChange={([value]) => updateNestedSetting('equalizer', 'bass', value)}
                            min={-10}
                            max={10}
                            step={1}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label>Mid: {localSettings.equalizer.mid}dB</Label>
                          <Slider
                            value={[localSettings.equalizer.mid]}
                            onValueChange={([value]) => updateNestedSetting('equalizer', 'mid', value)}
                            min={-10}
                            max={10}
                            step={1}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label>Treble: {localSettings.equalizer.treble}dB</Label>
                          <Slider
                            value={[localSettings.equalizer.treble]}
                            onValueChange={([value]) => updateNestedSetting('equalizer', 'treble', value)}
                            min={-10}
                            max={10}
                            step={1}
                            className="mt-2"
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reading" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Play className="h-5 w-5" />
                      Reading Mode
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="auto-scroll">Auto-scroll</Label>
                      <Switch
                        id="auto-scroll"
                        checked={localSettings.autoScroll}
                        onCheckedChange={(checked) => updateSetting('autoScroll', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="pause-interaction">Pause on interaction</Label>
                      <Switch
                        id="pause-interaction"
                        checked={localSettings.pauseOnInteraction}
                        onCheckedChange={(checked) => updateSetting('pauseOnInteraction', checked)}
                      />
                    </div>

                    <div>
                      <Label>Highlight Speed: {localSettings.highlightSpeed.toFixed(1)}s</Label>
                      <Slider
                        value={[localSettings.highlightSpeed]}
                        onValueChange={([value]) => updateSetting('highlightSpeed', value)}
                        min={0.1}
                        max={1}
                        step={0.1}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label>Highlight Color</Label>
                      <input
                        type="color"
                        value={localSettings.highlightColor}
                        onChange={(e) => updateSetting('highlightColor', e.target.value)}
                        className="w-full h-10 rounded border border-[--border] mt-2"
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="accessibility" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Accessibility className="h-5 w-5" />
                      Accessibility
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="high-contrast">High contrast mode</Label>
                      <Switch
                        id="high-contrast"
                        checked={localSettings.highContrast}
                        onCheckedChange={(checked) => updateSetting('highContrast', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="larger-text">Larger text</Label>
                      <Switch
                        id="larger-text"
                        checked={localSettings.largerText}
                        onCheckedChange={(checked) => updateSetting('largerText', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="reduced-motion">Reduced motion</Label>
                      <Switch
                        id="reduced-motion"
                        checked={localSettings.reducedMotion}
                        onCheckedChange={(checked) => updateSetting('reducedMotion', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="dyslexia-friendly">Dyslexia-friendly font</Label>
                      <Switch
                        id="dyslexia-friendly"
                        checked={localSettings.dyslexiaFriendly}
                        onCheckedChange={(checked) => updateSetting('dyslexiaFriendly', checked)}
                      />
                    </div>

                    <Separator />

                    <div>
                      <Label>Reading Mode</Label>
                      <Select
                        value={localSettings.readingMode}
                        onValueChange={(value: 'focus' | 'comfort' | 'speed') =>
                          updateSetting('readingMode', value)
                        }
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="focus">Focus Mode</SelectItem>
                          <SelectItem value="comfort">Comfort Reading</SelectItem>
                          <SelectItem value="speed">Speed Reading</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="focus-mode">Focus mode (hide distractions)</Label>
                      <Switch
                        id="focus-mode"
                        checked={localSettings.focusMode}
                        onCheckedChange={(checked) => updateSetting('focusMode', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="night-mode">Night mode</Label>
                      <Switch
                        id="night-mode"
                        checked={localSettings.nightMode}
                        onCheckedChange={(checked) => updateSetting('nightMode', checked)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="performance" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5" />
                      Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="preload">Preload content</Label>
                      <Switch
                        id="preload"
                        checked={localSettings.preload}
                        onCheckedChange={(checked) => updateSetting('preload', checked)}
                      />
                    </div>

                    <div>
                      <Label>Quality</Label>
                      <Select
                        value={localSettings.quality}
                        onValueChange={(value: 'low' | 'medium' | 'high') =>
                          updateSetting('quality', value)
                        }
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Buffer Size: {localSettings.bufferSize}s</Label>
                      <Slider
                        value={[localSettings.bufferSize]}
                        onValueChange={([value]) => updateSetting('bufferSize', value)}
                        min={10}
                        max={60}
                        step={5}
                        className="mt-2"
                      />
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <Label htmlFor="keyboard-shortcuts">Keyboard shortcuts</Label>
                      <Switch
                        id="keyboard-shortcuts"
                        checked={localSettings.keyboardShortcuts}
                        onCheckedChange={(checked) => updateSetting('keyboardShortcuts', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="analytics">Reading analytics</Label>
                      <Switch
                        id="analytics"
                        checked={localSettings.analytics}
                        onCheckedChange={(checked) => updateSetting('analytics', checked)}
                      />
                    </div>

                    {/* Analytics Dashboard */}
                    {localSettings.analytics && (
                      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                        <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-3">Reading Analytics</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-blue-700 dark:text-blue-300">Session Time:</span>
                            <span className="ml-2 font-mono">0:00</span>
                          </div>
                          <div>
                            <span className="text-blue-700 dark:text-blue-300">Words Read:</span>
                            <span className="ml-2 font-mono">0</span>
                          </div>
                          <div>
                            <span className="text-blue-700 dark:text-blue-300">Avg Speed:</span>
                            <span className="ml-2 font-mono">0 WPM</span>
                          </div>
                          <div>
                            <span className="text-blue-700 dark:text-blue-300">Pauses:</span>
                            <span className="ml-2 font-mono">0</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="flex items-center justify-between p-6 border-t border-[--border]">
            <Button variant="outline" onClick={handleReset} aria-label="Reset all settings to default values">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset to Defaults
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose} aria-label="Cancel changes and close settings">
                Cancel
              </Button>
              <Button onClick={handleApply} aria-label="Apply current settings and close panel">
                <Save className="h-4 w-4 mr-2" />
                Apply Settings
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
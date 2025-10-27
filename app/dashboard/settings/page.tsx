"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  User,
  Bell,
  Shield,
  BookOpen,
  Palette,
  Globe,
  Settings as SettingsIcon,
  ChevronRight,
  Save,
  CheckCircle,
  AlertCircle
} from "lucide-react";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

// Constants
import { LEARNING_GOALS, LEARNING_STYLES, LEVELS } from "@/lib/constants";

// Types
interface UserSettings {
  profile: {
    name: string;
    displayName: string;
    bio: string;
    location: string;
    imageUrl: string;
  };
  learning: {
    dailyGoal: number;
    age: number | null;
    learningGoal: string;
    learningStyle: string[];
    onboarded: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
  };
  appearance: {
    theme: string;
    compactMode: boolean;
  };
  language: {
    interfaceLanguage: string;
    showTranslations: boolean;
  };
}

// Types
interface SettingsSection {
  id: string;
  title: string;
  icon: React.ComponentType<any>;
  description: string;
}

interface FormData {
  profile: {
    name: string;
    displayName: string;
    bio: string;
    location: string;
    imageUrl: string;
  };
  learning: {
    dailyGoal: string;
    age: string;
    learningGoal: string;
    learningStyle: string[];
  };
  appearance: {
    theme: string;
    compactMode: boolean;
  };
  language: {
    interfaceLanguage: string;
    showTranslations: boolean;
  };
}

const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: "profile",
    title: "Profile",
    icon: User,
    description: "Manage your profile information and preferences"
  },
  {
    id: "account",
    title: "Account",
    icon: Shield,
    description: "Account security and privacy settings"
  },
  {
    id: "notifications",
    title: "Notifications",
    icon: Bell,
    description: "Configure your notification preferences"
  },
  {
    id: "learning",
    title: "Learning",
    icon: BookOpen,
    description: "Customize your learning experience"
  },
  {
    id: "appearance",
    title: "Appearance",
    icon: Palette,
    description: "Theme and display preferences"
  },
  {
    id: "language",
    title: "Language",
    icon: Globe,
    description: "Language and localization settings"
  }
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState<FormData>({
    profile: {
      name: '',
      displayName: '',
      bio: '',
      location: '',
      imageUrl: ''
    },
    learning: {
      dailyGoal: '60',
      age: '',
      learningGoal: 'TRAVEL',
      learningStyle: ['VISUAL']
    },
    appearance: {
      theme: 'system',
      compactMode: false
    },
    language: {
      interfaceLanguage: 'en',
      showTranslations: true
    }
  });

  const { theme, setTheme } = useTheme();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/user/settings');
      if (response.ok) {
        const data: UserSettings = await response.json();
        setSettings(data);
        // Initialize form data with fetched settings
        setFormData({
          profile: data.profile,
          learning: {
            dailyGoal: data.learning.dailyGoal.toString(),
            age: data.learning.age?.toString() || '',
            learningGoal: data.learning.learningGoal,
            learningStyle: data.learning.learningStyle
          },
          appearance: data.appearance,
          language: data.language
        });
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    setSaveStatus('saving');

    try {
      // Save profile settings
      await fetch('/api/user/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'profile',
          data: formData.profile
        })
      });

      // Save learning settings
      await fetch('/api/user/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'learning',
          data: {
            dailyGoal: parseInt(formData.learning.dailyGoal),
            age: formData.learning.age ? parseInt(formData.learning.age) : null,
            learningGoal: formData.learning.learningGoal,
            learningStyle: formData.learning.learningStyle
          }
        })
      });

      // Update theme if changed
      if (formData.appearance.theme !== theme) {
        setTheme(formData.appearance.theme);
      }

      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (section: keyof FormData, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-80">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SettingsIcon className="w-5 h-5" />
                  Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {SETTINGS_SECTIONS.map((section) => {
                    const Icon = section.icon;
                    return (
                      <button
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-accent transition-colors ${
                          activeSection === section.id
                            ? "bg-accent border-r-2 border-primary"
                            : ""
                        }`}
                      >
                        <Icon className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1">
                          <div className="font-medium">{section.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {section.description}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {SETTINGS_SECTIONS.find(s => s.id === activeSection)?.icon &&
                      React.createElement(SETTINGS_SECTIONS.find(s => s.id === activeSection)!.icon, {
                        className: "w-5 h-5"
                      })
                    }
                    {SETTINGS_SECTIONS.find(s => s.id === activeSection)?.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {activeSection === "profile" && <ProfileSettings formData={formData} updateFormData={updateFormData} />}
                  {activeSection === "account" && <AccountSettings />}
                  {activeSection === "notifications" && <NotificationSettings />}
                  {activeSection === "learning" && <LearningSettings formData={formData} updateFormData={updateFormData} />}
                  {activeSection === "appearance" && <AppearanceSettings formData={formData} updateFormData={updateFormData} setTheme={setTheme} />}
                  {activeSection === "language" && <LanguageSettings formData={formData} updateFormData={updateFormData} />}
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="mt-6 flex justify-end items-center gap-4">
                {saveStatus === 'success' && (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Settings saved successfully!</span>
                  </div>
                )}
                {saveStatus === 'error' && (
                  <div className="flex items-center gap-2 text-red-600">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">Failed to save settings</span>
                  </div>
                )}
                <Button onClick={handleSave} disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Profile Settings Component
function ProfileSettings({ formData, updateFormData }: {
  formData: FormData;
  updateFormData: (section: keyof FormData, field: string, value: any) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar className="w-20 h-20">
          <AvatarImage src={formData.profile.imageUrl || "/placeholder-avatar.jpg"} />
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
        <div>
          <Button variant="outline" size="sm">
            Change Avatar
          </Button>
          <p className="text-sm text-muted-foreground mt-1">
            JPG, GIF or PNG. 1MB max.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            value={formData.profile.displayName}
            onChange={(e) => updateFormData('profile', 'displayName', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            value={formData.profile.name}
            onChange={(e) => updateFormData('profile', 'name', e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          placeholder="Tell us about yourself..."
          value={formData.profile.bio}
          onChange={(e) => updateFormData('profile', 'bio', e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            value={formData.profile.location}
            onChange={(e) => updateFormData('profile', 'location', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            placeholder="https://example.com"
            value={formData.profile.imageUrl}
            onChange={(e) => updateFormData('profile', 'imageUrl', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

// Account Settings Component
function AccountSettings() {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Account Information</h3>
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" type="email" defaultValue="john@example.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="currentPassword">Current Password</Label>
          <Input id="currentPassword" type="password" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="newPassword">New Password</Label>
          <Input id="newPassword" type="password" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <Input id="confirmPassword" type="password" />
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Privacy & Security</h3>
        <div className="flex items-center justify-between">
          <div>
            <Label>Two-Factor Authentication</Label>
            <p className="text-sm text-muted-foreground">
              Add an extra layer of security to your account
            </p>
          </div>
          <Switch />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label>Profile Visibility</Label>
            <p className="text-sm text-muted-foreground">
              Make your profile visible to other users
            </p>
          </div>
          <Switch defaultChecked />
        </div>
      </div>
    </div>
  );
}

// Notification Settings Component
function NotificationSettings() {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Email Notifications</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Learning Progress</Label>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <Label>New Features</Label>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <Label>Weekly Summary</Label>
            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <Label>Community Activity</Label>
            <Switch defaultChecked />
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Push Notifications</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Daily Reminders</Label>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <Label>Achievement Unlocked</Label>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <Label>Friend Activity</Label>
            <Switch />
          </div>
        </div>
      </div>
    </div>
  );
}

// Learning Settings Component
function LearningSettings({ formData, updateFormData }: {
  formData: FormData;
  updateFormData: (section: keyof FormData, field: string, value: any) => void;
}) {
  const toggleLearningStyle = (style: string) => {
    const currentStyles = formData.learning.learningStyle;
    const newStyles = currentStyles.includes(style)
      ? currentStyles.filter(s => s !== style)
      : [...currentStyles, style];
    updateFormData('learning', 'learningStyle', newStyles);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Learning Preferences</h3>
        <div className="space-y-2">
          <Label htmlFor="learningGoal">Learning Goal</Label>
          <Select
            value={formData.learning.learningGoal}
            onValueChange={(value) => updateFormData('learning', 'learningGoal', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LEARNING_GOALS.map((goal) => (
                <SelectItem key={goal.value} value={goal.value}>
                  {goal.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Learning Styles</Label>
          <div className="grid grid-cols-2 gap-2">
            {LEARNING_STYLES.map((style) => (
              <div key={style.value} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={style.value}
                  checked={formData.learning.learningStyle.includes(style.value)}
                  onChange={() => toggleLearningStyle(style.value)}
                />
                <Label htmlFor={style.value}>{style.label}</Label>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="dailyGoal">Daily Study Goal (minutes)</Label>
            <Input
              id="dailyGoal"
              type="number"
              value={formData.learning.dailyGoal}
              onChange={(e) => updateFormData('learning', 'dailyGoal', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              value={formData.learning.age}
              onChange={(e) => updateFormData('learning', 'age', e.target.value)}
              placeholder="Optional"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Appearance Settings Component
function AppearanceSettings({ formData, updateFormData, setTheme }: {
  formData: FormData;
  updateFormData: (section: keyof FormData, field: string, value: any) => void;
  setTheme: (theme: string) => void;
}) {
  const handleThemeChange = (newTheme: string) => {
    updateFormData('appearance', 'theme', newTheme);
    setTheme(newTheme);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Theme</h3>
        <div className="grid grid-cols-3 gap-4">
          <div
            className={`border rounded-lg p-4 cursor-pointer transition-colors ${
              formData.appearance.theme === 'light' ? 'border-primary bg-primary/5' : 'hover:bg-accent'
            }`}
            onClick={() => handleThemeChange('light')}
          >
            <div className="w-full h-20 bg-white border rounded mb-2 flex items-center justify-center">
              <div className="w-8 h-8 bg-yellow-400 rounded-full"></div>
            </div>
            <p className="text-sm font-medium text-center">Light</p>
          </div>
          <div
            className={`border rounded-lg p-4 cursor-pointer transition-colors ${
              formData.appearance.theme === 'dark' ? 'border-primary bg-primary/5' : 'hover:bg-accent'
            }`}
            onClick={() => handleThemeChange('dark')}
          >
            <div className="w-full h-20 bg-gray-900 border rounded mb-2 flex items-center justify-center">
              <div className="w-8 h-8 bg-gray-400 rounded-full"></div>
            </div>
            <p className="text-sm font-medium text-center">Dark</p>
          </div>
          <div
            className={`border rounded-lg p-4 cursor-pointer transition-colors ${
              formData.appearance.theme === 'system' ? 'border-primary bg-primary/5' : 'hover:bg-accent'
            }`}
            onClick={() => handleThemeChange('system')}
          >
            <div className="w-full h-20 bg-gradient-to-br from-white to-gray-900 border rounded mb-2 flex items-center justify-center">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-gray-400 rounded-full"></div>
            </div>
            <p className="text-sm font-medium text-center">System</p>
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Display</h3>
        <div className="flex items-center justify-between">
          <div>
            <Label>Compact Mode</Label>
            <p className="text-sm text-muted-foreground">
              Use a more compact layout
            </p>
          </div>
          <Switch
            checked={formData.appearance.compactMode}
            onCheckedChange={(checked) => updateFormData('appearance', 'compactMode', checked)}
          />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <Label>Show Animations</Label>
            <p className="text-sm text-muted-foreground">
              Enable smooth animations and transitions
            </p>
          </div>
          <Switch defaultChecked />
        </div>
      </div>
    </div>
  );
}

// Language Settings Component
function LanguageSettings({ formData, updateFormData }: {
  formData: FormData;
  updateFormData: (section: keyof FormData, field: string, value: any) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Interface Language</h3>
        <div className="space-y-2">
          <Label htmlFor="interfaceLang">Display Language</Label>
          <Select
            value={formData.language.interfaceLanguage}
            onValueChange={(value) => updateFormData('language', 'interfaceLanguage', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Español</SelectItem>
              <SelectItem value="fr">Français</SelectItem>
              <SelectItem value="de">Deutsch</SelectItem>
              <SelectItem value="it">Italiano</SelectItem>
              <SelectItem value="pt">Português</SelectItem>
              <SelectItem value="ru">Русский</SelectItem>
              <SelectItem value="ja">日本語</SelectItem>
              <SelectItem value="ko">한국어</SelectItem>
              <SelectItem value="zh">中文</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Learning Languages</h3>
        <div className="space-y-2">
          <Label>Primary Learning Language</Label>
          <Select defaultValue="de">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="de">German (Deutsch)</SelectItem>
              <SelectItem value="fr">French (Français)</SelectItem>
              <SelectItem value="es">Spanish (Español)</SelectItem>
              <SelectItem value="it">Italian (Italiano)</SelectItem>
              <SelectItem value="pt">Portuguese (Português)</SelectItem>
              <SelectItem value="ru">Russian (Русский)</SelectItem>
              <SelectItem value="ja">Japanese (日本語)</SelectItem>
              <SelectItem value="ko">Korean (한국어)</SelectItem>
              <SelectItem value="zh">Chinese (中文)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label>Show Translations</Label>
            <p className="text-sm text-muted-foreground">
              Display translations alongside original text
            </p>
          </div>
          <Switch
            checked={formData.language.showTranslations}
            onCheckedChange={(checked) => updateFormData('language', 'showTranslations', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label>Auto-play Audio</Label>
            <p className="text-sm text-muted-foreground">
              Automatically play pronunciation audio
            </p>
          </div>
          <Switch />
        </div>
      </div>
    </div>
  );
}
'use client'

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Plus, Lightbulb, Award, Brain, Globe, Smartphone, Monitor, Tablet } from "lucide-react"
import { ChatSession, UserProgress, DeviceType, levelColors } from "@/types"
import { cn } from "@/lib/utils"
import { useTheme } from "@/hooks/useTheme"

import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  currentDevice: DeviceType
  userProgress: UserProgress
  chatSessions: ChatSession[]
  activeChatId: string
  onCreateNewChat: () => void
  onShowPromptHelper: () => void
  onSwitchChat: (chatId: string) => void
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  currentDevice,
  userProgress,
  chatSessions,
  activeChatId,
  onCreateNewChat,
  onShowPromptHelper,
  onSwitchChat
}) => {
  const DeviceIcon =
    currentDevice === "mobile" ? Smartphone :
    currentDevice === "tablet" ? Tablet : Monitor
  const { toggleTheme } = useTheme()

  if (!isOpen && currentDevice !== "desktop") return null

  return (
    <AnimatePresence>
      {(isOpen || currentDevice === "desktop") && (
        <motion.aside
          initial={{ x: -320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -320, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className={cn(
            "z-20 w-80 flex flex-col border-r bg-background",
            currentDevice === "desktop" ? "relative" : "absolute"
          )}
        >
          {/* Header */}
          <div className="p-4 flex items-center justify-between border-b">
            <h1 className="font-bold text-lg">LEXIBOT</h1>
            <Button variant="ghost" size="icon" onClick={toggleTheme} title="Toggle Theme" />
          </div>

          {/* Progress Card */}
          <Card className="m-4">
            <CardHeader className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Level Anda</span>
                <Badge variant="outline" className={cn(levelColors[userProgress.level])}>
                  {userProgress.level}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="flex justify-between text-sm opacity-80">
                <div className="flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  <span>{userProgress.studyStreak} hari</span>
                </div>
                <div className="flex items-center gap-1">
                  <Brain className="w-4 h-4" />
                  <span>{userProgress.wordsLearned} kata</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="px-4 space-y-2">
            <Button className="w-full flex items-center justify-start gap-2" onClick={onCreateNewChat}>
              <Plus className="w-4 h-4" /> Pelajaran Baru
            </Button>
            <Button className="w-full flex items-center justify-start gap-2" variant="secondary" onClick={onShowPromptHelper}>
              <Lightbulb className="w-4 h-4" /> Template Bantuan
            </Button>
          </div>

          {/* Chat Sessions */}
          <Separator className="my-4" />
          <ScrollArea className="flex-1 px-2">
            <h3 className="text-sm font-medium opacity-70 px-2 mb-2">Sesi Belajar</h3>
            {chatSessions.map(session => (
              <Button
                key={session.id}
                variant={activeChatId === session.id ? "secondary" : "ghost"}
                className="w-full flex-col items-start justify-start p-3 mb-2 h-auto"
                onClick={() => onSwitchChat(session.id)}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-medium truncate">{session.title}</span>
                  <Badge variant="outline" className={cn(levelColors[session.level])}>
                    {session.level}
                  </Badge>
                </div>
                <p className="text-sm opacity-70 truncate mb-1">{session.lastMessage}</p>
                <div className="flex justify-between text-xs opacity-50 w-full">
                  <span>{session.timestamp.toLocaleDateString()}</span>
                  <span>{session.category}</span>
                </div>
              </Button>
            ))}
          </ScrollArea>

          {/* Footer */}
          <div className="p-4 border-t flex justify-between text-sm opacity-70">
            <div className="flex items-center gap-2">
              <DeviceIcon className="w-4 h-4" />
              <span className="capitalize">{currentDevice}</span>
            </div>
            <div className="flex items-center gap-1">
              <Globe className="w-4 h-4" />
              <span>DE-ID</span>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}

export default React.memo(Sidebar)

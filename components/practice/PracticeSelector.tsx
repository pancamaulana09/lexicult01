'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Search, Filter } from 'lucide-react'
import { useState } from 'react'

interface PracticeSelectorProps {
  type: 'grammar' | 'vocab' | 'story'
}

export function PracticeSelector({ type }: PracticeSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search practice items..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <Select value={levelFilter} onValueChange={setLevelFilter}>
        <SelectTrigger className="w-full md:w-[180px]">
          <SelectValue placeholder="Level" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Levels</SelectItem>
          <SelectItem value="A1">A1</SelectItem>
          <SelectItem value="A2">A2</SelectItem>
          <SelectItem value="B1">B1</SelectItem>
          <SelectItem value="B2">B2</SelectItem>
          <SelectItem value="C1">C1</SelectItem>
          <SelectItem value="C2">C2</SelectItem>
        </SelectContent>
      </Select>
      
      <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
        <SelectTrigger className="w-full md:w-[180px]">
          <SelectValue placeholder="Difficulty" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Difficulties</SelectItem>
          <SelectItem value="EASY">Easy</SelectItem>
          <SelectItem value="MEDIUM">Medium</SelectItem>
          <SelectItem value="HARD">Hard</SelectItem>
        </SelectContent>
      </Select>
      
      <Button variant="outline" size="icon">
        <Filter className="h-4 w-4" />
      </Button>
    </div>
  )
}
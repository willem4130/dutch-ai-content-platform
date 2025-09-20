"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react"

export function ScheduleCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date())

  const formatMonth = (date: Date) => {
    return date.toLocaleDateString("nl-NL", { month: "long", year: "numeric" })
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null)
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    return days
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const isToday = (day: number) => {
    const today = new Date()
    return day === today.getDate() &&
           currentDate.getMonth() === today.getMonth() &&
           currentDate.getFullYear() === today.getFullYear()
  }

  const days = getDaysInMonth(currentDate)
  const weekDays = ['Zo', 'Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za']

  return (
    <div className="space-y-ds-6">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-ds-4">
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            {formatMonth(currentDate)}
          </h2>
          <div className="flex items-center gap-ds-1">
            <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Content Plannen
        </Button>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Content Kalender</CardTitle>
          <CardDescription>
            Plan en beheer uw gepubliceerde content per dag
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-ds-1">
            {/* Week day headers */}
            {weekDays.map(day => (
              <div key={day} className="p-ds-2 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {days.map((day, index) => (
              <div
                key={index}
                className={`
                  min-h-24 p-ds-2 border border-border rounded-md
                  ${day ? 'bg-background hover:bg-muted cursor-pointer' : 'bg-muted/30'}
                  ${day && isToday(day) ? 'border-primary bg-primary/5' : ''}
                `}
              >
                {day && (
                  <>
                    <div className={`text-sm font-medium mb-ds-1 ${isToday(day) ? 'text-primary' : ''}`}>
                      {day}
                    </div>
                    {/* Sample scheduled content */}
                    {(day === 15 || day === 22 || day === 28) && (
                      <div className="space-y-ds-1">
                        <Badge variant="outline" className="text-xs">
                          📸 Instagram
                        </Badge>
                        {day === 22 && (
                          <Badge variant="outline" className="text-xs">
                            🔗 LinkedIn
                          </Badge>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Schedule */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-ds-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg flex items-center gap-ds-2">
              <Clock className="h-5 w-5" />
              Vandaag Gepland
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-ds-3">
              <div className="flex items-center justify-between p-ds-3 border border-border rounded-md">
                <div>
                  <p className="font-medium text-sm">Wintermenu Instagram Post</p>
                  <p className="text-xs text-muted-foreground">14:00 - Instagram</p>
                </div>
                <Badge variant="outline">📸</Badge>
              </div>

              <div className="text-center text-muted-foreground text-sm py-ds-4">
                Geen verdere content gepland voor vandaag
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg flex items-center gap-ds-2">
              <Calendar className="h-5 w-5" />
              Deze Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-ds-3">
              <div className="flex items-center justify-between p-ds-3 border border-border rounded-md">
                <div>
                  <p className="font-medium text-sm">Chef's Tips LinkedIn</p>
                  <p className="text-xs text-muted-foreground">Morgen 10:00</p>
                </div>
                <Badge variant="outline">🔗</Badge>
              </div>

              <div className="flex items-center justify-between p-ds-3 border border-border rounded-md">
                <div>
                  <p className="font-medium text-sm">Weekend Menu Facebook</p>
                  <p className="text-xs text-muted-foreground">Vrijdag 16:00</p>
                </div>
                <Badge variant="outline">👥</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
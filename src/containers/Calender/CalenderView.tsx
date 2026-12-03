"use client"

import { translate as t } from "@/i18n";
import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CalendarDays, Calendar, CalendarRange, Plus } from "lucide-react"
import { getCurrentPersianDate, formatPersianDate } from "./solar-hijri"
import type { ViewMode, CalendarEvent } from "./event-types"
import { CalendarNavigation } from "./calendar-navigation"
import { MiniCalendar } from "./mini-calendar"
import { EventModal } from "./event-modal"
import { EventList } from "./event-list"
import { DayView } from "./day-view"
import { WeekView } from "./week-view"
import { YearView } from "./year-view"
import { useEvents } from "./use-events"

export default function CalendarView() {
  const [viewMode, setViewMode] = useState<ViewMode>("day")
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isEventModalOpen, setIsEventModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | undefined>()
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | undefined>()

  const { events, addEvent, updateEvent, deleteEvent, getEventsForDate } = useEvents()
  const currentPersianDate = getCurrentPersianDate()

  const handleCreateEvent = (date?: Date, time?: string) => {
    setEditingEvent(undefined)
    setSelectedTimeSlot(time)
    if (date) setCurrentDate(date)
    setIsEventModalOpen(true)
  }

  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event)
    setSelectedTimeSlot(undefined)
    setIsEventModalOpen(true)
  }

  const handleSaveEvent = (eventData: Omit<CalendarEvent, "id">) => {
    if (editingEvent) {
      updateEvent(editingEvent.id, eventData)
    } else {
      addEvent(eventData)
    }
    setIsEventModalOpen(false)
    setEditingEvent(undefined)
    setSelectedTimeSlot(undefined)
  }

  const handleDeleteEvent = (eventId: string) => {
    if (confirm(t("deleteThisEvent"))) {
      deleteEvent(eventId)
    }
  }

  const todayEvents = getEventsForDate(currentDate)

  const renderCalendarView = () => {
    switch (viewMode) {
      case "day":
        return (
          <DayView
            selectedDate={currentDate}
            events={events}
            onCreateEvent={handleCreateEvent}
            onEditEvent={handleEditEvent}
            onDeleteEvent={handleDeleteEvent}
          />
        )
      case "week":
        return (
          <WeekView
            selectedDate={currentDate}
            events={events}
            onCreateEvent={handleCreateEvent}
            onEditEvent={handleEditEvent}
            onDeleteEvent={handleDeleteEvent}
          />
        )
      case "year":
        return (
          <YearView
            selectedDate={currentDate}
            events={events}
            onDateSelect={setCurrentDate}
            onCreateEvent={handleCreateEvent}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-w-0 bg-background [contain:inline-size]">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{t("solarHijriCalendar")}</h1>
              <p className="text-sm text-muted-foreground">
                {formatPersianDate(currentPersianDate, true)}
              </p>
            </div>
            <Button
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => handleCreateEvent()}
            >
              <Plus className="w-4 h-4 ml-2" />{t("newEvent")}</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* View Mode Selector */}
            <Card className="p-4 bg-card border-border">
              <h2 className="text-lg font-semibold mb-4 text-card-foreground">{t("view")}</h2>
              <div className="space-y-2">
                <Button
                  variant={viewMode === "day" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setViewMode("day")}
                >
                  <CalendarDays className="w-4 h-4 ml-2" />{t("daily")}</Button>
                <Button
                  variant={viewMode === "week" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setViewMode("week")}
                >
                  <Calendar className="w-4 h-4 ml-2" />{t("weekly")}</Button>
                <Button
                  variant={viewMode === "year" ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => setViewMode("year")}
                >
                  <CalendarRange className="w-4 h-4 ml-2" />{t("yearly")}</Button>
              </div>
            </Card>

            <MiniCalendar selectedDate={currentDate} onDateSelect={setCurrentDate} />

            <Card className="p-4 bg-card border-border">
              <h3 className="text-lg font-semibold mb-4 text-card-foreground">{t("eventsForSelectedDayPrefix")}{todayEvents.length})
              </h3>
              <EventList
                events={todayEvents}
                onEditEvent={handleEditEvent}
                onDeleteEvent={handleDeleteEvent}
                selectedDate={currentDate}
              />
            </Card>
          </div>

          {/* Main Calendar Area */}
          <div className="min-w-0 lg:col-span-3">
            <Card className="p-6 bg-card border-border">
              <CalendarNavigation
                currentDate={currentDate}
                viewMode={viewMode}
                onDateChange={setCurrentDate}
              />

              <div className="min-w-0 overflow-x-auto">{renderCalendarView()}</div>
            </Card>
          </div>
        </div>
      </div>

      {isEventModalOpen && <EventModal
        onClose={() => {
          setIsEventModalOpen(false)
          setEditingEvent(undefined)
          setSelectedTimeSlot(undefined)
        }}
        onSave={handleSaveEvent}
        selectedDate={editingEvent?.startDate ?? currentDate}
        editingEvent={editingEvent}
        selectedTimeSlot={selectedTimeSlot}
      />}
    </div>
  )
}

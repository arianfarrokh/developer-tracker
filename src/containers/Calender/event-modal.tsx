"use client"

import { translate as t } from "@/i18n";
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import type { CalendarEvent } from "./event-types"
import { jsDateToPersian, formatPersianDate } from "./solar-hijri"
import { Calendar, Clock } from "lucide-react"

interface EventModalProps {
  onClose: () => void
  onSave: (event: Omit<CalendarEvent, "id">) => void
  selectedDate: Date
  editingEvent?: CalendarEvent
  selectedTimeSlot?: string
}

const EVENT_CATEGORIES = [
  { value: "work", label: t("work"), color: "#059669" },
  { value: "personal", label: t("personal"), color: "#10b981" },
  { value: "holiday", label: t("holiday"), color: "#dc2626" },
  { value: "reminder", label: t("reminder"), color: "#f59e0b" },
  { value: "health", label: t("health"), color: "#0891b2" },
  { value: "other", label: t("other"), color: "#7c3aed" },
] as const

export function EventModal({ onClose, onSave, selectedDate, editingEvent, selectedTimeSlot }: EventModalProps) {
  const initialStart = editingEvent?.startTime ?? selectedTimeSlot ?? "09:00"
  const [hour, minute] = initialStart.split(":").map(Number)
  const nextHour = hour === 23 ? "23:59" : `${String(hour + 1).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
  const [title, setTitle] = useState(editingEvent?.title ?? "")
  const [description, setDescription] = useState(editingEvent?.description ?? "")
  const [startTime, setStartTime] = useState(initialStart)
  const [endTime, setEndTime] = useState(editingEvent?.endTime ?? nextHour)
  const [isAllDay, setIsAllDay] = useState(editingEvent?.isAllDay ?? false)
  const [category, setCategory] = useState<CalendarEvent["category"]>(editingEvent?.category ?? "personal")

  const persianDate = jsDateToPersian(selectedDate)

  const canSave = Boolean(title.trim()) && (isAllDay || Boolean(startTime && endTime && startTime < endTime))

  const handleSave = () => {
    if (!canSave) return

    const startDate = new Date(selectedDate)
    const endDate = new Date(selectedDate)

    if (!isAllDay) {
      const [startHour, startMinute] = startTime.split(":").map(Number)
      const [endHour, endMinute] = endTime.split(":").map(Number)

      startDate.setHours(startHour, startMinute, 0, 0)
      endDate.setHours(endHour, endMinute, 0, 0)
    } else {
      startDate.setHours(0, 0, 0, 0)
      endDate.setHours(23, 59, 59, 999)
    }

    const selectedCategory = EVENT_CATEGORIES.find((cat) => cat.value === category)

    const eventData: Omit<CalendarEvent, "id"> = {
      title: title.trim(),
      description: description.trim() || undefined,
      startDate,
      endDate,
      startTime: isAllDay ? undefined : startTime,
      endTime: isAllDay ? undefined : endTime,
      isAllDay,
      category,
      color: selectedCategory?.color,
      persianDate: {
        year: persianDate.year,
        month: persianDate.month,
        day: persianDate.day,
      },
    }

    onSave(eventData)
  }

  const handleClose = () => {
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) handleClose() }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            {editingEvent ? t("editEvent") : t("newEvent")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Date Display */}
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm text-muted-foreground">{t("selectedDate")}</p>
            <p className="font-medium">{formatPersianDate(persianDate, true)}</p>
            {selectedTimeSlot && !editingEvent && (
              <p className="text-sm text-muted-foreground mt-1">{t("selectedTime")}{" "}{selectedTimeSlot}</p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">{t("eventTitle")}</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("enterTheEventTitle")}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">{t("description")}</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("additionalDescriptionOptional")}
              rows={3}
            />
          </div>

          {/* All Day Toggle */}
          <div className="flex items-center justify-between">
            <Label htmlFor="all-day">{t("allDay")}</Label>
            <Switch id="all-day" checked={isAllDay} onCheckedChange={setIsAllDay} />
          </div>

          {/* Time Selection */}
          {!isAllDay && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-time">{t("startTime")}</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="start-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-time">{t("endTime")}</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="end-time"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Category */}
          <div className="space-y-2">
            <Label>{t("category")}</Label>
            <Select items={EVENT_CATEGORIES} value={category} onValueChange={(value) => setCategory(value ?? "personal")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose}>{t("cancel")}</Button>
          <Button onClick={handleSave} disabled={!canSave} className="bg-primary hover:bg-primary/90">
            {editingEvent ? t("saveChanges") : t("createEvent")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { translate as t } from "@/i18n";
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { formatPersianDate, jsDateToPersian, PERSIAN_MONTHS } from "./solar-hijri"
import type { ViewMode } from "./event-types"

interface CalendarNavigationProps {
  currentDate: Date
  viewMode: ViewMode
  onDateChange: (date: Date) => void
}

export function CalendarNavigation({ currentDate, viewMode, onDateChange }: CalendarNavigationProps) {
  const navigateDate = (direction: "prev" | "next") => {
    const newDate = new Date(currentDate)

    switch (viewMode) {
      case "day":
        newDate.setDate(newDate.getDate() + (direction === "next" ? 1 : -1))
        break
      case "week":
        newDate.setDate(newDate.getDate() + (direction === "next" ? 7 : -7))
        break
      case "year":
        newDate.setFullYear(newDate.getFullYear() + (direction === "next" ? 1 : -1))
        break
    }

    onDateChange(newDate)
  }

  const goToToday = () => {
    onDateChange(new Date())
  }

  const getNavigationTitle = () => {
    const pDate = jsDateToPersian(currentDate)

    switch (viewMode) {
      case "day":
        return formatPersianDate(pDate, true)
      case "week":
        return t("week", PERSIAN_MONTHS[pDate.month - 1], pDate.year)
      case "year":
        return t("year", pDate.year)
      default:
        return formatPersianDate(pDate)
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-semibold text-card-foreground">
          {viewMode === "day" && t("dailyView")}
          {viewMode === "week" && t("weeklyView")}
          {viewMode === "year" && t("yearlyView")}
        </h2>
        <div className="text-lg font-medium text-muted-foreground">
          {getNavigationTitle()}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => navigateDate("prev")}>
          <ChevronRight className="w-4 h-4 ltr:rotate-180" />{t("previous")}</Button>
        <Button variant="outline" size="sm" onClick={goToToday}>{t("today")}</Button>
        <Button variant="outline" size="sm" onClick={() => navigateDate("next")}>{t("next")}<ChevronLeft className="w-4 h-4 ltr:rotate-180" />
        </Button>
      </div>
    </div>
  )
}

"use client";

import * as React from "react";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  ChevronsLeft,
  ChevronsRight,
  Check,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isToday,
  addDays,
  parseISO,
  isValid,
} from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CalendarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  title?: string;
}

export function CalendarPickerModal({
  isOpen,
  onClose,
  selectedDate,
  onSelectDate,
  title = "Select Date",
}: CalendarPickerModalProps) {
  const [currentMonth, setCurrentMonth] = useState<Date>(selectedDate || new Date());

  // Keep currentMonth synced when modal opens
  React.useEffect(() => {
    if (isOpen && selectedDate && isValid(selectedDate)) {
      setCurrentMonth(selectedDate);
    }
  }, [isOpen, selectedDate]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Monday start
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const handleDayClick = (day: Date) => {
    onSelectDate(day);
    onClose();
  };

  const handleDirectDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    const parsed = parseISO(val);
    if (isValid(parsed)) {
      setCurrentMonth(parsed);
      onSelectDate(parsed);
      onClose();
    }
  };

  const jumpTo = (target: Date) => {
    setCurrentMonth(target);
    onSelectDate(target);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[340px] sm:max-w-sm p-4 rounded-2xl">
        <DialogHeader className="pb-1">
          <DialogTitle className="text-sm font-semibold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4 text-primary" />
              <span>{title}</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              className="text-[11px] h-6 px-2 text-primary border-primary/30 hover:bg-primary/10"
              onClick={() => jumpTo(new Date())}
            >
              Today
            </Button>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Jump to any day to view or schedule tasks and plans.
          </DialogDescription>
        </DialogHeader>

        {/* Quick Date Input for lightning jumping to any year/month */}
        <div className="pt-1 pb-2">
          <label className="text-[10px] uppercase font-semibold text-muted-foreground block mb-1">
            Jump Directly to Date
          </label>
          <input
            type="date"
            defaultValue={format(selectedDate, "yyyy-MM-dd")}
            onChange={handleDirectDateInput}
            className="w-full h-8 px-2.5 text-xs rounded-lg border border-border bg-background focus:outline-hidden focus:ring-1 focus:ring-primary text-foreground"
          />
        </div>

        {/* Month Navigation Header */}
        <div className="flex items-center justify-between py-1 px-1 bg-muted/40 rounded-lg">
          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 12))}
              title="Previous Year"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              title="Previous Month"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
          </div>

          <span className="text-xs font-semibold tracking-tight text-foreground">
            {format(currentMonth, "MMMM yyyy")}
          </span>

          <div className="flex items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              title="Next Month"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 12))}
              title="Next Year"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-muted-foreground py-1">
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
          <span>Su</span>
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isTodayDay = isToday(day);

            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => handleDayClick(day)}
                className={cn(
                  "h-8 w-full rounded-md text-xs font-medium flex items-center justify-center transition-colors relative",
                  !isCurrentMonth && "text-muted-foreground/30",
                  isCurrentMonth && !isSelected && "text-foreground hover:bg-muted/70",
                  isSelected && "bg-primary text-primary-foreground font-semibold shadow-xs",
                  isTodayDay && !isSelected && "border border-primary text-primary font-bold"
                )}
              >
                <span>{format(day, "d")}</span>
                {isTodayDay && !isSelected && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Shortcuts */}
        <div className="pt-2 border-t border-border/60 flex items-center justify-between text-xs">
          <Button
            variant="ghost"
            size="sm"
            className="text-[11px] h-7 px-2 text-muted-foreground"
            onClick={() => jumpTo(new Date())}
          >
            Today
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-[11px] h-7 px-2 text-muted-foreground"
            onClick={() => jumpTo(addDays(new Date(), 1))}
          >
            Tomorrow
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-[11px] h-7 px-2 text-muted-foreground"
            onClick={() => jumpTo(addDays(new Date(), 7))}
          >
            +1 Week
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-[11px] h-7 px-2 text-muted-foreground"
            onClick={() => jumpTo(addMonths(new Date(), 1))}
          >
            +1 Month
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  dateFromKey,
  dateFromStored,
  dateKey,
  getGreeting,
} from "@/lib/nutrition";

type CalendarDay = {
  key: string;
  today: boolean;
  short: string;
  number: number;
};

export function useDate() {
  const [selectedDate, setSelectedDate] = useState("");
  const [greeting, setGreeting] = useState("Olá");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setSelectedDate(dateKey(new Date()));
      setGreeting(getGreeting());
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    const updateGreeting = () => setGreeting(getGreeting());
    const timer = window.setInterval(updateGreeting, 60_000);
    window.addEventListener("focus", updateGreeting);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", updateGreeting);
    };
  }, []);

  const weekDays = useMemo<CalendarDay[]>(() => {
    if (!selectedDate) return [];

    const today = dateKey(new Date());
    const selected = dateFromKey(selectedDate);
    const monday = new Date(selected);
    monday.setDate(selected.getDate() - ((selected.getDay() + 6) % 7));

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      return {
        key: dateKey(date),
        today: dateKey(date) === today,
        short: new Intl.DateTimeFormat("pt-BR", { weekday: "short" })
          .format(date)
          .replace(".", ""),
        number: date.getDate(),
      };
    });
  }, [selectedDate]);

  const selectedDateObject = useMemo(
    () =>
      selectedDate
        ? dateFromStored(selectedDate)
        : new Date("2020-01-01T12:00:00"),
    [selectedDate],
  );

  const shiftDate = useCallback(
    (offset: number) => {
      const date = dateFromKey(selectedDate);
      date.setDate(date.getDate() + offset);
      setSelectedDate(dateKey(date));
    },
    [selectedDate],
  );

  return {
    loaded,
    greeting,
    selectedDate,
    selectedDateObject,
    setSelectedDate,
    weekDays,
    shiftDate,
  };
}

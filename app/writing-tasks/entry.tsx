"use client";

import { createContext, type ReactNode } from "react";

export const WritingEntry = createContext<{ index: number | null; sample: boolean } | null>(null);

export function writingTaskUrl(number: string, sample = false) {
  return "/writing-tasks?article=" + encodeURIComponent(number) + (sample ? "&sample=1" : "");
}

export function WritingEntryProvider({ index, sample, children }: {
  index: number | null; sample: boolean; children: ReactNode;
}) {
  return <WritingEntry.Provider value={{ index, sample }}>{children}</WritingEntry.Provider>;
}

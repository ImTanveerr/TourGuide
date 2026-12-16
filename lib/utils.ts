import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** The message of a caught error, whatever was thrown. */
export function getErrorMessage(error: unknown, fallback = ""): string {
  return error instanceof Error ? error.message : fallback
}

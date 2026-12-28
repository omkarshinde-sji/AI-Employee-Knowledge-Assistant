import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function sourceLabel(source: string) {
  switch (source) {
    case "jira":
      return "Jira";
    case "github":
      return "GitHub";
    case "drive":
      return "Google Drive";
    case "outlook":
      return "Outlook";
    case "kb":
      return "Internal KB";
    case "upload":
      return "Captured knowledge";
    default:
      return source;
  }
}

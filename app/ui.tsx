import { Circle, CircleAlert, ClipboardCheck } from "lucide-react";
import { outcomes } from "../lib/copy";
import type { Language, Outcome } from "../lib/registry";

export const outcomeIcons = { cancellation: ClipboardCheck, review: CircleAlert, none: Circle };
const dateFormatters = {
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" }),
  tr: new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium", timeZone: "UTC" }),
};

export function formatDate(date: string, language: Language) {
  return dateFormatters[language].format(new Date(date + "T00:00:00Z"));
}

export function Badge({ outcome, language }: { outcome: Outcome; language: Language }) {
  const Icon = outcomeIcons[outcome];
  return <span className={`badge badge-${outcome}`}><Icon size={14} aria-hidden />{outcomes[outcome][language]}</span>;
}

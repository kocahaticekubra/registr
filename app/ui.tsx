import { Circle, CircleAlert, ClipboardCheck } from "lucide-react";
import { outcomes } from "../lib/copy";
import type { Language, Outcome } from "../lib/registry";

export const outcomeIcons = { cancellation: ClipboardCheck, review: CircleAlert, none: Circle };

export function Badge({ outcome, language }: { outcome: Outcome; language: Language }) {
  const Icon = outcomeIcons[outcome];
  return <span className={`badge badge-${outcome}`}><Icon size={14} aria-hidden />{outcomes[outcome][language]}</span>;
}

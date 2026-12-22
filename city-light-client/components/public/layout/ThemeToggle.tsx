"use client";

import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/lib/providers/theme-provider";
import { useLocale } from "@/lib/providers/locale-provider";
import type { ThemePreference } from "@/lib/theme";

interface ThemeToggleProps {
  isSolid: boolean;
}

export default function ThemeToggle({ isSolid }: ThemeToggleProps) {
  const { preference, setPreference } = useTheme();
  const { messages } = useLocale();
  const [storageError, setStorageError] = useState("");
  const themeOptions: {
    value: ThemePreference;
    label: string;
    Icon: typeof Sun;
  }[] = [
    { value: "light", label: messages.theme.light, Icon: Sun },
    { value: "dark", label: messages.theme.dark, Icon: Moon },
    { value: "system", label: messages.theme.system, Icon: Monitor },
  ];
  const CurrentIcon =
    themeOptions.find((option) => option.value === preference)?.Icon ?? Sun;
  const currentLabel =
    themeOptions.find((option) => option.value === preference)?.label ??
    messages.theme.system;

  function handlePreferenceChange(value: string) {
    if (value !== "light" && value !== "dark" && value !== "system") {
      return;
    }

    try {
      setPreference(value);
      setStorageError("");
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : messages.theme.saveError,
      );
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={`${messages.theme.colorTheme}: ${currentLabel}. ${messages.theme.chooseTheme}`}
        title={`${messages.theme.colorTheme}: ${currentLabel}`}
        className={`flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          isSolid
            ? "text-foreground hover:bg-muted"
            : "text-primary-foreground hover:bg-primary-foreground/10"
        }`}
      >
        <CurrentIcon size={18} aria-hidden="true" />
        <span className="sr-only">{messages.theme.chooseColorTheme}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{messages.theme.appearance}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={preference}
            onValueChange={handlePreferenceChange}
          >
            {themeOptions.map(({ value, label, Icon }) => (
              <DropdownMenuRadioItem key={value} value={value} closeOnClick>
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {storageError && (
          <p role="status" className="px-2 py-1.5 text-xs text-destructive">
            {storageError}
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

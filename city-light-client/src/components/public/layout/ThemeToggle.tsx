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
import { useTheme } from "@/providers/theme-provider";
import type { ThemePreference } from "@/lib/theme";

const themeOptions: {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

interface ThemeToggleProps {
  isSolid: boolean;
}

export default function ThemeToggle({ isSolid }: ThemeToggleProps) {
  const { preference, setPreference } = useTheme();
  const [storageError, setStorageError] = useState("");
  const CurrentIcon =
    themeOptions.find((option) => option.value === preference)?.Icon ?? Sun;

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
          : "The theme preference could not be saved.",
      );
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={`Color theme: ${preference}. Choose theme`}
        title={`Color theme: ${preference}`}
        className={`flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          isSolid
            ? "text-foreground hover:bg-muted"
            : "text-primary-foreground hover:bg-primary-foreground/10"
        }`}
      >
        <CurrentIcon size={18} aria-hidden="true" />
        <span className="sr-only">Choose color theme</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={preference}
            onValueChange={handlePreferenceChange}
          >
            {themeOptions.map(({ value, label, Icon }) => (
              <DropdownMenuRadioItem key={value} value={value}>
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

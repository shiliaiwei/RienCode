"use client";
import { useEffect, useId, useRef, useState } from "react";
import { CaretDown, Check, X } from "@phosphor-icons/react";
import { provinces, provinceOf } from "@/lib/league";
import {
  choices,
  universities,
  tagLimit,
  type Choice,
} from "@/lib/profile-options";

type Field = {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function Province({
  value,
  disabled,
  onChange,
  required,
}: Field & { required?: boolean }) {
  const region = provinceOf(value);
  return (
    <label>
      Province or capital
      <select
        value={region}
        required={required}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">
          {required ? "Choose a province or capital" : "None selected"}
        </option>
        {region && !provinces.includes(region) && (
          <option disabled value={region}>
            {region} (previous)
          </option>
        )}
        {provinces.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}

function fold(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function Picker({
  kind,
  value,
  disabled,
  onChange,
  label,
}: Field & { kind: Choice | "school"; label: string }) {
  const [open, setOpen] = useState(false);
  const [query, search] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (open) button.current?.scrollIntoView({ block: "start" });
  }, [open]);
  const school = kind === "school";
  const selected = value ? (school ? [value] : value.split(", ")) : [];
  const options: ReadonlyArray<readonly [string, string?]> = school
    ? universities
    : choices[kind].map((name) => [name]);
  const term = fold(query);
  const matches = open
    ? options.filter(([name, alias]) =>
        fold(name + " " + (alias ?? "")).includes(term),
      )
    : [];
  const legacy = selected.some(
    (tag) => !options.some(([name]) => name === tag),
  );
  function close() {
    setOpen(false);
    search("");
    button.current?.focus();
  }
  function remove(name: string) {
    onChange(selected.filter((item) => item !== name).join(", "));
  }
  function pick(name: string) {
    if (school) {
      onChange(name);
      close();
      return;
    }
    if (selected.includes(name)) remove(name);
    else onChange([...selected, name].join(", "));
    search("");
  }
  return (
    <div
      className="pref-picker pref-wide"
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <div className="pref-picker-label">
        <span id={id}>{label}</span>
        <small>
          {school ? "Optional · Private" : selected.length + " / " + tagLimit}
        </small>
      </div>
      <button
        ref={button}
        disabled={disabled}
        className="pref-select"
        type="button"
        aria-expanded={open}
        aria-labelledby={id + " " + id + "-value"}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span id={id + "-value"}>
          {school
            ? value || "Search by name or abbreviation"
            : selected.length
              ? "Edit selection"
              : "Choose " + label.toLowerCase()}
        </span>
        <CaretDown weight="bold" size={16} aria-hidden />
      </button>
      {selected.length > 0 && (
        <div className="pref-tags">
          {selected.map((name, i) => (
            <button
              type="button"
              disabled={disabled}
              key={i}
              onClick={() => remove(name)}
              aria-label={"Remove " + name}
            >
              {school ? "Clear selection" : name} <X size={13} weight="bold" />
            </button>
          ))}
        </div>
      )}
      {legacy && (
        <small>Previous entry. Remove it to choose from the list.</small>
      )}
      {open && (
        <div className="pref-options">
          <input
            autoFocus
            type="search"
            autoComplete="off"
            placeholder={
              school
                ? "Try RUPP or Phnom Penh"
                : "Filter " + label.toLowerCase()
            }
            value={query}
            aria-label={"Search " + label.toLowerCase()}
            disabled={disabled}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (
                  !e.nativeEvent.isComposing &&
                  matches.length === 1 &&
                  (school ||
                    selected.length < tagLimit ||
                    selected.includes(matches[0][0]))
                )
                  pick(matches[0][0]);
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                e.currentTarget.nextElementSibling
                  ?.querySelector<HTMLButtonElement>("button:enabled")
                  ?.focus();
              }
            }}
          />
          <div
            role="group"
            aria-labelledby={id}
            className={school ? "pref-schools" : "pref-choices"}
          >
            {matches.length === 0 && (
              <small>No matches. Try a different search.</small>
            )}
            {matches.map(([name, alias]) => {
              const active = selected.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  disabled={
                    disabled ||
                    (!school && !active && selected.length >= tagLimit)
                  }
                  onClick={() => pick(name)}
                >
                  {active && <Check weight="bold" size={14} />}
                  {name} {alias && <small>{alias}</small>}
                </button>
              );
            })}
          </div>
          <button className="pref-done" type="button" onClick={close}>
            {school ? "Cancel" : "Done"}
          </button>
        </div>
      )}
    </div>
  );
}

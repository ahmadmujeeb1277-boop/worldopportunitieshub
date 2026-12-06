"use client";

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}
      className="cursor-pointer hover:text-primary"
    >
      Cookie Settings
    </button>
  );
}

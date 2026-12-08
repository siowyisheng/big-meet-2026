// The Player Name: chosen once per phone or browser, used by every Activity.
// Also a stable device id, so Activities can tell phones apart even if two people pick the same name.
import { useEffect, useState } from 'react';

const NAME_KEY = 'player:name';
const DEVICE_KEY = 'player:device';
const CHANGE_EVENT = 'player-name-change';

// Earlier versions kept these under Trapwords-specific keys.
function migrate() {
  for (const [oldKey, newKey] of [['trapwords:name', NAME_KEY], ['trapwords:device', DEVICE_KEY]]) {
    const old = localStorage.getItem(oldKey);
    if (old && !localStorage.getItem(newKey)) localStorage.setItem(newKey, old);
  }
}

export function getDeviceId(): string {
  migrate();
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function getPlayerName(): string {
  migrate();
  return localStorage.getItem(NAME_KEY) ?? '';
}

export function setPlayerName(name: string) {
  const clean = name.trim().slice(0, 20);
  if (clean) localStorage.setItem(NAME_KEY, clean);
  else localStorage.removeItem(NAME_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** The Player Name, kept in sync across tabs and components. Empty until chosen. */
export function usePlayerName(): string {
  const [name, setName] = useState(getPlayerName);
  useEffect(() => {
    const sync = () => setName(getPlayerName());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  return name;
}

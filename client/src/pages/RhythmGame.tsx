// ============================================================
// BEAT EDGE - Main Game Controller
// Manages screen transitions: Title → SongSelect → Gameplay → Result
// Design: Cyberpunk Neon - full-screen game container
// ============================================================
import { useState, useCallback, useEffect } from "react";
import type { SongData, GameScore, GameSettings } from "@/lib/gameTypes";
import { DEFAULT_SETTINGS } from "@/lib/gameTypes";
import TitleScreen from "./TitleScreen";
import SongSelect from "./SongSelect";
import GamePlay from "./GamePlay";
import ResultScreen from "./ResultScreen";
import SettingsScreen from "./SettingsScreen";

type Screen = "title" | "songSelect" | "playing" | "result" | "settings";

const SETTINGS_KEY = "beat-edge-settings";

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(s: GameSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {}
}

export default function RhythmGame() {
  const [screen, setScreen] = useState<Screen>("title");
  const [selectedSong, setSelectedSong] = useState<SongData | null>(null);
  const [lastScore, setLastScore] = useState<GameScore | null>(null);
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [settingsFrom, setSettingsFrom] = useState<Screen>("songSelect");

  // Prevent default touch behaviors (scroll, zoom) on the game
  useEffect(() => {
    const prevent = (e: TouchEvent) => {
      if ((e.target as HTMLElement)?.closest("[data-game-container]")) {
        e.preventDefault();
      }
    };
    document.addEventListener("touchmove", prevent, { passive: false });
    document.addEventListener("touchstart", prevent, { passive: false });
    return () => {
      document.removeEventListener("touchmove", prevent);
      document.removeEventListener("touchstart", prevent);
    };
  }, []);

  const handleSaveSettings = useCallback((s: GameSettings) => {
    setSettings(s);
    saveSettings(s);
  }, []);

  const handleOpenSettings = useCallback((from: Screen) => {
    setSettingsFrom(from);
    setScreen("settings");
  }, []);

  const handleSelectSong = useCallback((song: SongData) => {
    setSelectedSong(song);
    setScreen("playing");
  }, []);

  const handleFinish = useCallback((score: GameScore) => {
    setLastScore(score);
    setScreen("result");
  }, []);

  const handleRetry = useCallback(() => {
    if (selectedSong) setScreen("playing");
  }, [selectedSong]);

  return (
    <div
      data-game-container
      className="fixed inset-0 overflow-hidden"
      style={{
        background: "#050510",
        // Ensure proper viewport on mobile
        height: "100dvh",
        width: "100dvw",
      }}
    >
      {/* Google Fonts loaded inline for game fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&display=swap');
        * { -webkit-tap-highlight-color: transparent; }
        input[type=range] { -webkit-appearance: none; appearance: none; background: transparent; }
      `}</style>

      {/* Screen container - max width for desktop, full on mobile */}
      <div
        className="relative mx-auto h-full"
        style={{
          maxWidth: screen === "playing" ? "480px" : "520px",
          width: "100%",
        }}
      >
        {screen === "title" && (
          <TitleScreen onStart={() => setScreen("songSelect")} />
        )}

        {screen === "songSelect" && (
          <SongSelect
            settings={settings}
            onSelect={handleSelectSong}
            onSettings={() => handleOpenSettings("songSelect")}
            onBack={() => setScreen("title")}
          />
        )}

        {screen === "playing" && selectedSong && (
          <GamePlay
            song={selectedSong}
            settings={settings}
            onBack={() => setScreen("songSelect")}
            onFinish={handleFinish}
          />
        )}

        {screen === "result" && selectedSong && lastScore && (
          <ResultScreen
            score={lastScore}
            song={selectedSong}
            onRetry={handleRetry}
            onBack={() => setScreen("songSelect")}
          />
        )}

        {screen === "settings" && (
          <SettingsScreen
            settings={settings}
            onSave={handleSaveSettings}
            onBack={() => setScreen(settingsFrom)}
          />
        )}
      </div>
    </div>
  );
}

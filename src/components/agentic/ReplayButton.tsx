"use client";

import { REPLAY_EVENT } from "./AgenticBuilder";

export default function ReplayButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}
      className="text-link text-sm font-semibold"
    >
      Replay the build
    </button>
  );
}

import { describe, it, expect } from "vitest";
import { birthdayConfig } from "./birthdayConfig.js";

describe("birthdayConfig shape", () => {
  it("has all required keys", () => {
    for (const key of [
      "recipientName",
      "welcomeMessage",
      "birthdayMessage",
      "finalLetter",
      "musicPath",
      "photos",
      "messageBoards",
      "birthdayBoardText",
    ]) {
      expect(birthdayConfig).toHaveProperty(key);
    }
  });

  it("has at least 4 photos, each with src and caption", () => {
    expect(birthdayConfig.photos.length).toBeGreaterThanOrEqual(4);
    for (const p of birthdayConfig.photos) {
      expect(typeof p.src).toBe("string");
      expect(p.src.length).toBeGreaterThan(0);
      expect(typeof p.caption).toBe("string");
    }
  });

  it("has at least 3 message boards, each with title and body", () => {
    expect(birthdayConfig.messageBoards.length).toBeGreaterThanOrEqual(3);
    for (const b of birthdayConfig.messageBoards) {
      expect(typeof b.title).toBe("string");
      expect(typeof b.body).toBe("string");
    }
  });

  it("defaults musicPath to /audio/music.mp3", () => {
    expect(birthdayConfig.musicPath).toBe("/audio/music.mp3");
  });
});

import { describe, expect, it } from "vitest";
import {
  CATEGORIES,
  DRUM_KEYS,
  DRUM_NAMES,
  PIANO_KEYS,
  drumSound,
  noteName,
  programLabel,
  soundfontName,
} from "./gm";

describe("General MIDI names", () => {
  it("has sixteen categories of eight", () => {
    expect(CATEGORIES).toHaveLength(16);
    expect(CATEGORIES.every((c) => c.instruments.length === 8)).toBe(true);
  });

  it("numbers programs the way the 2016 dropdowns did", () => {
    expect(programLabel(0)).toBe("0 Acoustic Grand Piano");
    expect(programLabel(33)).toBe("33 Electric Bass (finger)");
    expect(programLabel(127)).toBe("127 Gunshot");
  });

  it("lines programs up with the soundfont's files", () => {
    expect(soundfontName(0)).toBe("acoustic_grand_piano");
    expect(soundfontName(54)).toBe("synth_choir"); // GM's "Synth Voice"
    expect(soundfontName(87)).toBe("lead_8_bass__lead");
    expect(soundfontName(127)).toBe("gunshot");
  });

  it("names notes", () => {
    expect(noteName(60)).toBe("C4");
    expect(noteName(61)).toBe("C♯4");
    expect(noteName(36)).toBe("C2");
  });
});

describe("drum machines", () => {
  // Names as smplr reports them for four of the machines: groups, then the
  // samples in them. The TR-808's samples are "kick/bd0000"; the others'
  // are "hihat-closed", grouped under "hihat".
  const names = (groups: string, samples: string) => ({
    groups: groups.split(" "),
    samples: samples.split(" "),
  });
  const tr808 = names(
    "clap clave conga-hi conga-low conga-mid cowbell cymbal hihat-close hihat-open kick maraca mid-tom rimshot snare tom-hi tom-low",
    "clap/cp cowbell/cb hihat-close/ch hihat-open/oh00 kick/bd0000 snare/sd0000 tom-hi/ht00 tom-low/lt00",
  );
  const cr8000 = names(
    "clap clave conga cowbell cymball hihat kick rimshot snare tom",
    "clap clave conga-high conga-low cowbell cymball hihat-closed hihat-open kick rimshot snare tom-high tom-low",
  );
  const lm2 = names(
    "cabasa clap conga cowbell crash hhclosed hhopen kick ride snare stick tambourine tom",
    "cabasa clap conga-h conga-hh conga-l conga-ll conga-lll conga-m cowbell crash hhclosed-long hhclosed-short hhclosed hhopen kick-alt kick ride snare-h snare-l snare-m stick-h stick-l stick-m tambourine tom-h tom-hh tom-l tom-ll tom-m",
  );
  const rz1 = names(
    "clap clave cowbell crash hihat kick ride snare tom",
    "clap clave cowbell crash hihat-closed hihat-open kick ride snare tom-1 tom-2 tom-3",
  );

  it("finds each machine's own name for a GM drum", () => {
    expect(drumSound(36, tr808)).toBe("kick");
    expect(drumSound(42, tr808)).toBe("hihat-close");
    expect(drumSound(42, lm2)).toBe("hhclosed");
    expect(drumSound(35, lm2)).toBe("kick-alt");
    expect(drumSound(49, tr808)).toBe("cymbal");
    expect(drumSound(49, lm2)).toBe("crash");
  });

  it("reaches drums that only have a sample name, like hi-hats and toms", () => {
    // Matching groups alone ("hihat", "tom", "conga") left all of these silent.
    expect(drumSound(42, cr8000)).toBe("hihat-closed");
    expect(drumSound(46, cr8000)).toBe("hihat-open");
    expect(drumSound(41, cr8000)).toBe("tom-low");
    expect(drumSound(48, cr8000)).toBe("tom-high");
    expect(drumSound(63, cr8000)).toBe("conga-high");
    expect(drumSound(41, rz1)).toBe("tom-3");
    expect(drumSound(45, rz1)).toBe("tom-2");
    expect(drumSound(48, rz1)).toBe("tom-1");
    expect(drumSound(37, lm2)).toBe("stick-m");
    expect(drumSound(64, lm2)).toBe("conga-l");
  });

  it("gives the LM-2's two snare notes different snares", () => {
    expect(drumSound(38, lm2)).toBe("snare-m");
    expect(drumSound(40, lm2)).toBe("snare-h");
    expect(drumSound(38, cr8000)).toBe("snare");
  });

  it("stays quiet for drums a machine doesn't have", () => {
    expect(drumSound(81, tr808)).toBeUndefined();
    expect(drumSound(54, cr8000)).toBeUndefined(); // no tambourine on the CR-8000
  });

  it("puts a named drum on every drum key", () => {
    for (const { note } of DRUM_KEYS) expect(DRUM_NAMES[note]).toBeDefined();
  });
});

describe("computer keys", () => {
  it("covers an octave and a half with no gaps", () => {
    expect(PIANO_KEYS.map((k) => k.offset)).toEqual([...Array(18).keys()]);
  });

  it("uses the same keys for drums", () => {
    const pianoCodes = new Set(PIANO_KEYS.map((k) => k.code));
    expect(DRUM_KEYS.every((k) => pianoCodes.has(k.code))).toBe(true);
  });
});

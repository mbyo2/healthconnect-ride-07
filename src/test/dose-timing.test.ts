import { describe, it, expect } from "vitest";
import { formatDoseTiming, withDoseTiming, parseDoseTiming, timingNotation } from "@/utils/dose-timing";
describe("handwritten dose timing", () => {
  it("formats morning/evening as 1-0-1-0", () => {
    expect(timingNotation(["Morning","Evening"])).toBe("1-0-1-0");
    expect(formatDoseTiming(["Morning","Evening"])).toBe("Timing: Morning ✓ · Afternoon — · Evening ✓ · Night — (1-0-1-0).");
  });
  it("round-trips through instructions, keeping existing text", () => {
    const s = withDoseTiming(["Morning","Afternoon","Night"], "Twice daily. Take with food");
    expect(parseDoseTiming(s)).toEqual({ times:["Morning","Afternoon","Night"], rest:"Twice daily. Take with food" });
  });
  it("legacy instructions untouched", () => {
    expect(parseDoseTiming("Take after meals")).toEqual({times:[],rest:"Take after meals"});
    expect(withDoseTiming([], "Take after meals")).toBe("Take after meals");
  });
});

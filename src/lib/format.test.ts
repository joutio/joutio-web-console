import { describe, expect, it } from "vitest"

import { formatBytes } from "./format"

describe("formatBytes", () => {
  it("formats bytes with French units", () => {
    expect(formatBytes(null)).toBe("—")
    expect(formatBytes(512)).toBe("512 o")
    expect(formatBytes(2048)).toBe("2 Ko")
    expect(formatBytes(1536)).toBe("1,5 Ko")
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 Mo")
  })
})

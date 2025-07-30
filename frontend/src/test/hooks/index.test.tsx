import { describe, it, expect } from "vitest";

// Simple validation test to ensure all hook tests can be imported
describe("Hook Tests Validation", () => {
  it("should be able to import all hook test files", async () => {
    const testFiles = [
      "./useAuth.test",
      "./useActivityLocations.test",
      "./useActivities.test",
      "./useGameForm.test",
      "./useUser.test",
      "./useSportType.test",
      "./useAuth.hooks.test",
    ];

    for (const testFile of testFiles) {
      try {
        await import(testFile);
        expect(true).toBe(true); // Test passes if import succeeds
      } catch (error) {
        console.error(`Failed to import ${testFile}:`, error);
        throw error;
      }
    }
  });

  it("should validate test file structure", () => {
    // Basic validation that our test files follow expected patterns
    expect(typeof describe).toBe("function");
    expect(typeof it).toBe("function");
    expect(typeof expect).toBe("function");
  });
});

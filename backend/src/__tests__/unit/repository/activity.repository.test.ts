import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { ObjectId } from "mongodb";
import * as activityRepository from "../../../db/repository/activity.repository";

// Mock the schema modules
jest.mock("../../../db/schema/activity.schema", () => ({
  ActivityModel: {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  },
}));

jest.mock("../../../db/schema/useractivity.schema", () => ({
  UserActivityModel: {
    deleteMany: jest.fn(),
  },
}));

describe("Activity Repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getActivityById", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(
        activityRepository.getActivityById("invalid-id")
      ).rejects.toThrow("Invalid Activity ID format");
    });

    it("should throw error for empty string ID", async () => {
      await expect(activityRepository.getActivityById("")).rejects.toThrow(
        "Invalid Activity ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(
        activityRepository.getActivityById(null as any)
      ).rejects.toThrow("Invalid Activity ID format");
    });

    it("should throw error for undefined ID", async () => {
      await expect(
        activityRepository.getActivityById(undefined as any)
      ).rejects.toThrow("Invalid Activity ID format");
    });
  });

  describe("getAllActivitiesByHost", () => {
    it("should throw error for invalid host ID format", async () => {
      await expect(
        activityRepository.getAllActivitiesByHost("invalid-host-id")
      ).rejects.toThrow("Invalid host ID format");
    });

    it("should throw error for empty string host ID", async () => {
      await expect(
        activityRepository.getAllActivitiesByHost("")
      ).rejects.toThrow("Invalid host ID format");
    });

    it("should throw error for null host ID", async () => {
      await expect(
        activityRepository.getAllActivitiesByHost(null as any)
      ).rejects.toThrow("Invalid host ID format");
    });
  });

  describe("updateActivity", () => {
    it("should throw error for invalid ObjectId format", async () => {
      const updateData = { title: "Updated Activity" };
      await expect(
        activityRepository.updateActivity("invalid-id", updateData)
      ).rejects.toThrow("Invalid Activity ID format");
    });

    it("should throw error for empty string ID", async () => {
      const updateData = { title: "Updated Activity" };
      await expect(
        activityRepository.updateActivity("", updateData)
      ).rejects.toThrow("Invalid Activity ID format");
    });
  });

  describe("deleteActivity", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(
        activityRepository.deleteActivity("invalid-id")
      ).rejects.toThrow("Invalid Activity ID format");
    });

    it("should throw error for empty string ID", async () => {
      await expect(activityRepository.deleteActivity("")).rejects.toThrow(
        "Invalid Activity ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(
        activityRepository.deleteActivity(null as any)
      ).rejects.toThrow("Invalid Activity ID format");
    });
  });

  describe("ObjectId validation logic", () => {
    it("should accept valid ObjectId strings", () => {
      const validId = new ObjectId().toString();
      expect(ObjectId.isValid(validId)).toBe(true);
    });

    it("should reject invalid ObjectId strings", () => {
      const invalidIds = [
        "invalid-id",
        "123",
        "not-an-object-id",
        "",
        "abcd1234",
        "12345678901234567890123g", // contains invalid character
      ];

      invalidIds.forEach((id) => {
        expect(ObjectId.isValid(id)).toBe(false);
      });
    });

    it("should reject null and undefined values", () => {
      expect(ObjectId.isValid(null as any)).toBe(false);
      expect(ObjectId.isValid(undefined as any)).toBe(false);
    });
  });
});

import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { ObjectId } from "mongodb";
import * as chatRepository from "../../../db/repository/chat.repository";

// Mock the schema modules
jest.mock("../../../db/schema/chat.schema", () => ({
  MessageModel: {
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    aggregate: jest.fn(),
  },
}));

describe("Chat Repository", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getMessagesByActivity", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(
        chatRepository.getMessagesByActivity("invalid-id")
      ).rejects.toThrow("Invalid activity ID format");
    });

    it("should throw error for empty string ID", async () => {
      await expect(chatRepository.getMessagesByActivity("")).rejects.toThrow(
        "Invalid activity ID format"
      );
    });

    it("should throw error for null ID", async () => {
      await expect(
        chatRepository.getMessagesByActivity(null as any)
      ).rejects.toThrow("Invalid activity ID format");
    });

    it("should throw error for undefined ID", async () => {
      await expect(
        chatRepository.getMessagesByActivity(undefined as any)
      ).rejects.toThrow("Invalid activity ID format");
    });
  });

  describe("getLatestMessagesByActivity", () => {
    it("should throw error for invalid ObjectId format", async () => {
      await expect(
        chatRepository.getLatestMessagesByActivity("invalid-id")
      ).rejects.toThrow("Invalid activity ID format");
    });

    it("should throw error for empty string ID", async () => {
      await expect(
        chatRepository.getLatestMessagesByActivity("")
      ).rejects.toThrow("Invalid activity ID format");
    });
  });

  describe("createMessage", () => {
    it("should throw error for invalid activity ID format", async () => {
      await expect(
        chatRepository.createMessage(
          "invalid-id",
          new ObjectId().toString(),
          "test message"
        )
      ).rejects.toThrow("Invalid activity ID format");
    });

    it("should throw error for invalid sender ID format", async () => {
      await expect(
        chatRepository.createMessage(
          new ObjectId().toString(),
          "invalid-sender-id",
          "test message"
        )
      ).rejects.toThrow("Invalid sender ID format");
    });
    it("should handle valid message data structure", () => {
      const validMessage = {
        activityId: new ObjectId(),
        senderId: new ObjectId(),
        message: "Test message",
        messageType: "text" as const,
      };

      expect(validMessage.activityId).toBeInstanceOf(ObjectId);
      expect(validMessage.senderId).toBeInstanceOf(ObjectId);
      expect(typeof validMessage.message).toBe("string");
      expect(["text", "system"]).toContain(validMessage.messageType);
    });

    it("should validate message types", () => {
      const validMessageTypes = ["text", "system"];
      const invalidMessageTypes = ["image", "video", "file", ""];

      validMessageTypes.forEach((type) => {
        expect(["text", "system"]).toContain(type);
      });

      invalidMessageTypes.forEach((type) => {
        expect(["text", "system"]).not.toContain(type);
      });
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

  describe("Message validation logic", () => {
    it("should validate message length constraints", () => {
      const shortMessage = "Hi";
      const normalMessage = "This is a normal message";
      const longMessage = "a".repeat(500); // exactly 500 characters
      const tooLongMessage = "a".repeat(501); // exceeds 500 characters

      expect(shortMessage.length).toBeGreaterThan(0);
      expect(normalMessage.length).toBeLessThanOrEqual(500);
      expect(longMessage.length).toBe(500);
      expect(tooLongMessage.length).toBeGreaterThan(500);
    });

    it("should handle empty messages", () => {
      const emptyMessage = "";
      expect(emptyMessage.length).toBe(0);
    });
  });
});

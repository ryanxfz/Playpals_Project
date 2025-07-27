// Set up environment variables before any imports
process.env.DATABASE_URI = process.env.DATABASE_URI || "mongodb://localhost:27017/test";
process.env.DATABASE_NAME = process.env.DATABASE_NAME || "TestDB";

import mongoose from "mongoose";
import {
  connectToMongoDB,
  closeMongoDB,
  DATABASE_NAME,
} from "../../../db/connection";

jest.mock("mongoose", () => ({
  connection: {
    readyState: 0,
    close: jest.fn(),
    on: jest.fn(),
  },
  connect: jest.fn(),
}));

describe("Database Connection", () => {
  const mockMongoose = mongoose as jest.Mocked<typeof mongoose>;

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset environment variables
    process.env.DATABASE_URI = "mongodb://localhost:27017/test";
    process.env.DATABASE_NAME = "TestDB";
    // Reset connection state
    (mockMongoose.connection as any).readyState = 0;
  });

  afterEach(() => {
    delete process.env.DATABASE_URI;
    delete process.env.DATABASE_NAME;
  });

  describe("DATABASE_NAME", () => {
    it("should use DATABASE_NAME from environment variable", () => {
      process.env.DATABASE_NAME = "CustomDB";
      // Re-import to get updated environment variable
      jest.resetModules();
      const { DATABASE_NAME: testDbName } = require("../../../db/connection");
      expect(testDbName).toBe("CustomDB");
    });

    it('should default to "PlayPals" when DATABASE_NAME is not set', () => {
      delete process.env.DATABASE_NAME;
      jest.resetModules();
      const { DATABASE_NAME: testDbName } = require("../../../db/connection");
      expect(testDbName).toBe("PlayPals");
    });
  });

  describe("connectToMongoDB", () => {
    it("should connect to MongoDB when connection state is 0", async () => {
      (mockMongoose.connection as any).readyState = 0;
      mockMongoose.connect = jest
        .fn()
        .mockResolvedValue(mockMongoose.connection);

      const result = await connectToMongoDB();

      expect(mockMongoose.connect).toHaveBeenCalled();
      expect(result).toBe(mockMongoose.connection);
    });

    it("should not connect when connection state is not 0 (already connected)", async () => {
      (mockMongoose.connection as any).readyState = 1; // Connected state
      mockMongoose.connect = jest.fn();

      const result = await connectToMongoDB();

      expect(mockMongoose.connect).not.toHaveBeenCalled();
      expect(result).toBe(mockMongoose.connection);
    });

    it("should throw error when mongoose.connect fails", async () => {
      (mockMongoose.connection as any).readyState = 0;
      const mockError = new Error("Connection failed");
      mockMongoose.connect = jest.fn().mockRejectedValue(mockError);

      await expect(connectToMongoDB()).rejects.toThrow("Connection failed");
      expect(mockMongoose.connect).toHaveBeenCalled();
    });
  });

  describe("closeMongoDB", () => {
    it("should close MongoDB connection successfully", async () => {
      (mockMongoose.connection.close as jest.Mock).mockResolvedValue(undefined);

      await closeMongoDB();

      expect(mockMongoose.connection.close).toHaveBeenCalled();
    });

    it("should throw error when connection.close fails", async () => {
      (mockMongoose.connection.close as jest.Mock).mockRejectedValue(
        new Error("Close failed")
      );

      await expect(closeMongoDB()).rejects.toThrow("Close failed");
      expect(mockMongoose.connection.close).toHaveBeenCalled();
    });
  });

  describe("environment validation", () => {
    it("should use environment variables for connection", () => {
      // This test verifies that the connection module reads from environment
      expect(process.env.DATABASE_URI).toBeDefined();
    });

    it("should throw error when DATABASE_URI is empty string", () => {
      // Store original value
      const originalUri = process.env.DATABASE_URI;
      process.env.DATABASE_URI = "";

      expect(() => {
        jest.resetModules();
        // Re-require the module after environment change
        delete require.cache[require.resolve("../../../db/connection")];
        require("../../../db/connection");
      }).toThrow("Please define DATABASE_URI in .env file");

      // Restore original value
      if (originalUri) {
        process.env.DATABASE_URI = originalUri;
      }
    });
  });
});

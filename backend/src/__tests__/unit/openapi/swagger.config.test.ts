import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from "@jest/globals";
import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { setupSwagger } from "../../../openapi/swagger.config";
import { Express } from "express";

// Mock dependencies
jest.mock("fs");
jest.mock("path");
jest.mock("js-yaml");
jest.mock("swagger-jsdoc", () => jest.fn());
jest.mock("swagger-ui-express", () => ({
  serve: jest.fn(),
  setup: jest.fn(),
}));

const mockedFs = fs as jest.Mocked<typeof fs>;
const mockedPath = path as jest.Mocked<typeof path>;
const mockedYaml = yaml as jest.Mocked<typeof yaml>;

describe("Swagger Configuration", () => {
  let mockApp: jest.Mocked<Express>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockApp = {
      use: jest.fn(),
    } as any;

    // Setup default mocks
    mockedPath.join.mockReturnValue("/mocked/path");
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("setupSwagger", () => {
    it("should filter and process YAML files correctly", () => {
      mockedFs.existsSync.mockReturnValue(true);
      mockedFs.readdirSync.mockReturnValue([
        "spec1.yaml",
        "spec2.yml",
        "notayaml.txt",
        "spec3.yaml",
      ] as any);

      mockedFs.readFileSync.mockReturnValue("yaml content");
      mockedYaml.load.mockReturnValue({
        paths: { "/test": {} },
        components: { schemas: { TestSchema: {} } },
      });

      const mockSwaggerJsdoc = jest.requireMock("swagger-jsdoc") as jest.Mock;
      mockSwaggerJsdoc.mockReturnValue({
        paths: {},
        components: {},
      });

      const result = setupSwagger(mockApp);

      // Should only process .yaml and .yml files
      expect(mockedFs.readFileSync).toHaveBeenCalledTimes(3);
      expect(mockedYaml.load).toHaveBeenCalledTimes(3);
    });

    it("should initialize paths and components if they do not exist in base spec", () => {
      mockedFs.existsSync.mockReturnValue(false);

      const mockSwaggerJsdoc = jest.requireMock("swagger-jsdoc") as jest.Mock;
      mockSwaggerJsdoc.mockReturnValue({}); // Empty spec

      const result = setupSwagger(mockApp);

      expect(result.paths).toEqual({});
      expect(result.components).toEqual({});
    });
  });

  describe("File filtering logic", () => {
    it("should identify YAML files correctly", () => {
      const testFiles = [
        "spec.yaml",
        "spec.yml",
        "spec.json",
        "spec.txt",
        "spec.YAML",
        "spec.YML",
      ];

      const yamlFiles = testFiles.filter(
        (file) => file.endsWith(".yaml") || file.endsWith(".yml")
      );

      expect(yamlFiles).toEqual(["spec.yaml", "spec.yml"]);
    });

    it("should handle empty file list", () => {
      const testFiles: string[] = [];
      const yamlFiles = testFiles.filter(
        (file) => file.endsWith(".yaml") || file.endsWith(".yml")
      );

      expect(yamlFiles).toEqual([]);
    });
  });
});

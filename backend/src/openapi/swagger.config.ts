import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

// Define interfaces for type safety
interface OpenAPISpec {
  paths?: Record<string, any>;
  components?: {
    schemas?: Record<string, any>;
    [key: string]: any;
  };
  [key: string]: any;
}

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PlayPals API',
      version: '1.0.0',
      description: 'API documentation for PlayPals sports activity platform',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
  },
  apis: ['./src/openapi/specs/*.yaml'], // Updated path to match your structure
};

// Function to load YAML specs
function loadYamlSpecs(): OpenAPISpec[] {
  const specsDir = path.join(__dirname, 'specs');
  const specs: OpenAPISpec[] = [];
  
  if (fs.existsSync(specsDir)) {
    const files = fs.readdirSync(specsDir).filter(file => file.endsWith('.yaml') || file.endsWith('.yml'));
    
    files.forEach(file => {
      const filePath = path.join(specsDir, file);
      const fileContent = fs.readFileSync(filePath, 'utf8');
      const spec = yaml.load(fileContent) as OpenAPISpec;
      if (spec) {
        specs.push(spec);
      }
    });
  }
  
  return specs;
}

export function setupSwagger(app: Express) {
  const specs = swaggerJsdoc(options) as OpenAPISpec;
  
  // Initialize paths and components if they don't exist
  if (!specs.paths) {
    specs.paths = {};
  }
  if (!specs.components) {
    specs.components = {};
  }
  
  // Merge YAML specs
  const yamlSpecs = loadYamlSpecs();
  yamlSpecs.forEach(spec => {
    if (spec.paths) {
      specs.paths = { ...specs.paths, ...spec.paths };
    }
    if (spec.components) {
      specs.components = { 
        ...specs.components, 
        ...spec.components,
        schemas: {
          ...specs.components?.schemas,
          ...spec.components?.schemas
        }
      };
    }
  });

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
  
  return specs;
}
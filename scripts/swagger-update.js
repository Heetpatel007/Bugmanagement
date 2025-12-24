#!/usr/bin/env node

/**
 * This script helps to update existing DTOs with Swagger decorators
 * It's a starting point and may need adjustments based on specific needs
 * 
 * To run: node scripts/swagger-update.js
 */

const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readdir = promisify(fs.readdir);
const readFile = promisify(fs.readFile);
const writeFile = promisify(fs.writeFile);
const stat = promisify(fs.stat);

// Function to recursively find all files in a directory
async function findFiles(dir, filesList = []) {
  const files = await readdir(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const fileStat = await stat(filePath);
    
    if (fileStat.isDirectory()) {
      filesList = await findFiles(filePath, filesList);
    } else if (file.endsWith('.dto.ts')) {
      filesList.push(filePath);
    }
  }
  
  return filesList;
}

// Function to check if ApiProperty is already imported
function hasApiPropertyImport(content) {
  return /import.*ApiProperty.*from\s+['"]@nestjs\/swagger['"]/.test(content);
}

// Function to add ApiProperty import
function addApiPropertyImport(content) {
  if (hasApiPropertyImport(content)) {
    return content;
  }

  // Check if there are other imports
  const hasImports = /import\s+{[^}]*}\s+from\s+['"][^'"]+['"];/.test(content);
  
  if (hasImports) {
    return content.replace(/import\s+{([^}]*)}\s+from\s+(['"][^'"]+['"];)/, 
      (match, imports, from) => {
        // Check if it's a nestjs import to group properly
        if (from.includes('@nestjs')) {
          return `import {${imports}, ApiProperty} from ${from}`;
        }
        return `import { ApiProperty } from '@nestjs/swagger';\n${match}`;
      }
    );
  } else {
    return `import { ApiProperty } from '@nestjs/swagger';\n${content}`;
  }
}

// Function to add ApiProperty decorators to class properties
function addApiPropertyDecorators(content) {
  // Find all class declarations
  const classMatch = content.match(/export\s+class\s+(\w+)/);
  
  if (!classMatch) {
    return content;
  }

  // Extract class name
  const className = classMatch[1];
  
  // Find class body - this is a simplified approach
  const classBodyStart = content.indexOf('{', content.indexOf(className)) + 1;
  let classBodyEnd = content.lastIndexOf('}');
  const classBody = content.substring(classBodyStart, classBodyEnd);
  
  // Parse properties
  const propertyRegex = /(\s*)(@\w+\([^)]*\)\s*)*(\w+):\s*(\w+);/g;
  let modifiedClassBody = classBody;
  let match;

  while ((match = propertyRegex.exec(classBody)) !== null) {
    const [fullProp, indent, existingDecorators, propName, propType] = match;
    
    // Check if property already has ApiProperty decorator
    if (existingDecorators && existingDecorators.includes('@ApiProperty')) {
      continue;
    }
    
    // Create API property decorator with example based on type
    let example = '';
    let description = `The ${propName} of the ${className.replace('Dto', '')}`;
    
    switch(propType.toLowerCase()) {
      case 'string':
        example = propName === 'email' ? 'user@example.com' : 'example text';
        break;
      case 'number':
        example = 0;
        break;
      case 'boolean':
        example = false;
        break;
      default:
        example = null;
    }
    
    const apiPropDecorator = `${indent}@ApiProperty({\n${indent}  description: '${description}',\n${indent}  example: ${JSON.stringify(example)}\n${indent}})\n`;
    
    // Replace property with decorated property
    modifiedClassBody = modifiedClassBody.replace(
      fullProp, 
      `${apiPropDecorator}${fullProp}`
    );
  }
  
  // Replace class body with modified body
  return content.substring(0, classBodyStart) + modifiedClassBody + content.substring(classBodyEnd);
}

// Main function
async function updateSwaggerDecorators() {
  try {
    // Find all DTO files
    console.log('Finding DTO files...');
    const srcDir = path.join(__dirname, '..', 'src');
    const dtoFiles = await findFiles(srcDir);
    
    console.log(`Found ${dtoFiles.length} DTO files to process.`);
    
    for (const filePath of dtoFiles) {
      console.log(`Processing: ${path.relative(srcDir, filePath)}`);
      
      // Read file content
      let content = await readFile(filePath, 'utf8');
      
      // Add ApiProperty import if needed
      content = addApiPropertyImport(content);
      
      // Add ApiProperty decorators
      content = addApiPropertyDecorators(content);
      
      // Write changes back to file
      await writeFile(filePath, content, 'utf8');
    }
    
    console.log('Done! All DTO files have been updated with Swagger decorators.');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// Execute main function
updateSwaggerDecorators();

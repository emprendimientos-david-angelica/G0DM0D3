# API Documentation — G0DM0D3 2.0

## OpenAPI 3.0 Spec Generation

G0DM0D3 auto-generates OpenAPI specs from code:

```yaml
openapi: 3.0.0
info:
  title: G0DM0D3 API
  version: 1.0.0
  description: AI-Generated Production Code

paths:
  /api/calculator:
    post:
      summary: Calculate expression
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                expression:
                  type: string
                  example: "2 + 3 * 4"
      responses:
        '200':
          description: Calculation result
          content:
            application/json:
              schema:
                type: object
                properties:
                  result:
                    type: number
                  expression:
                    type: string
        '400':
          description: Invalid expression
```

## JSDoc Auto-Generation

G0DM0D3 generates type-safe JSDoc:

```javascript
/**
 * Calculate mathematical expression
 * @param {string} expression - Math expression to evaluate
 * @param {Object} options - Configuration options
 * @param {boolean} [options.debug=false] - Enable debug mode
 * @returns {Promise<number>} Calculation result
 * @throws {Error} If expression is invalid
 * 
 * @example
 * const result = await calculate("2 + 3");
 * console.log(result); // 5
 */
export async function calculate(expression, options = {}) {
  // Implementation
}
```

## Markdown Documentation

Auto-generated README:

```markdown
# Calculator API

## Installation

npm install @g0dm0d3/calculator

## Quick Start

import { calculate } from '@g0dm0d3/calculator';

const result = await calculate('2 + 3 * 4');
console.log(result); // 14

## Methods

### calculate(expression, options)

Evaluates a mathematical expression.

**Parameters:**
- expression (string): Math expression
- options.debug (boolean, optional): Enable debug

**Returns:** Promise<number>

**Throws:** Error if invalid

## Examples

See: examples/

## Contributing

See: CONTRIBUTING.md
```

## Swagger UI Integration

Auto-host Swagger at `/docs`:

```bash
npm run docs
# Opens http://localhost:3000/docs
```

## Type Definitions (.d.ts)

Auto-generated for TypeScript:

```typescript
export function calculate(expression: string, options?: {
  debug?: boolean;
}): Promise<number>;

export interface CalculatorResult {
  result: number;
  expression: string;
  steps?: string[];
}
```

## Documentation Commands

```bash
npm run docs:generate      # Generate OpenAPI spec
npm run docs:serve         # Start Swagger UI
npm run docs:validate      # Validate spec
npm run docs:export        # Export as PDF/HTML
```

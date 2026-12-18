# Testing Strategy — G0DM0D3 2.0

## Goal
Every piece of code generated includes automated tests with **>80% coverage**.

## Testing Stack

### Unit Testing: Jest
```bash
npm install --save-dev jest
npm test
```

**Coverage targets:**
- Statements: 80%
- Branches: 70%
- Functions: 80%
- Lines: 80%

### E2E Testing: Playwright
```bash
npm install --save-dev @playwright/test
npm run test:e2e
```

**Browsers tested:**
- Chromium
- Firefox
- WebKit

---

## How G0DM0D3 Generates Tests

### 1. Unit Tests (Jest)

```javascript
// src/calculator.js
export function add(a, b) {
  return a + b;
}

export function divide(a, b) {
  if (b === 0) throw new Error('Division by zero');
  return a / b;
}
```

```javascript
// src/__tests__/calculator.test.js
import { add, divide } from '../calculator';

describe('Calculator', () => {
  describe('add', () => {
    it('should add two positive numbers', () => {
      expect(add(2, 3)).toBe(5);
    });
    
    it('should handle negative numbers', () => {
      expect(add(-2, 3)).toBe(1);
    });
    
    it('should handle zero', () => {
      expect(add(0, 5)).toBe(5);
    });
  });

  describe('divide', () => {
    it('should divide two numbers', () => {
      expect(divide(10, 2)).toBe(5);
    });
    
    it('should throw on division by zero', () => {
      expect(() => divide(10, 0)).toThrow('Division by zero');
    });
  });
});
```

### 2. E2E Tests (Playwright)

```javascript
// e2e/calculator.spec.js
import { test, expect } from '@playwright/test';

test.describe('Calculator App', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/calculator.html');
  });

  test('should add numbers via UI', async ({ page }) => {
    // Input
    await page.fill('input[id="num1"]', '5');
    await page.fill('input[id="num2"]', '3');
    await page.click('button:has-text("Add")');
    
    // Assert
    const result = await page.textContent('[id="result"]');
    expect(result).toBe('8');
  });

  test('should handle division by zero', async ({ page }) => {
    await page.fill('input[id="num1"]', '10');
    await page.fill('input[id="num2"]', '0');
    await page.click('button:has-text("Divide")');
    
    const error = await page.textContent('[id="error"]');
    expect(error).toContain('Division by zero');
  });
});
```

---

## Test Patterns G0DM0D3 Uses

### Unit Test Structure
```javascript
describe('Component', () => {
  describe('method/function', () => {
    beforeEach(() => {
      // Setup
    });

    afterEach(() => {
      // Cleanup
    });

    it('should [expected behavior]', () => {
      // Arrange
      const input = ...;
      
      // Act
      const result = function(input);
      
      // Assert
      expect(result).toBe(expected);
    });

    it('should handle [edge case]', () => {
      // Test boundary conditions
    });

    it('should throw [error] when [condition]', () => {
      // Test error handling
    });
  });
});
```

### E2E Test Structure
```javascript
test('User can [action] and sees [result]', async ({ page }) => {
  // Navigate
  await page.goto('/path');
  
  // Interact
  await page.fill('input', 'value');
  await page.click('button');
  
  // Wait & Assert
  await page.waitForSelector('[id="success"]');
  expect(await page.textContent('[id="result"]')).toBe('expected');
});
```

---

## Running Tests

### All Tests
```bash
npm run test:all
```

### Unit Tests Only
```bash
npm test                 # Run once
npm run test:watch      # Watch mode
```

### E2E Tests Only
```bash
npm run test:e2e
```

### With Coverage Report
```bash
npm test -- --coverage
```

### UI Mode (Playwright)
```bash
npx playwright test --ui
```

---

## Coverage Requirements

| Metric | Target | Minimum |
|--------|--------|---------|
| Statements | 80% | 70% |
| Branches | 70% | 60% |
| Functions | 80% | 70% |
| Lines | 80% | 70% |

**Failing below minimum blocks CI/CD.**

---

## Example: TODO App with Full Testing

```
todo-app/
├── src/
│   ├── index.js              # Main logic
│   ├── storage.js            # localStorage wrapper
│   └── __tests__/
│       ├── index.test.js     # Unit tests
│       └── storage.test.js   # Storage tests
├── e2e/
│   └── todo.spec.js          # E2E tests
├── index.html                # UI
├── package.json
├── jest.config.js
└── playwright.config.js
```

### Unit Tests Coverage
- ✅ Add task
- ✅ Delete task
- ✅ Mark complete
- ✅ localStorage persistence
- ✅ Error handling
- ✅ Edge cases (empty input, duplicate, etc)

### E2E Tests Coverage
- ✅ User adds task
- ✅ User checks task
- ✅ User deletes task
- ✅ Tasks persist on refresh
- ✅ Mobile responsiveness
- ✅ Keyboard navigation

---

## CI/CD Integration

### GitHub Actions
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:all
```

### Pre-commit Hook
```bash
#!/bin/sh
npm test -- --bail
if [ $? -ne 0 ]; then
  echo "❌ Tests failed. Commit aborted."
  exit 1
fi
```

---

## G0DM0D3 Testing Commands

```javascript
// Generate code with tests
/generate_code_with_tests "make todo app with 80% coverage"

// Run tests
npm run test:all

// View coverage
npm test -- --coverage

// Watch mode
npm run test:watch

// E2E debug
npx playwright test --debug
```

---

## Success Metrics

✅ All tests pass
✅ >80% code coverage
✅ All browser/device combos pass (Playwright)
✅ Zero console errors/warnings
✅ <100ms load time
✅ Accessibility score 90+

---

**New Tool:** `generate_code_with_tests`
- Generates code + unit tests + e2e tests
- Automatically reaches 80%+ coverage
- Ready for CI/CD pipeline

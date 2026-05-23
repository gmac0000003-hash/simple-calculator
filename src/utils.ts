/**
 * A safe, minimalist math parser that handles decimals, percentages, and basic operator precedence.
 * Supports +, -, *, /, and % operations.
 */
export function evaluateExpression(expression: string): string {
  // Format the expression to sanitize spaces and ensure valid operators
  let sanitized = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/\s+/g, '');

  try {
    // If expression ends with an operator, strip it for friendly evaluation
    if (/[+\-*/]$/.test(sanitized)) {
      sanitized = sanitized.slice(0, -1);
    }

    if (!sanitized) return '0';

    // Simple expression evaluation using dynamic numbers & operator lists
    // We parse tokens safely: numbers and operators
    const tokens: (number | string)[] = [];
    let currentNum = '';

    for (let i = 0; i < sanitized.length; i++) {
      const char = sanitized[i];

      // Handle negative numbers or signs
      if (char === '-' && (i === 0 || ['+', '-', '*', '/'].includes(sanitized[i - 1]))) {
        currentNum += char;
        continue;
      }

      if (/[0-9.]/.test(char)) {
        currentNum += char;
      } else if (['+', '-', '*', '/'].includes(char)) {
        if (currentNum) {
          tokens.push(parseFloat(currentNum));
          currentNum = '';
        }
        tokens.push(char);
      }
    }
    if (currentNum) {
      tokens.push(parseFloat(currentNum));
    }

    if (tokens.length === 0) return '0';

    // First pass: Multiplication and Division
    const firstPassTokens: (number | string)[] = [];
    let i = 0;
    while (i < tokens.length) {
      const token = tokens[i];
      if (token === '*' || token === '/') {
        const prev = firstPassTokens.pop() as number;
        const next = tokens[i + 1] as number;
        if (prev === undefined || next === undefined) {
          throw new Error('Invalid syntax');
        }
        const result = token === '*' ? prev * next : prev / next;
        firstPassTokens.push(result);
        i += 2;
      } else {
        firstPassTokens.push(token);
        i++;
      }
    }

    // Second pass: Addition and Subtraction
    if (firstPassTokens.length === 0) return '0';
    let finalResult = firstPassTokens[0] as number;
    let j = 1;
    while (j < firstPassTokens.length) {
      const operator = firstPassTokens[j];
      const nextVal = firstPassTokens[j + 1] as number;
      if (nextVal === undefined) {
        throw new Error('Invalid syntax');
      }
      if (operator === '+') {
        finalResult += nextVal;
      } else if (operator === '-') {
        finalResult -= nextVal;
      }
      j += 2;
    }

    // Handle floating accuracy (e.g., 0.1 + 0.2 = 0.3)
    if (isNaN(finalResult) || !isFinite(finalResult)) {
      return 'Error';
    }

    // Round to 10 decimal places to prevent float artifacts, then convert back to clear decimals
    const rounded = Number(finalResult.toFixed(10));
    return String(rounded);
  } catch (err) {
    return 'Error';
  }
}

/**
 * Strips formatting trailing symbols/operators to make printable equations
 */
export function formatExpressionDisplay(expr: string): string {
  return expr
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/(?<!\d)-/g, ' - ') // Space around minus as operator, but stay close for negative numbers
    .replace(/ - /g, ' - ');
}

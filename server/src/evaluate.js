const FUNCTIONS = new Set([
  "sin", "cos", "tan", "asin", "acos", "atan",
  "sqrt", "cbrt", "abs", "exp", "ln", "log", "log10", "fact"
]);

const BINARY_PRECEDENCE = {
  "+": 1,
  "-": 1,
  "*": 2,
  "/": 2,
  "^": 4
};

function tokenize(source) {
  if (typeof source !== "string" || source.trim() === "") {
    throw new Error("Enter an expression to calculate.");
  }
  if (source.length > 256) {
    throw new Error("Expression is too long.");
  }

  const tokens = [];
  let cursor = 0;
  while (cursor < source.length) {
    const rest = source.slice(cursor);
    const whitespace = rest.match(/^\s+/);
    if (whitespace) {
      cursor += whitespace[0].length;
      continue;
    }

    const number = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
      tokens.push({ type: "number", value: Number(number[0]) });
      cursor += number[0].length;
    } else {
      const identifier = rest.match(/^[a-zA-Z][a-zA-Z0-9]*/);
      if (identifier) {
        tokens.push({ type: "identifier", value: identifier[0].toLowerCase() });
        cursor += identifier[0].length;
      } else if ("+-*/^(),!".includes(source[cursor])) {
        tokens.push({ type: source[cursor], value: source[cursor] });
        cursor += 1;
      } else {
        throw new Error(`Unexpected character "${source[cursor]}".`);
      }
    }

    if (tokens.length > 128) {
      throw new Error("Expression has too many parts.");
    }
  }
  return tokens;
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0 || value > 170) {
    throw new Error("Factorial requires a whole number from 0 to 170.");
  }
  let result = 1;
  for (let factor = 2; factor <= value; factor += 1) result *= factor;
  return result;
}

function evaluateFunction(name, args, angleUnit) {
  const radians = (value) => angleUnit === "DEG" ? value * Math.PI / 180 : value;
  const angle = (value) => angleUnit === "DEG" ? value * 180 / Math.PI : value;
  const oneArgument = new Set([
    "sin", "cos", "tan", "asin", "acos", "atan",
    "sqrt", "cbrt", "abs", "exp", "ln", "log10", "fact"
  ]);
  if (oneArgument.has(name) && args.length !== 1) {
    throw new Error(`${name} requires exactly one value.`);
  }
  if (name === "log" && args.length !== 1 && args.length !== 2) {
    throw new Error("log requires a value and an optional base.");
  }

  const [value, base] = args;
  switch (name) {
    case "sin": return Math.sin(radians(value));
    case "cos": return Math.cos(radians(value));
    case "tan": {
      const angleInRadians = radians(value);
      if (Math.abs(Math.cos(angleInRadians)) < 1e-12) {
        throw new Error("Tangent is undefined at this angle.");
      }
      return Math.tan(angleInRadians);
    }
    case "asin":
      if (Math.abs(value) > 1) throw new Error("asin input must be between -1 and 1.");
      return angle(Math.asin(value));
    case "acos":
      if (Math.abs(value) > 1) throw new Error("acos input must be between -1 and 1.");
      return angle(Math.acos(value));
    case "atan": return angle(Math.atan(value));
    case "sqrt":
      if (value < 0) throw new Error("Square root input must be zero or greater.");
      return Math.sqrt(value);
    case "cbrt": return Math.cbrt(value);
    case "abs": return Math.abs(value);
    case "exp": return Math.exp(value);
    case "ln":
      if (value <= 0) throw new Error("Logarithm input must be greater than zero.");
      return Math.log(value);
    case "log10":
      if (value <= 0) throw new Error("Logarithm input must be greater than zero.");
      return Math.log10(value);
    case "log": {
      const logarithmBase = args.length === 1 ? 10 : base;
      if (value <= 0) throw new Error("Logarithm input must be greater than zero.");
      if (logarithmBase <= 0 || logarithmBase === 1) {
        throw new Error("Logarithm base must be greater than zero and not equal to one.");
      }
      return Math.log(value) / Math.log(logarithmBase);
    }
    case "fact": return factorial(value);
    default: throw new Error(`Unknown function "${name}".`);
  }
}

export function evaluateExpression(source, angleUnit = "DEG") {
  if (angleUnit !== "DEG" && angleUnit !== "RAD") {
    throw new Error("Angle unit must be DEG or RAD.");
  }
  const tokens = tokenize(source);
  let cursor = 0;
  const peek = () => tokens[cursor];
  const take = () => tokens[cursor++];

  function parsePrimary() {
    const token = take();
    if (!token) throw new Error("Expression is incomplete.");
    let value;

    if (token.type === "number") {
      value = token.value;
    } else if (token.type === "+" || token.type === "-") {
      const operand = parseExpression(3);
      value = token.type === "-" ? -operand : operand;
    } else if (token.type === "(") {
      value = parseExpression(0);
      if (take()?.type !== ")") throw new Error("Missing closing parenthesis.");
    } else if (token.type === "identifier") {
      if (token.value === "pi") {
        value = Math.PI;
      } else if (token.value === "e") {
        value = Math.E;
      } else if (token.value === "ans") {
        throw new Error("Ans is only available after a calculation in this session.");
      } else if (FUNCTIONS.has(token.value)) {
        if (take()?.type !== "(") throw new Error(`${token.value} must be followed by parentheses.`);
        const args = [];
        if (peek()?.type !== ")") {
          do {
            args.push(parseExpression(0));
            if (peek()?.type !== ",") break;
            take();
          } while (true);
        }
        if (take()?.type !== ")") throw new Error(`Missing closing parenthesis for ${token.value}.`);
        value = evaluateFunction(token.value, args, angleUnit);
      } else {
        throw new Error(`Unknown value "${token.value}".`);
      }
    } else {
      throw new Error("Expected a number, function, or parenthesis.");
    }

    while (peek()?.type === "!") {
      take();
      value = factorial(value);
    }
    return value;
  }

  function parseExpression(minPrecedence) {
    let left = parsePrimary();
    while (peek() && Object.hasOwn(BINARY_PRECEDENCE, peek().type)) {
      const operator = peek().type;
      const precedence = BINARY_PRECEDENCE[operator];
      if (precedence < minPrecedence) break;
      take();
      const right = parseExpression(precedence + (operator === "^" ? 0 : 1));
      switch (operator) {
        case "+": left += right; break;
        case "-": left -= right; break;
        case "*": left *= right; break;
        case "/":
          if (right === 0) throw new Error("Cannot divide by zero.");
          left /= right;
          break;
        case "^": left **= right; break;
        default: throw new Error(`Unsupported operator "${operator}".`);
      }
      if (!Number.isFinite(left)) throw new Error("Result is outside the supported numeric range.");
    }
    return left;
  }

  const result = parseExpression(0);
  if (cursor !== tokens.length) {
    throw new Error(`Unexpected "${tokens[cursor].value}". Check the expression.`);
  }
  if (!Number.isFinite(result)) throw new Error("Result is outside the supported numeric range.");
  return result;
}

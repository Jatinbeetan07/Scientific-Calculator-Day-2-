import cors from "cors";
import express from "express";
import Calculation from "./models/Calculation.js";
import { evaluateExpression } from "./evaluate.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "4kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/history", async (_request, response, next) => {
  try {
    const history = await Calculation.find().sort({ createdAt: -1 }).limit(25).lean();
    response.json({ history });
  } catch (error) {
    next(error);
  }
});

app.post("/api/calculate", async (request, response, next) => {
  const { expression, angleUnit = "DEG" } = request.body ?? {};
  if (typeof expression !== "string") {
    response.status(400).json({ error: "Expression must be text." });
    return;
  }
  if (angleUnit !== "DEG" && angleUnit !== "RAD") {
    response.status(400).json({ error: "Angle unit must be DEG or RAD." });
    return;
  }

  let result;
  try {
    result = evaluateExpression(expression, angleUnit);
  } catch (error) {
    response.status(400).json({ error: error.message });
    return;
  }

  try {
    const calculation = await Calculation.create({ expression, result, angleUnit });
    response.status(201).json({
      result,
      calculation: {
        id: calculation.id,
        expression: calculation.expression,
        result: calculation.result,
        angleUnit: calculation.angleUnit,
        createdAt: calculation.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(503).json({ error: "The calculator service is temporarily unavailable." });
});

export default app;

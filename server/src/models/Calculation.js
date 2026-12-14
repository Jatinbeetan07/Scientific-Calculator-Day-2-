import mongoose from "mongoose";

const calculationSchema = new mongoose.Schema(
  {
    expression: { type: String, required: true, maxlength: 256 },
    result: { type: Number, required: true },
    angleUnit: { type: String, enum: ["DEG", "RAD"], required: true }
  },
  { timestamps: true }
);

export default mongoose.model("Calculation", calculationSchema);

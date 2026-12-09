
import mongoose, { Schema, model, InferSchemaType } from "mongoose";

const studentSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    rollNumber: {
      type: String,
      required: [true, "Roll number is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },

    year: {
      type: Number,
      required: [true, "Academic year is required"],
      min: 1,
      max: 4,
    },
  },
  {
    timestamps: true,
  }
);

export type StudentType = InferSchemaType<typeof studentSchema>;

const Student = model("Student", studentSchema);

export default Student;


import { Schema, model, InferSchemaType } from "mongoose";

const subjectSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
    },

    subjectCode: {
      type: String,
      required: [true, "Subject code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },

    semester: {
      type: Number,
      required: [true, "Semester is required"],
      min: 1,
      max: 8,
    },
  },
  {
    timestamps: true,
  }
);

export type SubjectType = InferSchemaType<typeof subjectSchema>;

const Subject = model("Subject", subjectSchema);

export default Subject;

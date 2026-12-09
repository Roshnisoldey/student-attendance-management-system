
import { Schema, model, InferSchemaType } from "mongoose";

const attendanceSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["Present", "Absent"],
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate attendance for the same student,
// subject, and date.
attendanceSchema.index(
  { student: 1, subject: 1, date: 1 },
  { unique: true }
);

export type AttendanceType = InferSchemaType<typeof attendanceSchema>;

const Attendance = model("Attendance", attendanceSchema);

export default Attendance;

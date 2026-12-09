
import { Router } from "express";

import {
  markAttendance,
  getAttendanceByStudent,
  getAttendanceBySubject,
  getAttendanceByDate,
  getAttendancePercentage,
  getStudentsBelow75,
} from "../controllers/attendanceController.js";

const router = Router();

router.post("/", markAttendance);

router.get("/student/:studentId", getAttendanceByStudent);
router.get("/subject/:subjectId", getAttendanceBySubject);
router.get("/date", getAttendanceByDate);
router.get("/percentage/:studentId/:subjectId", getAttendancePercentage);
router.get("/below-75", getStudentsBelow75);
export default router;

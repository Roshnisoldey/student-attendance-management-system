
import type { Request, Response } from "express";
import mongoose from "mongoose";

import Attendance from "../models/Attendance.js";
import Student from "../models/Student.js";
import Subject from "../models/Subject.js";

// 1. Mark Attendance
export const markAttendance = async (req: Request, res: Response) => {
  try {
    const { student, subject, date, status } = req.body;

    if (!student || !subject || !date || !status) {
      return res.status(400).json({
        success: false,
        message: "Student, subject, date and status are required",
      });
    }

    if (
      !mongoose.isValidObjectId(student) ||
      !mongoose.isValidObjectId(subject)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student or subject ID",
      });
    }

    if (!["Present", "Absent"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Present or Absent",
      });
    }

    const attendanceDate = new Date(date);

    if (isNaN(attendanceDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance date",
      });
    }

    // Normalize date to midnight UTC
    attendanceDate.setUTCHours(0, 0, 0, 0);

    // Check student and subject existence
    const studentExists = await Student.findById(student);
    const subjectExists = await Subject.findById(subject);

    if (!studentExists || !subjectExists) {
      return res.status(404).json({
        success: false,
        message: "Student or subject not found",
      });
    }

    const attendance = await Attendance.create({
      student,
      subject,
      date: attendanceDate,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      data: attendance,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "Attendance already marked for this student, subject and date",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to mark attendance",
    });
  }
};

// 2. Get Attendance By Student ID
export const getAttendanceByStudent = async (
  req: Request,
  res: Response
) => {
  try {
    const { studentId } = req.params;

    if (!mongoose.isValidObjectId(studentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID",
      });
    }

    const attendance = await Attendance.find({
      student: studentId,
    })
      .populate("student", "name rollNumber email")
      .populate("subject", "name subjectCode");

    return res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get Attendance By Subject ID
export const getAttendanceBySubject = async (
  req: Request,
  res: Response
) => {
  try {
    const { subjectId } = req.params;

    if (!mongoose.isValidObjectId(subjectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subject ID",
      });
    }

    const attendance = await Attendance.find({
      subject: subjectId,
    })
      .populate("student", "name rollNumber email")
      .populate("subject", "name subjectCode");

    return res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Get Attendance By Date
export const getAttendanceByDate = async (
  req: Request,
  res: Response
) => {
  try {
    const { date } = req.query;

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide date in YYYY-MM-DD format",
      });
    }

    const startDate = new Date(`${date}T00:00:00.000Z`);

    if (
      isNaN(startDate.getTime()) ||
      startDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date",
      });
    }

    const endDate = new Date(startDate);
    endDate.setUTCDate(endDate.getUTCDate() + 1);

    const attendance = await Attendance.find({
      date: {
        $gte: startDate,
        $lt: endDate,
      },
    })
      .populate("student", "name rollNumber email")
      .populate("subject", "name subjectCode");

    return res.status(200).json({
      success: true,
      count: attendance.length,
      data: attendance,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Calculate Attendance Percentage
export const getAttendancePercentage = async (
  req: Request,
  res: Response
) => {
  try {
   const studentId = String(req.params.studentId);
const subjectId = String(req.params.subjectId);

    if (
      !mongoose.isValidObjectId(studentId) ||
      !mongoose.isValidObjectId(subjectId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student or subject ID",
      });
    }

    const studentExists = await Student.findById(studentId);
    const subjectExists = await Subject.findById(subjectId);

    if (!studentExists || !subjectExists) {
      return res.status(404).json({
        success: false,
        message: "Student or subject not found",
      });
    }

    const result = await Attendance.aggregate([
      {
        $match: {
          student: new mongoose.Types.ObjectId(studentId),
          subject: new mongoose.Types.ObjectId(subjectId),
        },
      },
      {
        $group: {
          _id: null,
          totalClasses: { $sum: 1 },
          presentClasses: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Present"] },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalClasses: 1,
          presentClasses: 1,
          attendancePercentage: {
            $multiply: [
              { $divide: ["$presentClasses", "$totalClasses"] },
              100,
            ],
          },
        },
      },
    ]);

    if (result.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No attendance records found",
        data: {
          totalClasses: 0,
          presentClasses: 0,
          attendancePercentage: 0,
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Attendance percentage calculated successfully",
      data: result[0],
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// 6. Find Students With Attendance Below 75%
export const getStudentsBelow75 = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await Attendance.aggregate([
      // Group attendance by student and subject
      {
        $group: {
          _id: {
            student: "$student",
            subject: "$subject",
          },
          totalClasses: { $sum: 1 },
          presentClasses: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Present"] },
                1,
                0,
              ],
            },
          },
        },
      },

      // Calculate attendance percentage
      {
        $addFields: {
          attendancePercentage: {
            $multiply: [
              { $divide: ["$presentClasses", "$totalClasses"] },
              100,
            ],
          },
        },
      },

      // Find attendance below 75%
      {
        $match: {
          attendancePercentage: { $lt: 75 },
        },
      },

      // Get student details
      {
        $lookup: {
          from: "students",
          localField: "_id.student",
          foreignField: "_id",
          as: "student",
        },
      },
      { $unwind: "$student" },

      // Get subject details
      {
        $lookup: {
          from: "subjects",
          localField: "_id.subject",
          foreignField: "_id",
          as: "subject",
        },
      },
      { $unwind: "$subject" },

      // Select required response fields
      {
        $project: {
          _id: 0,
          student: {
            name: "$student.name",
            rollNumber: "$student.rollNumber",
            email: "$student.email",
          },
          subject: {
            name: "$subject.name",
            subjectCode: "$subject.subjectCode",
          },
          totalClasses: 1,
          presentClasses: 1,
          attendancePercentage: 1,
        },
      },

      // Sort by lowest attendance first
      {
        $sort: {
          attendancePercentage: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      count: result.length,
      message: "Students below 75% attendance fetched successfully",
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



import type { Request, Response } from "express";
import mongoose from "mongoose";
import Subject from "../models/Subject.js";

// CREATE SUBJECT
export const createSubject = async (req: Request, res: Response) => {
  try {
    const { name, subjectCode, department, semester } = req.body;

    const subject = await Subject.create({
      name,
      subjectCode,
      department,
      semester,
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message:
        error.code === 11000
          ? "Subject code already exists"
          : error.message,
    });
  }
};

// GET ALL SUBJECTS
export const getAllSubjects = async (req: Request, res: Response) => {
  try {
    const subjects = await Subject.find();

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SUBJECT BY ID
export const getSubjectById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid subject ID",
      });
      return;
    }

    const subject = await Subject.findById(id);

    if (!subject) {
      res.status(404).json({
        success: false,
        message: "Subject not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: subject,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE SUBJECT
export const updateSubject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid subject ID",
      });
      return;
    }

    const subject = await Subject.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!subject) {
      res.status(404).json({
        success: false,
        message: "Subject not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: subject,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.code === 11000
        ? "Subject code already exists"
        : error.message,
    });
  }
};

// DELETE SUBJECT
export const deleteSubject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid subject ID",
      });
      return;
    }

    const subject = await Subject.findByIdAndDelete(id);

    if (!subject) {
      res.status(404).json({
        success: false,
        message: "Subject not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

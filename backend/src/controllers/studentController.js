const { Student } = require("../config/db");

async function getStudents(req, res) {
  const { search = "" } = req.query;

  try {
    let students;
    if (search.trim()) {
      students = await Student.find({
        $or: [
          { full_name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { department: { $regex: search, $options: "i" } },
        ],
      }).sort({ createdAt: -1 });
    } else {
      students = await Student.find().sort({ createdAt: -1 });
    }
    return res.json(students);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch student records." });
  }
}

async function getStudentById(req, res) {
  const { id } = req.params;

  try {
    const student = await Student.findById(id);

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    return res.json(student);
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ message: "Invalid student ID." });
    }
    return res.status(500).json({ message: "Failed to retrieve student." });
  }
}

async function createStudent(req, res) {
  const { full_name, email, department, semester } = req.body;

  if (!full_name || !email || !department || !semester) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const student = new Student({
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      department: department.trim(),
      semester: Number(semester),
    });

    const savedStudent = await student.save();
    return res.status(201).json(savedStudent);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already exists." });
    }
    return res.status(500).json({ message: "Failed to add student." });
  }
}

async function updateStudent(req, res) {
  const { id } = req.params;
  const { full_name, email, department, semester } = req.body;

  if (!full_name || !email || !department || !semester) {
    return res
      .status(400)
      .json({ message: "All fields are required for update." });
  }

  try {
    const student = await Student.findByIdAndUpdate(
      id,
      {
        full_name: full_name.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        semester: Number(semester),
      },
      { new: true, runValidators: true },
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    return res.json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already exists." });
    }
    if (error.kind === "ObjectId") {
      return res.status(400).json({ message: "Invalid student ID." });
    }
    return res.status(500).json({ message: "Failed to update student." });
  }
}

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
};

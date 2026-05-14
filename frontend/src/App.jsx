import { useEffect, useMemo, useState } from "react";
import "./App.css";
import StudentForm from "./components/StudentForm";
import StudentTable from "./components/StudentTable";
import {
  addStudent,
  getStudentById,
  getStudents,
  updateStudent,
} from "./api/studentApi";

const initialFormState = {
  id: "",
  full_name: "",
  email: "",
  department: "",
  semester: "",
};

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [formState, setFormState] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = useMemo(() => Boolean(formState.id), [formState.id]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadStudents(search);
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    loadStudents();
  }, []);

  function clearMessage() {
    setMessage({ text: "", type: "" });
  }

  function resetForm() {
    setFormState(initialFormState);
  }

  async function loadStudents(searchValue = "") {
    try {
      const data = await getStudents(searchValue);
      setStudents(data);
    } catch (error) {
      setMessage({ text: error.message, type: "error" });
    }
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setFormState((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearMessage();
    setIsSubmitting(true);

    const payload = {
      full_name: formState.full_name.trim(),
      email: formState.email.trim(),
      department: formState.department.trim(),
      semester: Number(formState.semester),
    };

    try {
      if (isEditing) {
        await updateStudent(formState.id, payload);
        setMessage({ text: "Student updated successfully.", type: "success" });
      } else {
        await addStudent(payload);
        setMessage({ text: "Student added successfully.", type: "success" });
      }

      resetForm();
      await loadStudents(search);
    } catch (error) {
      setMessage({ text: error.message, type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEdit(id) {
    clearMessage();
    try {
      const student = await getStudentById(id);
      setFormState({
        id: student._id,
        full_name: student.full_name,
        email: student.email,
        department: student.department,
        semester: String(student.semester),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setMessage({ text: error.message, type: "error" });
    }
  }

  async function handleView(id) {
    clearMessage();
    try {
      const student = await getStudentById(id);
      setMessage({
        text: `Student ${student._id}: ${student.full_name}, ${student.email}, ${student.department}, Semester ${student.semester}`,
        type: "success",
      });
    } catch (error) {
      setMessage({ text: error.message, type: "error" });
    }
  }

  return (
    <div className="page">
      <div className="bg-shape bg-shape-one"></div>
      <div className="bg-shape bg-shape-two"></div>

      <main className="container">
        <header className="hero">
          <h1>Student Record Manager</h1>
          <p>
            React frontend + Node/Express backend + PostgreSQL database for your
            cloud assignment.
          </p>
        </header>

        <StudentForm
          formState={formState}
          isEditing={isEditing}
          onChange={handleFormChange}
          onSubmit={handleSubmit}
          onCancel={() => {
            clearMessage();
            resetForm();
          }}
          isSubmitting={isSubmitting}
        />

        <section className="panel">
          <div className="toolbar">
            <h2>Student Records</h2>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, email, or department"
            />
          </div>

          <StudentTable
            students={students}
            onEdit={handleEdit}
            onView={handleView}
          />
        </section>

        <p className={`message ${message.type}`}>{message.text}</p>
      </main>
    </div>
  );
}

export default App;

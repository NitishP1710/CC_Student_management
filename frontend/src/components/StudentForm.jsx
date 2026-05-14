function StudentForm({
  formState,
  isEditing,
  onChange,
  onSubmit,
  onCancel,
  isSubmitting,
}) {
  return (
    <section className="panel">
      <h2>{isEditing ? `Edit Student #${formState.id}` : "Add Student"}</h2>

      <form className="form-grid" onSubmit={onSubmit}>
        <label>
          Full Name
          <input
            type="text"
            name="full_name"
            value={formState.full_name}
            onChange={onChange}
            placeholder="John Doe"
            required
          />
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            value={formState.email}
            onChange={onChange}
            placeholder="john@example.com"
            required
          />
        </label>

        <label>
          Department
          <input
            type="text"
            name="department"
            value={formState.department}
            onChange={onChange}
            placeholder="Computer Science"
            required
          />
        </label>

        <label>
          Semester
          <input
            type="number"
            name="semester"
            min="1"
            max="12"
            value={formState.semester}
            onChange={onChange}
            placeholder="1"
            required
          />
        </label>

        <div className="button-row">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Student"
              : "Add Student"}
          </button>
          {isEditing && (
            <button type="button" className="muted" onClick={onCancel}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default StudentForm;

function StudentTable({ students, onEdit, onView }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Department</th>
            <th>Semester</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="6" className="empty-cell">
                No student records found.
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student._id}>
                <td>{student._id}</td>
                <td>{student.full_name}</td>
                <td>{student.email}</td>
                <td>{student.department}</td>
                <td>{student.semester}</td>
                <td>
                  <div className="actions">
                    <button className="small-btn" onClick={() => onEdit(student._id)}>
                      Edit
                    </button>
                    <button
                      className="small-btn muted"
                      onClick={() => onView(student._id)}
                    >
                      View
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default StudentTable;

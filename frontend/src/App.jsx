import { useEffect, useState } from "react";
import "./App.css";

function App() {
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [course, setCourse] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    // Retrieve students
    async function loadStudents() {
        try {
            const response = await fetch("/api/students");

            if (!response.ok) {
                throw new Error("Could not load students");
            }

            const data = await response.json();
            setStudents(data);

        } catch (error) {
            setMessage(error.message);
        }
    }

    // Clear form
    function resetForm() {
        setName("");
        setEmail("");
        setCourse("");
        setEditingId(null);
    }

    // Add or update student
    async function saveStudent(event) {
        event.preventDefault();

        const isEditing = editingId !== null;

        try {
            const response = await fetch(
                isEditing
                    ? `/api/students?id=${editingId}`
                    : "/api/students",
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        course
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error);
            }

            setMessage(result.message);
            resetForm();
            await loadStudents();

        } catch (error) {
            setMessage(error.message);
        }
    }

    // Fill form with existing student information
    function editStudent(student) {
        setEditingId(student.id);
        setName(student.name);
        setEmail(student.email);
        setCourse(student.course);
        setMessage("");
    }

    // Delete student
    async function deleteStudent(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `/api/students?id=${id}`,
                {
                    method: "DELETE"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error);
            }

            if (editingId === id) {
                resetForm();
            }

            setMessage(result.message);
            await loadStudents();

        } catch (error) {
            setMessage(error.message);
        }
    }

    useEffect(() => {
        loadStudents();
    }, []);

    return (
        <main>
            <h1>Student Management System</h1>

            <h2>
                {editingId !== null
                    ? "Edit Student"
                    : "Add Student"}
            </h2>

            <form onSubmit={saveStudent}>

                <input
                    placeholder="Name"
                    value={name}
                    onChange={event => setName(event.target.value)}
                    required
                />

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={event => setEmail(event.target.value)}
                    required
                />

                <input
                    placeholder="Course"
                    value={course}
                    onChange={event => setCourse(event.target.value)}
                    required
                />

                <button type="submit">
                    {editingId !== null
                        ? "Update Student"
                        : "Add Student"}
                </button>

                {editingId !== null && (
                    <button type="button" onClick={resetForm}>
                        Cancel
                    </button>
                )}

            </form>

            {message && <p>{message}</p>}

            <h2>Student List ({students.length})</h2>

            {students.length === 0 ? (
                <p>No students available.</p>
            ) : (
                <table border="1" cellPadding="10">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                            {students.map((student, index) => (
                            <tr key={student.id}>
                                <td>{index + 1}</td>
                                <td>{student.name}</td>
                                <td>{student.email}</td>
                                <td>{student.course}</td>

                                <td>
                                    <button
                                        onClick={() => editStudent(student)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteStudent(student.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </main>
    );
}

export default App;
import React, { useState, useEffect } from 'react';
import { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } from './api';
import './index.css';

function App() {
    const [students, setStudents] = useState([]);
    const [view, setView] = useState('list'); // list, create, edit
    const [formData, setFormData] = useState({ id: '', name: '', level: '' });
    const [message, setMessage] = useState('');
    const [searchId, setSearchId] = useState('');

    // Fetch all students
    const fetchStudents = async () => {
        try {
            const res = await getStudents();
            setStudents(res.data);
            setMessage('Students loaded successfully');
        } catch (err) {
            console.error(err);
            setMessage('Error fetching students');
        }
    };

    // Initial load
    useEffect(() => {
        fetchStudents();
    }, []);

    // Handle Form Change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Create Student
    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createStudent(formData);
            setMessage('Student created successfully');
            setFormData({ id: '', name: '', level: '' });
            fetchStudents();
            setView('list');
        } catch (err) {
            console.error(err);
            setMessage(err.response?.data?.message || 'Error creating student');
        }
    };

    // Update Student
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await updateStudent(formData.id, formData);
            setMessage('Student updated successfully');
            setFormData({ id: '', name: '', level: '' });
            fetchStudents();
            setView('list');
        } catch (err) {
            console.error(err);
            setMessage('Error updating student');
        }
    };

    // Delete Student
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this student?')) return;
        try {
            await deleteStudent(id);
            setMessage('Student deleted successfully');
            fetchStudents();
        } catch (err) {
            console.error(err);
            setMessage('Error deleting student');
        }
    };

    // Get By ID
    const handleSearch = async () => {
        if (!searchId) return;
        try {
            const res = await getStudentById(searchId);
            // Show only this student in list or alert?
            // Requirement: "return the specific name"
            alert(`Student Found: ${res.data.name} (Level ${res.data.level})`);
            setStudents([res.data]); // Show just this one
        } catch (err) {
            alert('Student not found');
            fetchStudents(); // Reset
        }
    };

    // Level Up All
    const handleLevelUpAll = async () => {
        try {
            setMessage('Increasing levels...');
            // In a real app, backend should handle batch updates. Here we loop.
            const currentStudents = [...students];
            // We need to fetch latest first to be sure? Or just use current state.
            // Better: fetch, then update each.
            const res = await getStudents();
            const allStudents = res.data;

            const promises = allStudents.map(s =>
                updateStudent(s.id, { level: Number(s.level) + 1 })
            );

            await Promise.all(promises);
            setMessage('All students leveled up!');
            fetchStudents();
        } catch (err) {
            console.error(err);
            setMessage('Error leveling up students');
        }
    };

    const startEdit = (student) => {
        setFormData(student);
        setView('edit');
    };

    return (
        <div className="container">
            <h1>Student Management System</h1>

            <div className="controls">
                <button onClick={() => { fetchStudents(); setView('list'); }}>Display All</button>
                <button className="primary" onClick={() => { setFormData({ id: '', name: '', level: '' }); setView('create'); }}>Create Student</button>
                <button onClick={() => setView('edit_search')}>Update Student</button>
                <button className="danger" onClick={() => setView('delete_search')}>Delete Student</button>
                <button style={{ backgroundColor: '#ff9800' }} onClick={handleLevelUpAll}>⚡ Level Up All (+1)</button>
            </div>

            {message && <div style={{ textAlign: 'center', marginBottom: '1rem', color: '#888' }}>{message}</div>}

            {/* VIEW: LIST */}
            {view === 'list' && (
                <div className="card">
                    <div style={{ display: 'flex', marginBottom: '1rem' }}>
                        <input
                            placeholder="Search by ID"
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                        />
                        <button onClick={handleSearch}>Search</button>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Level</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(s => (
                                <tr key={s.id}>
                                    <td>{s.id}</td>
                                    <td>{s.name}</td>
                                    <td>{s.level}</td>
                                    <td>
                                        <button onClick={() => startEdit(s)}>Edit</button>
                                        <button className="danger" onClick={() => handleDelete(s.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* VIEW: CREATE */}
            {view === 'create' && (
                <div className="card">
                    <h2>Create Student</h2>
                    <form onSubmit={handleCreate}>
                        <div className="form-group">
                            <label>ID</label>
                            <input name="id" value={formData.id} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Name</label>
                            <input name="name" value={formData.name} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Level</label>
                            <input name="level" type="number" value={formData.level} onChange={handleChange} required />
                        </div>
                        <button type="submit" className="primary">Save</button>
                        <button type="button" onClick={() => setView('list')}>Cancel</button>
                    </form>
                </div>
            )}

            {/* VIEW: EDIT */}
            {view === 'edit' && (
                <div className="card">
                    <h2>Edit Student</h2>
                    <form onSubmit={handleUpdate}>
                        <div className="form-group">
                            <label>ID (Read only)</label>
                            <input name="id" value={formData.id} readOnly style={{ opacity: 0.5 }} />
                        </div>
                        <div className="form-group">
                            <label>Name</label>
                            <input name="name" value={formData.name} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Level</label>
                            <input name="level" type="number" value={formData.level} onChange={handleChange} required />
                        </div>
                        <button type="submit" className="primary">Update</button>
                        <button type="button" onClick={() => setView('list')}>Cancel</button>
                    </form>
                </div>
            )}

            {/* VIEW: UPDATE SEARCH (If clicked from top button) */}
            {view === 'edit_search' && (
                <div className="card">
                    <h2>Update Student via ID</h2>
                    <p>Please find the student in the list and click "Edit", or enter ID:</p>
                    <input placeholder="Enter ID" id="update-id-input" />
                    <button onClick={() => {
                        const id = document.getElementById('update-id-input').value;
                        const s = students.find(st => st.id === id);
                        if (s) startEdit(s);
                        else alert('Student not found in current list (Try "Display All" first)');
                    }}>Edit</button>
                </div>
            )}

            {/* VIEW: DELETE SEARCH (If clicked from top button) */}
            {view === 'delete_search' && (
                <div className="card">
                    <h2>Delete Student via ID</h2>
                    <input placeholder="Enter ID to Delete" id="delete-id-input" />
                    <button className="danger" onClick={() => {
                        const id = document.getElementById('delete-id-input').value;
                        handleDelete(id);
                        setView('list');
                    }}>Delete</button>
                </div>
            )}
        </div>
    );
}

export default App;

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

let students = [
    { id: '2222345', name: 'Ahmed said', level: 2 },
    { id: '2321389', name: 'Rasha Mohamed', level: 3 },
    { id: '2420456', name: 'Yaser Mohsen', level: 3 }
];

// GET /students
app.get('/students', (req, res) => {
    res.json(students);
});

// GET /students/:id
app.get('/students/:id', (req, res) => {
    const student = students.find(s => s.id === req.params.id);
    if (student) {
        res.json(student);
    } else {
        res.status(404).json({ message: 'Student not found' });
    }
});

// POST /students
app.post('/students', (req, res) => {
    const { id, name, level } = req.body;
    if (!id || !name || !level) {
        return res.status(400).json({ message: 'ID, Name, and Level are required' });
    }
    if (students.find(s => s.id === id)) {
        return res.status(400).json({ message: 'Student with this ID already exists' });
    }
    const newStudent = { id, name, level: parseInt(level) };
    students.push(newStudent);
    res.status(201).json(newStudent);
});

// PUT /students/:id
app.put('/students/:id', (req, res) => {
    const { id } = req.params;
    const { name, level } = req.body;

    const studentIndex = students.findIndex(s => s.id === id);
    if (studentIndex === -1) {
        return res.status(404).json({ message: 'Student not found' });
    }

    if (name) students[studentIndex].name = name;
    if (level) students[studentIndex].level = parseInt(level);

    res.json(students[studentIndex]);
});

// DELETE /students/:id
app.delete('/students/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = students.length;
    students = students.filter(s => s.id !== id);
    if (students.length === initialLength) {
        return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

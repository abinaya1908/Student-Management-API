
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());
app.get('/check', (req, res) => {
    res.send('Correct server is running!');
});

// 1. Home API
app.get('/', (req, res) => {
    res.send('Student Management API is Running!');
});

// 2. Test Database Connection
app.get('/test-db', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.send('Database Connected Successfully!');
    } catch (error) {
        console.error(error);
        res.status(500).send('Database Connection Failed');
    }
});

// 3. Register Student
app.post('/api/students', async (req, res) => {
    try {
        const { name, email, age, course } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                message: 'Name and email are required'
            });
        }

        const [result] = await db.query(
            'INSERT INTO students (name, email, age, course) VALUES (?, ?, ?, ?)',
            [name, email, age || null, course || null]
        );

        res.status(201).json({
            message: 'Student Registered Successfully!',
            studentId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error registering student'
        });
    }
});

// 4. Get All Students
app.get('/api/students', async (req, res) => {
    try {
        const [students] = await db.query(
            'SELECT * FROM students'
        );

        res.status(200).json(students);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error retrieving students'
        });
    }
});

// 5. Get Student by ID
app.get('/api/students/:id', async (req, res) => {
    try {
        const [students] = await db.query(
            'SELECT * FROM students WHERE id = ?',
            [req.params.id]
        );

        if (students.length === 0) {
            return res.status(404).json({
                message: 'Student Not Found'
            });
        }

        res.json(students[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error retrieving student'
        });
    }
});

// 6. Update Student
app.put('/api/students/:id', async (req, res) => {
    try {
        const { name, email, age, course } = req.body;

        const [result] = await db.query(
            'UPDATE students SET name = ?, email = ?, age = ?, course = ? WHERE id = ?',
            [name, email, age, course, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student Not Found'
            });
        }

        res.json({
            message: 'Student Updated Successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error updating student'
        });
    }
});

// 7. Delete Student
app.delete('/api/students/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM students WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Student Not Found'
            });
        }

        res.json({
            message: 'Student Deleted Successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Error deleting student'
        });
    }
});



// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`\nServer running on port ${PORT}`);
});

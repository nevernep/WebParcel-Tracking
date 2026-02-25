const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(bodyParser.json());
app.use(cors());

let db = null;
const initMySQL = async () => {
    db = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'root',
        database: 'webdb',
        port: 8840
    });
};

//path: /login
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const [user] = await db.query(
        'SELECT * FROM users WHERE username = ? AND password = ?', 
        [username, password]
    );
    
    if (user.length > 0) {
        res.json({ message: 'Login successful', username });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

//path: /เพิ่มพัสดุใหม่
app.post('/parcels', async (req, res) => {
    const { username, trackingNumber, status } = req.body;

    const [user] = await db.query(
        'SELECT * FROM users WHERE username = ?', 
        [username]
    );
    if (user.length === 0) {
        return res.status(403).json({ message: 'Unauthorized' });
    }

    await db.query(
        'INSERT INTO parcels (tracking_number, status) VALUES (?, ?)', 
        [trackingNumber, status]
    );
    res.json({ message: 'Parcel added' });
});

//path: /ดึงข้อมูลพัสดุทั้งหมด
app.get('/parcels', async (req, res) => {
    try {
        const [result] = await db.query('SELECT * FROM parcels');
        res.json(result);
    } catch (error) {
        console.error("Error fetching parcels:", error);
        res.status(500).json({ message: "Error fetching parcels" });
    }
});

//path: /ดึงข้อมูลพัสดุตามหมายเลข
app.get('/parcels/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('SELECT * FROM parcels WHERE id = ?', [id]);
        if (result.length > 0) {
            res.json(result[0]);
        } else {
            res.status(404).json({ message: 'Parcel not found' });
        }
    } catch (error) {
        console.error("Error fetching parcel:", error);
        res.status(500).json({ message: "Error fetching parcel" });
    }
});

//path: /อัปเดตพัสดุ
app.put('/parcels/:id', async (req, res) => {
    const { id } = req.params;
    const { tracking_number, status } = req.body;
    try {
        await db.query(
            'UPDATE parcels SET tracking_number = ?, status = ? WHERE id = ?', 
            [tracking_number, status, id]
        );
        res.json({ message: 'Parcel updated' });
    } catch (error) {
        console.error("Error updating parcel:", error);
        res.status(500).json({ message: "Error updating parcel" });
    }
});

//path: /ลบพัสดุ
app.delete('/parcels/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM parcels WHERE id = ?', [id]);
        res.json({ message: 'Parcel deleted' });
    } catch (error) {
        console.error("Error deleting parcel:", error);
        res.status(500).json({ message: "Error deleting parcel" });
    }
});

//path: /ดึงข้อมูลติดตามพัสดุ
app.get('/parcels/tracking/:trackingNumber', async (req, res) => {
    const { trackingNumber } = req.params;
    try {
        const [result] = await db.query(
            'SELECT * FROM parcels WHERE tracking_number = ?', 
            [trackingNumber]
        );
        if (result.length > 0) {
            res.json(result[0]);
        } else {
            res.status(404).json({ message: 'Tracking number not found' });
        }
    } catch (error) {
        console.error("Error tracking parcel:", error);
        res.status(500).json({ message: "Error tracking parcel" });
    }
});

app.listen(port, async () => {
    await initMySQL();
    console.log(`Http Server is running on port ${port}`);
});

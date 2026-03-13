const express = require('express');
const jwt = require('jsonwebtoken');
const path = require('path');
const helmet = require('helmet'); 
const cors = require('cors');     
const app = express();
const SECRET = "secure_key_888";
const PORT = 3000;
app.use(helmet({
    contentSecurityPolicy: false, 
}));
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
const database = [
    { name: "user123", pass: "user123", role: "user" },
    { name: "admin123", pass: "admin123", role: "admin" }
];

app.post('/api/login', (req, res) => {
    const { name, pass } = req.body;
    const user = database.find(u => u.name === name && u.pass === pass);
    if (!user) return res.status(401).json({ error: "Неверный логин или пароль" });

    const token = jwt.sign({ name: user.name, role: user.role }, SECRET, { expiresIn: '1h' });
    res.json({ token });
});

function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization'];
    let token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        token = req.query.token; 
    }

    if (!token) return res.status(401).send("Нет токена в ссылке или заголовке!");

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch (e) {
        res.status(403).send("Токен невалиден");
    }
}
app.get('/api/private/maksim.png', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: "Только для админов" });
    }
    res.sendFile(path.join(__dirname, 'private', 'maksim.png'));
});
app.get('/api/me', authMiddleware, (req, res) => {
    res.json({ name: req.user.name, role: req.user.role });
});
app.listen(PORT, () => {
    console.log(`Бэк запущен на http://localhost:${PORT}`);
});
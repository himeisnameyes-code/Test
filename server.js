const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// بيانات الحسابات (على الخادم - آمن)
const accounts = [

            { username: "VQUG", password: "VQUG", role: "supervisor", name: "مشرف النظام" },
            { username: "admin", password: "admin123", role: "supervisor", name: "المشرف العام" }
        ];


// API لتسجيل الدخول
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    console.log('محاولة تسجيل دخول:', username);
    
    const user = accounts.find(acc => 
        acc.username === username && acc.password === password
    );
    
    if (user) {
        // إرجاع بيانات المستخدم بدون كلمة المرور
        const { password, ...userWithoutPassword } = user;
        res.json({ 
            success: true, 
            user: userWithoutPassword,
            message: 'تم تسجيل الدخول بنجاح'
        });
    } else {
        res.status(401).json({ 
            success: false, 
            message: 'اسم المستخدم أو كلمة المرور غير صحيحة!' 
        });
    }
});

// API لجلب المشاكل
let problems = [];

app.get('/api/problems', (req, res) => {
    res.json({ success: true, problems });
});

app.post('/api/problems', (req, res) => {
    const { type, description, student } = req.body;
    
    const newProblem = {
        id: Date.now(),
        type,
        description,
        student,
        date: new Date().toLocaleDateString('ar-SA'),
        status: 'pending'
    };
    
    problems.push(newProblem);
    res.json({ success: true, problem: newProblem });
});

app.put('/api/problems/:id/resolve', (req, res) => {
    const { id } = req.params;
    const problem = problems.find(p => p.id == id);
    
    if (problem) {
        problem.status = 'resolved';
        res.json({ success: true, problem });
    } else {
        res.status(404).json({ success: false, message: 'المشكلة غير موجودة' });
    }
});

// خدمة الملفات الثابتة
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// تشغيل الخادم
app.listen(PORT, () => {
    console.log(`✅ الخادم يعمل على http://localhost:${PORT}`);
    console.log(`🌐 استخدم ngrok للوصول من الإنترنت`);
});
const express = require('express');
require('dotenv').config();
const schoolController = require('./controllers/schoolController');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// API Routes
app.post('/addSchool', schoolController.addSchool);
app.get('/listSchools', schoolController.listSchools);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

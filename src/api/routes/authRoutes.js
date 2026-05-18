const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');


router.post('/register', authController.registerAdmin);
router.post('/login', authController.loginAdmin);
router.get('/admins', authController.getAdmins);
router.put('/admins/:id', authController.updateAdmin);

module.exports = router;

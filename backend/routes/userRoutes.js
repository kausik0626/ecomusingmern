const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    getMe,
    getAllUsers,
    addUser,
    deleteUser,
    approveUser,
    updateUserRole, // Import the new controller
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

// Admin Routes
router.get('/', protect, admin, getAllUsers);
router.post('/', protect, admin, addUser);
router.delete('/:id', protect, admin, deleteUser);
router.put('/:id/approve', protect, admin, approveUser);

// New route for updating a user's role
router.put('/:id/role', protect, admin, updateUserRole);

module.exports = router;
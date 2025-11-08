const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { auth, organizerAuth } = require('../middleware/auth');
const eventsController = require('../controllers/eventsController');
const router = express.Router();

// GET /events - Get all events
router.get('/', (req, res) => {
  try {
    const result = eventsController.getEvents();
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /events - Create event (organizer only)
router.post('/', auth, organizerAuth, [
  body('title').notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Invalid date format'),
  body('time').notEmpty().withMessage('Time is required'),
  body('description').notEmpty().withMessage('Description is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { title, date, time, description } = req.body;
  const organizerId = req.user.id;
  try {
    const result = await eventsController.createEvent(title, date, time, description, organizerId);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /events/:id - Update event (organizer only)
router.put('/:id', auth, organizerAuth, [
  param('id').isInt().withMessage('Invalid event ID'),
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  body('time').optional().notEmpty().withMessage('Time cannot be empty'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { id } = req.params;
  const { title, date, time, description } = req.body;
  const organizerId = req.user.id;
  try {
    const result = eventsController.updateEvent(id, title, date, time, description, organizerId);
    res.json(result);
  } catch (error) {
    if (error.message === 'Event not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'Not authorized') {
      res.status(403).json({ message: error.message });
    } else {
      res.status(400).json({ message: error.message });
    }
  }
});

// DELETE /events/:id - Delete event (organizer only)
router.delete('/:id', auth, organizerAuth, [
  param('id').isInt().withMessage('Invalid event ID')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { id } = req.params;
  const organizerId = req.user.id;
  try {
    const result = eventsController.deleteEvent(id, organizerId);
    res.json(result);
  } catch (error) {
    if (error.message === 'Event not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'Not authorized') {
      res.status(403).json({ message: error.message });
    } else {
      res.status(400).json({ message: error.message });
    }
  }
});

// POST /events/:id/register - Register for event
router.post('/:id/register', auth, [
  param('id').isInt().withMessage('Invalid event ID')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const result = await eventsController.registerForEvent(id, userId);
    res.json(result);
  } catch (error) {
    if (error.message === 'Event not found') {
      res.status(404).json({ message: error.message });
    } else if (error.message === 'Already registered') {
      res.status(400).json({ message: error.message });
    } else {
      res.status(500).json({ message: 'Registration successful, but email failed' });
    }
  }
});

module.exports = router;

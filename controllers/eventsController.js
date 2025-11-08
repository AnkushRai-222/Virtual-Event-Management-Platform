const { sendRegistrationEmail } = require('../utils/email');

const getEvents = () => {
  try {
    return global.events;
  } catch (error) {
    throw error;
  }
};

const createEvent = async (title, date, time, description, organizerId) => {
  try {
    if (!title || !date || !time || !description) {
      throw new Error('All fields are required');
    }
    const event = {
      id: global.events.length + 1,
      title,
      date,
      time,
      description,
      participants: [],
      organizerId
    };
    global.events.push(event);
    return event;
  } catch (error) {
    throw error;
  }
};

const updateEvent = (id, title, date, time, description, organizerId) => {
  try {
    const event = global.events.find(e => e.id == id);
    if (!event) {
      throw new Error('Event not found');
    }
    if (event.organizerId !== organizerId) {
      throw new Error('Not authorized');
    }
    if (title) event.title = title;
    if (date) event.date = date;
    if (time) event.time = time;
    if (description) event.description = description;
    return event;
  } catch (error) {
    throw error;
  }
};

const deleteEvent = (id, organizerId) => {
  try {
    const index = global.events.findIndex(e => e.id == id);
    if (index === -1) {
      throw new Error('Event not found');
    }
    if (global.events[index].organizerId !== organizerId) {
      throw new Error('Not authorized');
    }
    global.events.splice(index, 1);
    return { message: 'Event deleted' };
  } catch (error) {
    throw error;
  }
};

const registerForEvent = async (id, userId) => {
  try {
    const event = global.events.find(e => e.id == id);
    if (!event) {
      throw new Error('Event not found');
    }
    if (event.participants.includes(userId)) {
      throw new Error('Already registered');
    }
    event.participants.push(userId);
    const user = global.users.find(u => u.id === userId);
    try {
      await sendRegistrationEmail(user.email, event.title);
    } catch (emailError) {
      // Log email error but don't fail the registration
      console.error('Email sending failed:', emailError.message);
    }
    return { message: 'Registered successfully' };
  } catch (error) {
    throw error;
  }
};

module.exports = { getEvents, createEvent, updateEvent, deleteEvent, registerForEvent };

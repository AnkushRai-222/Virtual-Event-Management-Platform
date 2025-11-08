const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendRegistrationEmail = async (email, eventName) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Event Registration Confirmation',
    text: `You have successfully registered for the event: ${eventName}`
  };
  await transporter.sendMail(mailOptions);
};

module.exports = { sendRegistrationEmail };

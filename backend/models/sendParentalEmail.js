const nodemailer = require('nodemailer');

const sendParentalEmail = async (parentEmail, childName = "your child") => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.PROJECT_EMAIL,
        pass: process.env.PROJECT_EMAIL_PASSWORD          // replace with your app password (not Gmail password)
      },
    });

    const mailOptions = {
      from: '"Sangmeet" <${process.env.PROJECT_EMAIL}>', // Friendly sender name
      to: parentEmail,
      subject: 'Parental Notification: Your Child Has Joined Sangmeet💍',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Hello,</h2>
          <p>We wanted to let you know that <strong>${childName}</strong> has just registered on <strong>Sangmeet</strong> with Parental Vigilance enabled.</p>
          <p>This means you’ll be notified about important activities and updates on their account.</p>
          <br/>
          <p>Thank you for being involved in their journey!</p>
          <p style="margin-top: 20px;">— Team Shaadi Connect</p>
          <hr/>
          <small>This is an automated message. Please do not reply to this email.</small>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Parental notification email sent:', info.response);
  } catch (error) {
    console.error('Error sending parental email:', error);
  }
};

module.exports =  sendParentalEmail ;


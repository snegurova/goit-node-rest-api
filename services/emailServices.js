import nodemailer from 'nodemailer';

const createTransporter = () => {
  const { UKR_NET_EMAIL, UKR_NET_PASSWORD } = process.env;

  if (!UKR_NET_EMAIL || !UKR_NET_PASSWORD) {
    throw new Error('UKR.NET credentials are not configured');
  }

  return nodemailer.createTransport({
    host: 'smtp.ukr.net',
    port: 465,
    secure: true,
    auth: {
      user: UKR_NET_EMAIL,
      pass: UKR_NET_PASSWORD,
    },
  });
};

export const sendVerificationEmail = async (email, verificationToken) => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const verificationLink = `${baseUrl}/api/auth/verify/${verificationToken}`;
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.UKR_NET_EMAIL,
    to: email,
    subject: 'Verify your email',
    text: `Click the link to verify your email: ${verificationLink}`,
    html: `<p>Click the link to verify your email: <a href="${verificationLink}">${verificationLink}</a></p>`,
  });
};

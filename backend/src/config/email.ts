import nodemailer from 'nodemailer';

export const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendVerificationEmail = async (
  email: string,
  name: string,
  token: string,
) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

  await transporter.sendMail({
    from: `"Tienda Online" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Verifica tu correo electrónico',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Hola ${name}</h2>
        <p>Gracias por registrarte. Verifica tu correo haciendo click en el botón:</p>
        <a href="${verificationUrl}" 
           style="display:inline-block;background:#10b981;color:white;
                  padding:12px 24px;border-radius:8px;text-decoration:none;
                  font-weight:600;margin:16px 0;">
          Verificar email
        </a>
        <p style="color:#64748b;font-size:14px;">
          Este link expira en 24 horas. Si no te registraste ignora este mensaje.
        </p>
      </div>
    `,
  });
};
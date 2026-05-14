// import nodemailer from "nodemailer";

// export async function sendOtpEmail(to: string, otp: string) {
//   const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//       user: process.env.GMAIL_USER,
//       pass: process.env.GMAIL_APP_PASSWORD,
//     },
//   });

//   await transporter.sendMail({
//     from: `"Support" <${process.env.GMAIL_USER}>`,
//     to,
//     subject: "Таны баталгаажуулах OTP код",
//     html: `
//       <div style="font-family:Arial;padding:20px">
//         <h2>OTP код</h2>
//         <div style="font-size:28px;font-weight:bold;letter-spacing:6px">${otp}</div>
//         <p>Энэ код 10 минут хүчинтэй.</p>
//       </div>
//     `,
//   });
// }


import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOtpEmail(to: string, otp: string) {
  const result = await resend.emails.send({
    from: "VolleyLive <otp@volleylive.mn>",
    to,
    subject: "Таны OTP код",
    html: `
      <div style="font-family:Arial;padding:20px">
        <h2>VolleyLive OTP код</h2>
        <div style="font-size:32px;font-weight:bold;letter-spacing:8px">
          ${otp}
        </div>
        <p>Код 10 минут хүчинтэй.</p>
      </div>
    `,
  });

  console.log("RESEND RESULT:", result);

  if (result.error) {
    throw new Error(result.error.message);
  }
}
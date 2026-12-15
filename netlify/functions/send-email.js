const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Escape user input before it goes into the HTML email.
const esc = (v) => String(v == null ? '' : v).slice(0, 5000)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

exports.handler = async function (event) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed', headers: { Allow: 'POST' } };
    }

    // Tell the page which setting is missing (names only, never values).
    const missing = ['SENDGRID_API_KEY', 'TO_EMAIL', 'FROM_EMAIL'].filter((k) => !process.env[k]);
    if (missing.length) {
        return { statusCode: 500, body: JSON.stringify({ message: 'Missing configuration.', missing }) };
    }

    try {
        const data = JSON.parse(event.body || '{}');

        if (!data.name || !data.email || !data.message) {
            return { statusCode: 400, body: JSON.stringify({ message: 'Missing required fields.' }) };
        }

        const msg = {
            to: process.env.TO_EMAIL,
            from: process.env.FROM_EMAIL,
            replyTo: String(data.email).slice(0, 320),
            subject: `New website inquiry from ${String(data.name).slice(0, 120)}`,
            html: `
                <div style="font-family: sans-serif; font-size: 16px; color: #333;">
                    <h2>New inquiry from itisitinc.com</h2>
                    <p><strong>Name:</strong> ${esc(data.name)}</p>
                    <p><strong>Company:</strong> ${esc(data.company) || '-'}</p>
                    <p><strong>Email:</strong> ${esc(data.email)}</p>
                    <p><strong>Service:</strong> ${esc(data.service) || '-'}</p>
                    <hr>
                    <p style="white-space: pre-wrap;">${esc(data.message)}</p>
                </div>
            `,
        };

        await sgMail.send(msg);
        return { statusCode: 200, body: JSON.stringify({ message: 'Message sent successfully!' }) };
    } catch (error) {
        console.error('Error sending email:', error);
        // SendGrid's own reason (e.g. bad key, unverified sender). Contains no secrets.
        const sg = error && error.response && error.response.body && error.response.body.errors;
        const reason = (sg && sg[0] && sg[0].message) || (error && error.code) || 'unknown';
        return { statusCode: 500, body: JSON.stringify({ message: 'Error sending message.', reason: String(reason).slice(0, 300) }) };
    }
};

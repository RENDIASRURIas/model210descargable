const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Email configuration
const EMAIL_CONFIG = {
  host: process.env.EMAIL_SERVER_SMTP || 'mail.pgkhiszpania.com',
  port: parseInt(process.env.EMAIL_PORT_SMTP) || 465,
  secure: true, // SSL
  auth: {
    user: process.env.EMAIL_USER || 'info@pgkhiszpania.com',
    pass: process.env.EMAIL_PASSWORD || 'Kocham647.'
  }
};

// Admin email to receive notifications
const ADMIN_EMAIL = 'info@pgkhiszpania.com';

// Create email transporter
const transporter = nodemailer.createTransport(EMAIL_CONFIG);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database setup
const dbPath = path.join(__dirname, 'data', 'leads.db');
const dbDir = path.dirname(dbPath);

// Create data directory if it doesn't exist
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initDb();
  }
});

function initDb() {
  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      surname TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      ip_address TEXT
    )
  `, (err) => {
    if (err) {
      console.error('Error creating table:', err);
    } else {
      console.log('Database initialized successfully');
    }
  });
}

// Send email to user with download link
async function sendUserEmail(name, email) {
  const downloadUrl = 'http://localhost:3000/gastos210.pdf';

  const mailOptions = {
    from: `"Polska Grupa Konsultingowa" <${EMAIL_CONFIG.auth.user}>`,
    to: email,
    subject: 'Twój przewodnik Model 210 - Gotowy do pobrania!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Przewodnik Model 210</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px 30px;">
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="display: inline-block; background-color: #8e7951; color: white; padding: 10px 20px; border-radius: 50px; font-weight: bold; font-size: 18px;">
              PGK
            </div>
            <h1 style="color: #1a1a1a; margin-top: 20px; font-size: 24px;">Polska Grupa Konsultingowa</h1>
          </div>

          <!-- Main Content -->
          <div style="color: #333333;">
            <h2 style="color: #8e7951; font-size: 22px; margin-bottom: 20px;">Dziękujemy, ${name}! 🎉</h2>

            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
              Twój darmowy przewodnik <strong>"Jak płacić mniej Modelu 210 w Hiszpanii"</strong> jest gotowy do pobrania.
            </p>

            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
              Wewnątrz znajdziesz wszystkie odliczenia i wydatki, które możesz odliczyć legalnie.
            </p>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 40px 0;">
              <a href="${downloadUrl}"
                 style="display: inline-block; background-color: #8e7951; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 18px;">
                📥 Pobierz przewodnik PDF
              </a>
            </div>

            <p style="font-size: 14px; color: #666666; text-align: center; margin-bottom: 30px;">
              Lub skopiuj ten link:<br>
              <a href="${downloadUrl}" style="color: #8e7951; word-break: break-all;">${downloadUrl}</a>
            </p>

            <div style="background-color: #f9f9f9; padding: 20px; border-left: 4px solid #8e7951; margin: 30px 0;">
              <p style="margin: 0; font-size: 15px; color: #555555;">
                <strong>Pamiętaj:</strong> Ten przewodnik to dopiero początek. Jeśli potrzebujesz pomocy z rozliczeniem Modelu 210, jesteśmy do Twojej dyspozycji.
              </p>
            </div>
          </div>

          <!-- Footer -->
          <div style="margin-top: 40px; padding-top: 30px; border-top: 1px solid #eeeeee; text-align: center; color: #999999; font-size: 14px;">
            <p style="margin: 0 0 10px 0;">
              <strong>Polska Grupa Konsultingowa S.L.</strong>
            </p>
            <p style="margin: 0 0 10px 0;">
              Torrevieja, Hiszpania
            </p>
            <p style="margin: 0;">
              <a href="mailto:info@pgkhiszpania.com" style="color: #8e7951; text-decoration: none;">info@pgkhiszpania.com</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`User email sent to: ${email}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending user email:', error);
    return { success: false, error };
  }
}

// Send notification email to admin
async function sendAdminEmail(leadData) {
  const mailOptions = {
    from: `"Landing Page PGK" <${EMAIL_CONFIG.auth.user}>`,
    to: ADMIN_EMAIL,
    subject: `🔔 Nowy lead: ${leadData.name} ${leadData.surname}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
      </head>
      <body style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 8px;">
          <h2 style="color: #8e7951; margin-top: 0;">🔔 Nuevo Lead Captado</h2>

          <table style="width: 100%; border-collapse: collapse;">
            <tr style="background-color: #f9f9f9;">
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee; font-weight: bold; width: 150px;">Nombre:</td>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${leadData.name}</td>
            </tr>
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee; font-weight: bold;">Apellido:</td>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${leadData.surname}</td>
            </tr>
            <tr style="background-color: #f9f9f9;">
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee; font-weight: bold;">Email:</td>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">
                <a href="mailto:${leadData.email}" style="color: #8e7951;">${leadData.email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee; font-weight: bold;">Fecha:</td>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid' })}</td>
            </tr>
            <tr style="background-color: #f9f9f9;">
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee; font-weight: bold;">IP:</td>
              <td style="padding: 12px; border-bottom: 1px solid #eeeeee;">${leadData.ip || 'N/A'}</td>
            </tr>
          </table>

          <div style="margin-top: 30px; padding: 20px; background-color: #fff8e1; border-left: 4px solid #ffc107; border-radius: 4px;">
            <p style="margin: 0; color: #856404;">
              <strong>💡 Sugerencia:</strong> Contacta a ${leadData.name} en las próximas 24-48h para máxima conversión.
            </p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Admin email sent for lead: ${leadData.email}`);
    return { success: true };
  } catch (error) {
    console.error('Error sending admin email:', error);
    return { success: false, error };
  }
}

// API: Save lead
app.post('/api/lead', async (req, res) => {
  const { name, surname, email } = req.body;

  // Validation
  if (!name || !surname || !email) {
    return res.status(400).json({ error: 'Name, surname and email are required' });
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  const leadData = {
    name,
    surname,
    email: email.toLowerCase(),
    ip: req.ip || req.headers['x-forwarded-for'] || null
  };

  const stmt = db.prepare(`
    INSERT INTO leads (name, surname, email, ip_address)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(
    leadData.name,
    leadData.surname,
    leadData.email,
    leadData.ip
  , async function(err) {
    if (err) {
      console.error('Error inserting lead:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    const leadId = this.lastID;

    // Send emails in parallel
    const [userEmailResult, adminEmailResult] = await Promise.allSettled([
      sendUserEmail(name, email),
      sendAdminEmail({ ...leadData, id: leadId })
    ]);

    res.json({
      success: true,
      id: leadId,
      message: 'Lead saved successfully',
      emails: {
        user: userEmailResult.status === 'fulfilled' ? 'sent' : 'failed',
        admin: adminEmailResult.status === 'fulfilled' ? 'sent' : 'failed'
      }
    });
  });

  stmt.finalize();
});

// API: Get all leads (admin - add auth later)
app.get('/api/leads', (req, res) => {
  db.all('SELECT * FROM leads ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// API: Export leads to CSV
app.get('/api/leads/export', (req, res) => {
  db.all('SELECT * FROM leads ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const headers = ['ID', 'Name', 'Surname', 'Email', 'Created At', 'IP'];
    const csv = [
      headers.join(','),
      ...rows.map(row => [
        row.id,
        `"${row.name}"`,
        `"${row.surname}"`,
        `"${row.email}"`,
        row.created_at,
        row.ip_address || ''
      ].join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads.csv');
    res.send(csv);
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Test email endpoint (for development)
app.get('/api/test-email', async (req, res) => {
  const testEmail = req.query.email || ADMIN_EMAIL;

  try {
    await transporter.sendMail({
      from: `"PGK Test" <${EMAIL_CONFIG.auth.user}>`,
      to: testEmail,
      subject: '✅ Email test working!',
      text: 'If you receive this, email configuration is correct.'
    });
    res.json({ success: true, message: `Test email sent to ${testEmail}` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve PDF file
app.get('/gastos210.pdf', (req, res) => {
  const pdfPath = path.join(__dirname, 'public', 'gastos210.pdf');

  if (fs.existsSync(pdfPath)) {
    res.sendFile(pdfPath);
  } else {
    res.status(404).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>PDF not found</title>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
          h1 { color: #8e7951; }
        </style>
      </head>
      <body>
        <h1>📄 PDF no disponible</h1>
        <p>El archivo está en preparación. Contacte: <a href="mailto:info@pgkhiszpania.com">info@pgkhiszpania.com</a></p>
      </body>
      </html>
    `);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nClosing database connection...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Test email: http://localhost:${PORT}/api/test-email`);
});

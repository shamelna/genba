/**
 * GENBA IKIGAI ASSESSMENT APP — FIREBASE CLOUD FUNCTIONS
 * 
 * Deploy with:
 * firebase deploy --only functions
 * 
 * Environment variables needed:
 * - SENDGRID_API_KEY (set via firebase functions:config:set)
 * - FIREBASE_PROJECT_ID
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const sgMail = require('@sendgrid/mail');
const PDFDocument = require('pdfkit');
const { createWriteStream } = require('fs');
const path = require('path');
const os = require('os');

// Initialize Firebase Admin
admin.initializeApp();

const db = admin.firestore();
const bucket = admin.storage().bucket();

// Set SendGrid API Key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// ==================== DATA CONSTANTS ====================

const HABITS_DATA = {
  leading_self: {
    pillarName: 'Leading Self',
    habits: ['Hansei', 'Humility', 'Integrity', 'Respect']
  },
  leading_others: {
    pillarName: 'Leading the Tribe',
    habits: ['Listen & Understand', 'Coach & Develop', 'Delegate with Purpose', 'Psychological Safety']
  },
  leading_problem_solving: {
    pillarName: 'Leading Through Problem-Solving',
    habits: ['See the Genba', 'Ask Why Five Times', 'Make Data Visible', 'Engage People in Solutions']
  },
  leading_culture_change: {
    pillarName: 'Leading Organisational Culture Change',
    habits: ['Establish Clear Direction', 'Culture of Continuous Improvement', 'Champion the Long View', 'Lead With Purpose & Meaning']
  }
};

const getScoreInterpretation = (score) => {
  if (score >= 4.5) return { band: 'Exceptional', advice: 'You embody the 16 habits with consistency and depth.' };
  if (score >= 3.8) return { band: 'Strong', advice: 'You demonstrate solid practice across the habits.' };
  if (score >= 3.0) return { band: 'Developing', advice: 'You are building the habits. Intentional practice will accelerate growth.' };
  if (score >= 2.0) return { band: 'Emerging', advice: 'You are beginning the habit journey.' };
  return { band: 'Foundation', advice: 'You are at the beginning. Start with Hansei and build from there.' };
};

// ==================== FUNCTION 1: GENERATE PDF ====================

/**
 * Triggered when assessment is submitted
 * Generates a PDF report and stores it in Cloud Storage
 */
exports.generateAssessmentPDF = functions.firestore
  .document('assessments/{assessmentId}')
  .onCreate(async (snap, context) => {
    const data = snap.data();
    const assessmentId = context.params.assessmentId;

    try {
      const pdfPath = await createPDFReport(data, assessmentId);
      
      // Upload to Cloud Storage
      const cloudPath = `reports/${assessmentId}/genba-habits-report.pdf`;
      await bucket.upload(pdfPath, {
        destination: cloudPath,
        metadata: {
          cacheControl: 'public, max-age=3600',
          contentType: 'application/pdf'
        }
      });

      // Get signed URL (valid for 7 days)
      const [url] = await bucket.file(cloudPath).getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000
      });

      // Update assessment document with PDF URL
      await db.collection('assessments').doc(assessmentId).update({
        pdfUrl: url,
        pdfGeneratedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`PDF generated for assessment ${assessmentId}`);
      return null;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  });

/**
 * Creates a PDF report document
 */
async function createPDFReport(data, assessmentId) {
  return new Promise((resolve, reject) => {
    const tempPath = path.join(os.tmpdir(), `${assessmentId}.pdf`);
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const stream = createWriteStream(tempPath);

    doc.pipe(stream);

    try {
      // Header
      doc.fontSize(24).font('Helvetica-Bold').text('GENBA IKIGAI HABITS ASSESSMENT', { align: 'center' });
      doc.fontSize(12).font('Helvetica').text('Your Personalized Leadership Profile', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#999').text(`Assessment ID: ${assessmentId}`, { align: 'center' });
      doc.moveDown(1);

      // Overall Score
      doc.fontSize(14).fillColor('#000').font('Helvetica-Bold').text('OVERALL SCORE');
      doc.fontSize(32).text(data.overallScore.toString(), { align: 'center' });
      doc.fontSize(12).text('out of 5.0', { align: 'center' });
      const interpretation = getScoreInterpretation(data.overallScore);
      doc.fontSize(11).font('Helvetica-Bold').text(interpretation.band, { align: 'center' });
      doc.fontSize(10).fillColor('#555').text(interpretation.advice, { align: 'center', width: 400 });
      doc.moveDown(1);

      // Pillar Scores
      doc.fontSize(14).fillColor('#000').font('Helvetica-Bold').text('YOUR FOUR PILLARS');
      doc.moveDown(0.5);

      const pillars = Object.entries(HABITS_DATA);
      let yPosition = doc.y;
      const colWidth = (595 - 80) / 2;

      pillars.forEach(([ key, pillar ], idx) => {
        const score = data.pillarScores[key] || 0;
        const x = idx % 2 === 0 ? 40 : 40 + colWidth + 10;
        const y = idx < 2 ? yPosition : yPosition + 120;

        doc.fontSize(11).font('Helvetica-Bold').text(`${pillar.pillarName}`, x, y);
        doc.fontSize(18).fillColor('#F59E0B').text(score.toString(), x, y + 20);
        doc.fontSize(10).fillColor('#999').text('/ 5.0', x + 30, y + 22);

        // Habits list
        doc.fontSize(9).fillColor('#000').font('Helvetica');
        pillar.habits.forEach((habit, hIdx) => {
          const habitScore = data.habitScores[idx * 4 + hIdx + 1] || 0;
          doc.text(`${habit}: ${habitScore}`, x, y + 50 + hIdx * 15);
        });
      });

      doc.moveDown(8);

      // Strengths & Growth
      doc.fontSize(14).fillColor('#000').font('Helvetica-Bold').text('STRENGTHS & GROWTH OPPORTUNITIES');
      doc.moveDown(0.5);

      const pillarsArray = Object.entries(data.pillarScores).map(([key, score]) => ({
        key,
        name: HABITS_DATA[key].pillarName,
        score
      }));
      const strongest = pillarsArray.reduce((a, b) => a.score > b.score ? a : b);
      const growth = pillarsArray.reduce((a, b) => a.score < b.score ? a : b);

      doc.fontSize(11).font('Helvetica-Bold').fillColor('#10B981').text(`✓ STRENGTH: ${strongest.name}`);
      doc.fontSize(10).font('Helvetica').fillColor('#666').text('You have demonstrated solid practice here. Build on this foundation.', { width: 500 });
      doc.moveDown(0.5);

      doc.fontSize(11).font('Helvetica-Bold').fillColor('#3B82F6').text(`→ OPPORTUNITY: ${growth.name}`);
      doc.fontSize(10).font('Helvetica').fillColor('#666').text('This is your biggest growth opportunity. Focus here for 30 days.', { width: 500 });
      doc.moveDown(1);

      // 30-Day Plan
      doc.fontSize(14).fillColor('#000').font('Helvetica-Bold').text('YOUR 30-DAY ACTION PLAN');
      doc.moveDown(0.5);
      const weeks = ['Week 1: Understand', 'Week 2: Observe', 'Week 3: Practice', 'Week 4: Reflect'];
      weeks.forEach(week => {
        doc.fontSize(10).font('Helvetica-Bold').text(week);
        doc.fontSize(9).font('Helvetica').fillColor('#666').text(`Focus on your chosen habit from the "${growth.name}" pillar.`);
        doc.moveDown(0.3);
      });

      doc.moveDown(1);

      // Footer
      doc.fontSize(9).fillColor('#999').text('Genba Ikigai Foundations — Leading to Serve', { align: 'center' });
      doc.text('Mark Forkun', { align: 'center' });
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });

      doc.end();

      stream.on('finish', () => resolve(tempPath));
      stream.on('error', reject);
    } catch (error) {
      doc.end();
      reject(error);
    }
  });
}

// ==================== FUNCTION 2: SEND ASSESSMENT EMAIL ====================

/**
 * Triggered when PDF is generated
 * Sends email with results to the user
 */
exports.sendAssessmentEmail = functions.firestore
  .document('assessments/{assessmentId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    // Only proceed if PDF URL was just added
    if (!before.pdfUrl && after.pdfUrl) {
      const { name, email, overallScore, pdfUrl } = after;

      try {
        const interpretation = getScoreInterpretation(overallScore);

        const htmlContent = `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #F59E0B, #FCD34D); padding: 30px; color: #0F172A; text-align: center; border-radius: 8px; margin-bottom: 30px; }
                .header h1 { margin: 0; font-size: 28px; }
                .header p { margin: 5px 0 0 0; font-size: 14px; }
                .score-box { background: #f5f5f5; padding: 20px; text-align: center; border-radius: 8px; margin-bottom: 30px; border-left: 4px solid #F59E0B; }
                .score-box .number { font-size: 48px; font-weight: bold; color: #0F172A; }
                .score-box .label { color: #999; font-size: 14px; margin-bottom: 10px; }
                .score-box .interpretation { font-size: 16px; font-weight: bold; color: #0F172A; margin-top: 10px; }
                .cta-button { display: inline-block; padding: 12px 30px; background: #F59E0B; color: white; text-decoration: none; border-radius: 4px; font-weight: bold; margin: 20px 0; }
                .footer { border-top: 1px solid #ddd; padding-top: 20px; margin-top: 40px; color: #999; font-size: 12px; text-align: center; }
                .quote { background: #f9f9f9; padding: 20px; border-left: 4px solid #F59E0B; margin: 30px 0; font-style: italic; color: #555; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>Your Genba Ikigai Results</h1>
                  <p>Personalized leadership habit assessment</p>
                </div>

                <p>Hi ${name},</p>

                <p>Your Genba Ikigai Habits Assessment is complete! Here's what your results reveal about your leadership practice.</p>

                <div class="score-box">
                  <div class="label">OVERALL SCORE</div>
                  <div class="number">${overallScore}</div>
                  <div class="label">/ 5.0</div>
                  <div class="interpretation">${interpretation.band}</div>
                  <p style="margin: 10px 0 0 0; font-size: 13px; color: #666;">${interpretation.advice}</p>
                </div>

                <div style="text-align: center;">
                  <a href="${pdfUrl}" class="cta-button">Download Full Report (PDF)</a>
                </div>

                <p>Your detailed report includes:</p>
                <ul>
                  <li>Your overall score with interpretation</li>
                  <li>Breakdown of all four leadership pillars</li>
                  <li>Individual habit scores</li>
                  <li>Your strengths and growth opportunities</li>
                  <li>Your personalized 30-day action plan</li>
                </ul>

                <div class="quote">
                  "Habit is not born of knowledge. It is born of repetition and truth. You cannot think your way to a new habit. You must walk your way to it."
                  <br><br>— Mark Forkun
                </div>

                <h3>What's Next?</h3>
                <p>Retake this assessment in 30 days to track your progress. Mark Forkun's <strong>Genba Ikigai Foundations</strong> course will be launching soon, offering video lessons, case studies, and daily practice tools for mastering all 16 habits.</p>

                <a href="https://genba.kaizenacademy.education" class="cta-button">Get Course Updates</a>

                <div class="footer">
                  <p>Genba Ikigai Foundations — Leading to Serve<br>Mark Forkun</p>
                  <p>Questions? Contact us at support@genba.kaizenacademy.education</p>
                </div>
              </div>
            </body>
          </html>
        `;

        await sgMail.send({
          to: email,
          from: 'assessment@genba.kaizenacademy.education',
          subject: `Your Genba Ikigai Assessment Results — Score: ${overallScore}/5`,
          html: htmlContent
        });

        // Log email send
        await db.collection('assessments').doc(context.params.assessmentId).update({
          emailSentAt: admin.firestore.FieldValue.serverTimestamp()
        });

        console.log(`Email sent to ${email} for assessment ${context.params.assessmentId}`);
        return null;
      } catch (error) {
        console.error('Error sending email:', error);
        throw error;
      }
    }

    return null;
  });

// ==================== FUNCTION 3: SAVE ASSESSMENT ====================

/**
 * HTTP endpoint to save assessment responses
 * Triggered from React frontend
 */
exports.saveAssessment = functions.https.onCall(async (data, context) => {
  const { name, email, responses, habitScores, pillarScores, overallScore } = data;

  // Validate inputs
  if (!name || !email || !responses || !habitScores || !pillarScores || !overallScore) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields');
  }

  // Simple email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid email address');
  }

  try {
    // Create assessment document
    const assessmentRef = await db.collection('assessments').add({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      responses,
      habitScores,
      pillarScores,
      overallScore,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      status: 'completed',
      userAgent: context.rawRequest?.headers['user-agent'] || null
    });

    // Create/update user record
    const userDocRef = db.collection('users').doc(email.toLowerCase().trim());
    const userDoc = await userDocRef.get();

    if (userDoc.exists) {
      // Update existing user
      await userDocRef.update({
        assessmentIds: admin.firestore.FieldValue.arrayUnion(assessmentRef.id),
        lastAssessmentAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } else {
      // Create new user
      await userDocRef.set({
        email: email.toLowerCase().trim(),
        name: name.trim(),
        assessmentIds: [assessmentRef.id],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastAssessmentAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }

    return {
      success: true,
      assessmentId: assessmentRef.id,
      message: 'Assessment saved successfully'
    };
  } catch (error) {
    console.error('Error saving assessment:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ==================== FUNCTION 4: GET ASSESSMENT RESULTS ====================

/**
 * HTTP endpoint to retrieve assessment results by email + assessment ID
 * Allows users to access results later without re-answering
 */
exports.getAssessmentResults = functions.https.onCall(async (data, context) => {
  const { assessmentId, email } = data;

  if (!assessmentId || !email) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing assessmentId or email');
  }

  try {
    const assessmentDoc = await db.collection('assessments').doc(assessmentId).get();

    if (!assessmentDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Assessment not found');
    }

    const assessmentData = assessmentDoc.data();

    // Verify email matches
    if (assessmentData.email.toLowerCase() !== email.toLowerCase().trim()) {
      throw new functions.https.HttpsError('permission-denied', 'Email does not match assessment');
    }

    // Return results (excluding raw responses for privacy)
    return {
      success: true,
      data: {
        name: assessmentData.name,
        overallScore: assessmentData.overallScore,
        habitScores: assessmentData.habitScores,
        pillarScores: assessmentData.pillarScores,
        pdfUrl: assessmentData.pdfUrl,
        createdAt: assessmentData.createdAt
      }
    };
  } catch (error) {
    console.error('Error retrieving assessment:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ==================== FUNCTION 5: ADD TO COURSE WAITLIST ====================

/**
 * HTTP endpoint to add user to course waitlist
 */
exports.addToWaitlist = functions.https.onCall(async (data, context) => {
  const { email, name, source } = data; // source: 'assessment_results' or 'landing_page'

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid email');
  }

  try {
    const waitlistRef = db.collection('courseWaitlist').doc(email.toLowerCase().trim());
    const existingDoc = await waitlistRef.get();

    if (existingDoc.exists) {
      // Already on waitlist
      return {
        success: true,
        message: 'Already on course waitlist',
        isNew: false
      };
    }

    // Add to waitlist
    await waitlistRef.set({
      email: email.toLowerCase().trim(),
      name: name || 'Interested Learner',
      source: source || 'unknown',
      signupDate: admin.firestore.FieldValue.serverTimestamp()
    });

    // Send confirmation email
    await sgMail.send({
      to: email,
      from: 'academy@genba.kaizenacademy.education',
      subject: 'Welcome to the Genba Ikigai Foundations Waitlist',
      html: `
        <p>Hi ${name || 'there'},</p>
        <p>Thank you for joining the waitlist for <strong>Genba Ikigai Foundations</strong>.</p>
        <p>You'll be among the first to know when the course launches. We're working hard to create an exceptional learning experience based on 45 years of Genba wisdom.</p>
        <p>In the meantime, consider reading <strong>Genba Ikigai: Leading to Serve</strong> by Mark Forkun.</p>
        <p>Warm regards,<br>The Genba Academy Team</p>
      `
    });

    return {
      success: true,
      message: 'Added to waitlist',
      isNew: true
    };
  } catch (error) {
    console.error('Error adding to waitlist:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ==================== UTILITY: CLEANUP OLD ASSESSMENTS ====================

/**
 * Scheduled function to delete assessments older than 1 year
 * (optional, based on data retention policy)
 */
exports.cleanupOldAssessments = functions.pubsub
  .schedule('every sunday 03:00')
  .timeZone('UTC')
  .onRun(async (context) => {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const snapshot = await db.collection('assessments')
      .where('createdAt', '<', oneYearAgo)
      .limit(100)
      .get();

    const batch = db.batch();

    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    console.log(`Cleaned up ${snapshot.size} old assessments`);
    return null;
  });

module.exports = {
  generateAssessmentPDF,
  sendAssessmentEmail,
  saveAssessment,
  getAssessmentResults,
  addToWaitlist,
  cleanupOldAssessments
};

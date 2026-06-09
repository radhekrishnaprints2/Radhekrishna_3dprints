"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onNewContactAlert = exports.onNewOrderAlert = void 0;
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();
const resendKey = functions.config().resend?.key || 're_VcLx4H1f_yUtsGR6bzCBAhdaiLCe1NuJj';
const notificationEmail = functions.config().resend?.recipient || 'radhekrishnaprints2@gmail.com';
async function sendEmailViaResend(to, subject, html) {
    const url = 'https://api.resend.com/emails';
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${resendKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: 'onboarding@resend.dev',
            to: to,
            subject: subject,
            html: html
        })
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Resend API error: ${response.status} - ${errorText}`);
    }
    const result = await response.json();
    return result;
}
/**
 * Cloud Function triggered on new orders created in Firestore.
 * Sends an email alert containing the order summary.
 */
exports.onNewOrderAlert = functions.firestore
    .document('orders/{orderId}')
    .onCreate(async (snapshot, context) => {
    const orderData = snapshot.data();
    if (!orderData) {
        console.error('No data found in order snapshot.');
        return;
    }
    const orderId = context.params.orderId;
    const customerName = orderData.customerName || 'N/A';
    const customerPhone = orderData.customerPhone || 'N/A';
    const customerAddress = orderData.customerAddress || 'N/A';
    const customerNotes = orderData.customerNotes || '';
    const totalCost = orderData.costBreakdown?.total || 0;
    const items = orderData.items || [];
    // Construct the email body
    let itemsListHtml = '';
    items.forEach((item, idx) => {
        itemsListHtml += `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">${idx + 1}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">${item.name || 'Product'}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">₹${item.price}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right; font-weight: bold;">₹${(item.price * item.quantity)}</td>
        </tr>
      `;
    });
    const emailSubject = `🔔 New Order Received: ${orderId} - ${customerName}`;
    const emailHtml = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6;">
        <div style="background-color: #8b5cf6; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: white; margin: 0; font-size: 1.5rem;">New Order Received!</h2>
          <p style="color: #e9d5ff; margin: 5px 0 0 0; font-size: 0.9rem;">Order ID: ${orderId}</p>
        </div>
        
        <div style="padding: 20px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; background-color: #fafafa;">
          <h3 style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; color: #8b5cf6;">Customer Details</h3>
          <p><strong>Name:</strong> ${customerName}</p>
          <p><strong>Phone:</strong> <a href="tel:${customerPhone}">${customerPhone}</a></p>
          <p><strong>Address:</strong> ${customerAddress}</p>
          ${customerNotes ? `<p><strong>Customization Notes:</strong><br/><span style="white-space: pre-wrap; font-style: italic; color: #555;">${customerNotes}</span></p>` : ''}
          
          <h3 style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; color: #8b5cf6; margin-top: 25px;">Order Summary</h3>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 0.9rem;">
            <thead>
              <tr style="background-color: #f1f5f9; color: #475569;">
                <th style="padding: 8px; text-align: left;">S.No</th>
                <th style="padding: 8px; text-align: left;">Item</th>
                <th style="padding: 8px; text-align: right;">Unit Price</th>
                <th style="padding: 8px; text-align: center;">Qty</th>
                <th style="padding: 8px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsListHtml}
              <tr>
                <td colspan="4" style="padding: 10px 8px; text-align: right; font-weight: bold; border-top: 2px solid #cbd5e1;">Grand Total:</td>
                <td style="padding: 10px 8px; text-align: right; font-weight: bold; color: #8b5cf6; font-size: 1.1rem; border-top: 2px solid #cbd5e1;">₹${totalCost}</td>
              </tr>
            </tbody>
          </table>
          
          <div style="margin-top: 30px; text-align: center;">
            <p style="font-size: 0.8rem; color: #64748b; margin: 0;">This is an automated notification from Radhe Krishna 3D Printing Store.</p>
          </div>
        </div>
      </div>
    `;
    try {
        await sendEmailViaResend(notificationEmail, emailSubject, emailHtml);
        console.log(`Notification email sent successfully for order: ${orderId}`);
    }
    catch (error) {
        console.error('Error sending notification email for order:', orderId, error);
    }
});
/**
 * Cloud Function triggered on new contact submissions created in Firestore.
 * Sends an email alert containing the customer message.
 */
exports.onNewContactAlert = functions.firestore
    .document('contacts/{contactId}')
    .onCreate(async (snapshot, context) => {
    const contactData = snapshot.data();
    if (!contactData) {
        console.error('No data found in contact snapshot.');
        return;
    }
    const contactId = context.params.contactId;
    const name = contactData.name || 'N/A';
    const email = contactData.email || 'N/A';
    const phone = contactData.phone || 'N/A';
    const message = contactData.message || 'N/A';
    const emailSubject = `✉️ New Contact Message: ${name}`;
    const emailHtml = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6;">
        <div style="background-color: #06b6d4; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h2 style="color: white; margin: 0; font-size: 1.5rem;">New Contact Message Received</h2>
          <p style="color: #cffafe; margin: 5px 0 0 0; font-size: 0.9rem;">ID: ${contactId}</p>
        </div>
        
        <div style="padding: 20px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; background-color: #fafafa;">
          <h3 style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; color: #06b6d4;">Contact Details</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
          
          <h3 style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; color: #06b6d4; margin-top: 25px;">Message Details</h3>
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; border: 1px solid #e2e8f0; font-style: italic; white-space: pre-wrap; color: #334155;">
            ${message}
          </div>
          
          <div style="margin-top: 30px; text-align: center;">
            <p style="font-size: 0.8rem; color: #64748b; margin: 0;">This is an automated notification from Radhe Krishna 3D Printing Contact Forms.</p>
          </div>
        </div>
      </div>
    `;
    try {
        await sendEmailViaResend(notificationEmail, emailSubject, emailHtml);
        console.log(`Notification email sent successfully for contact message: ${contactId}`);
    }
    catch (error) {
        console.error('Error sending notification email for contact message:', contactId, error);
    }
});
//# sourceMappingURL=index.js.map
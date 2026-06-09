import React, { useState, useEffect } from 'react';
import { ThreeViewer } from './ThreeViewer';
import { UploadCloud, FileCode, Sliders, Layers, ChevronRight, Check } from 'lucide-react';
import { db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { sendEmail } from '../utils/email';


interface ModelMetrics {
  width: number;
  height: number;
  depth: number;
  volume: number;
}

interface Material {
  name: string;
  type: string;
  density: number; // g/cm3
  costPerGram: number; // in INR
  description: string;
}

const MATERIALS: Material[] = [
  { name: "PLA Filament", type: "FDM", density: 1.24, costPerGram: 3, description: "Biodegradable thermoplastic, easy to print, excellent surface finish. Best for visual models and prototyping." }
];

export const QuoteSystem: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<Material>(MATERIALS[0]);
  const [infill, setInfill] = useState<number>(20); // infill percent
  const [quantity, setQuantity] = useState<number>(1);
  const [scale, setScale] = useState<number>(100); // percentage scale
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  // Form states
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientNotes, setClientNotes] = useState('');

  // Cost calculation states
  const [costBreakdown, setCostBreakdown] = useState({
    weight: 0,
    materialCost: 0,
    printTimeHours: 0,
    electricityCost: 0,
    machineEfficiencyCost: 0,
    setupFee: 150,
    subtotal: 0,
    discount: 0,
    total: 0
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.toLowerCase().endsWith('.stl')) {
        setSelectedFile(file);
      } else {
        alert("Please upload a valid .stl 3D model file.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.toLowerCase().endsWith('.stl')) {
        setSelectedFile(file);
      } else {
        alert("Please upload a valid .stl 3D model file.");
      }
    }
  };

  const handleModelLoaded = (metrics: ModelMetrics) => {
    setModelMetrics(metrics);
    // Auto-fit to max 18cm (180mm) machine limit on upload
    const maxDim = Math.max(metrics.width, metrics.height, metrics.depth);
    if (maxDim > 180) {
      const fitScale = Math.floor((180 / maxDim) * 100);
      setScale(fitScale);
    } else {
      setScale(100);
    }
  };

  // Run quotation calculations
  useEffect(() => {
    if (!modelMetrics) return;

    // Limit print scale dynamically to ensure printed dimensions (width, height, depth) do not exceed 180 mm (18 cm)
    const maxDim = Math.max(modelMetrics.width, modelMetrics.height, modelMetrics.depth);
    const limitScale = Math.floor((180 / maxDim) * 100);
    if (scale > limitScale) {
      setScale(limitScale);
      return; // wait for next tick with corrected scale
    }

    // Apply scale multiplier: scale factor is linear, volume scales cubically (scale^3)
    const scaleMultiplier = Math.pow(scale / 100, 3);
    const scaledVolume = modelMetrics.volume * scaleMultiplier;

    // Infill multiplier: FDM infill varies
    const infillRatio = 0.15 + (infill / 100) * 0.85;
    const estimatedWeight = scaledVolume * selectedMaterial.density * infillRatio; // grams

    // Calculate material cost: ₹3 / g
    const materialCost = estimatedWeight * selectedMaterial.costPerGram;

    // Calculate print time cost: taller parts take longer (z axis height * scale * speed factor)
    const scaledHeight = modelMetrics.height * (scale / 100);
    
    // Estimate print time in hours: standard print rate is ~12g/hr, plus height travel time
    const printTimeHours = (estimatedWeight / 12) + (scaledHeight * 0.04);
    
    // Electricity charges: 6rs for 1hr, machine efficiency: 8rs per hour
    const electricityCost = printTimeHours * 6;
    const machineEfficiencyCost = printTimeHours * 8;
    const setupFee = 15; // flat packaging charges of ₹15
    
    const subtotal = materialCost + setupFee + electricityCost + machineEfficiencyCost;

    // Bulk Quantity Discount
    let discountPercent = 0;
    if (quantity >= 6 && quantity <= 20) discountPercent = 0.10;
    else if (quantity >= 21 && quantity <= 100) discountPercent = 0.20;
    else if (quantity > 100) discountPercent = 0.30;

    const discountAmount = subtotal * quantity * discountPercent;
    const total = (subtotal * quantity) - discountAmount;

    setCostBreakdown({
      weight: parseFloat(estimatedWeight.toFixed(2)),
      materialCost: Math.round(materialCost),
      printTimeHours: parseFloat(printTimeHours.toFixed(1)),
      electricityCost: Math.round(electricityCost),
      machineEfficiencyCost: Math.round(machineEfficiencyCost),
      setupFee,
      subtotal: Math.round(subtotal),
      discount: Math.round(discountAmount),
      total: Math.round(total)
    });
  }, [modelMetrics, selectedMaterial, infill, quantity, scale]);

  const printQuoteSummaryPDF = (orderId: string, name: string, email: string, phone: string, notes: string) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to generate the PDF quote summary.");
      return;
    }

    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Instant Quote Estimation - Radhe Krishna 3D Printing</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #1a202c;
            margin: 0;
            padding: 40px;
            background: #ffffff;
            line-height: 1.5;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #8b5cf6;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo-container img {
            max-height: 60px;
          }
          .company-info {
            text-align: right;
          }
          .company-info h2 {
            margin: 0 0 5px 0;
            color: #8b5cf6;
            font-size: 1.4rem;
            font-weight: 700;
          }
          .company-info p {
            margin: 2px 0;
            font-size: 0.8rem;
            color: #4a5568;
          }
          .title {
            text-align: center;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            margin: 0 0 30px 0;
            color: #1a202c;
            font-size: 1.4rem;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 12px;
          }
          .details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
          }
          .detail-block h4 {
            margin: 0 0 8px 0;
            color: #64748b;
            text-transform: uppercase;
            font-size: 0.7rem;
            letter-spacing: 0.5px;
          }
          .detail-block p {
            margin: 3px 0;
            font-size: 0.9rem;
            color: #1e293b;
          }
          .detail-block strong {
            color: #0f172a;
          }
          .specs-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .specs-table th {
            background-color: #f1f5f9;
            color: #475569;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 0.7rem;
            letter-spacing: 0.5px;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          .specs-table td {
            padding: 12px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 0.85rem;
            color: #0f172a;
          }
          .mandatory-box {
            background-color: #fef2f2;
            border: 2px solid #ef4444;
            padding: 15px 20px;
            border-radius: 6px;
            margin-bottom: 30px;
            text-align: center;
          }
          .mandatory-box p {
            margin: 0;
            font-size: 0.95rem;
            color: #991b1b;
            font-weight: 700;
            line-height: 1.45;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 0.75rem;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
          }
          @media print {
            body {
              padding: 20px;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-container">
            <img src="${window.location.origin}/assets/images/logo_footer.png" />
          </div>
          <div class="company-info">
            <h2>Radhe Krishna 3D Printing</h2>
            <p>Hyderabad, India</p>
            <p>Phone: +91 9492729809</p>
            <p>Web: www.rk3dprinting.com</p>
          </div>
        </div>

        <h3 class="title">Instant 3D Quotation Summary</h3>

        <div class="details-grid">
          <div class="detail-block">
            <h4>Customer Details</h4>
            <p>Name: <strong>${name}</strong></p>
            <p>Email: <strong>${email}</strong></p>
            <p>Phone: <strong>${phone}</strong></p>
          </div>
          <div class="detail-block" style="text-align: right;">
            <h4>Estimation Details</h4>
            <p>Order ID: <strong>${orderId}</strong></p>
            <p>Date: <strong>${dateStr}</strong></p>
            <p>File Name: <strong>${selectedFile ? selectedFile.name : 'Unknown'}</strong></p>
            <p>Scale Factor: <strong>${scale}%</strong></p>
          </div>
        </div>

        ${notes ? `
        <div style="margin-bottom: 30px; background: #fff; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
          <h4 style="margin: 0 0 8px 0; color: #64748b; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.5px;">Additional Customization Notes</h4>
          <p style="margin: 0; font-size: 0.85rem; line-height: 1.4; white-space: pre-wrap; color: #334155;">${notes}</p>
        </div>
        ` : ''}

        <h4 style="font-size: 1.1rem; color: #0f172a; margin: 0 0 10px 0;">3D Model Specifications</h4>
        <table class="specs-table">
          <thead>
            <tr>
              <th>Metric Description</th>
              <th>Calculated Value</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Bounded Dimensions (W x H x D)</td>
              <td>${modelMetrics ? `${(modelMetrics.width * scale / 100).toFixed(1)} x ${(modelMetrics.height * scale / 100).toFixed(1)} x ${(modelMetrics.depth * scale / 100).toFixed(1)} mm` : ''}</td>
            </tr>
            <tr>
              <td>Volume</td>
              <td>${modelMetrics ? modelMetrics.volume.toFixed(1) : 0} cm³</td>
            </tr>
            <tr>
              <td>Estimated Weight</td>
              <td>${costBreakdown.weight} g</td>
            </tr>
            <tr>
              <td>Estimated Print Time</td>
              <td>${costBreakdown.printTimeHours} hrs</td>
            </tr>
            <tr>
              <td>Material Selected</td>
              <td>${selectedMaterial.name} (PLA)</td>
            </tr>
            <tr>
              <td>Infill Density Selected</td>
              <td>${infill}%</td>
            </tr>
          </tbody>
        </table>

        <h4 style="font-size: 1.1rem; color: #0f172a; margin: 20px 0 10px 0;">Cost Breakdown</h4>
        <table class="specs-table">
          <thead>
            <tr>
              <th>Cost Component</th>
              <th style="text-align: right;">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Material Cost (PLA @ ₹3/g)</td>
              <td style="text-align: right;">₹${costBreakdown.materialCost}</td>
            </tr>
            <tr>
              <td>Electricity Charges (₹6/hr)</td>
              <td style="text-align: right;">₹${costBreakdown.electricityCost}</td>
            </tr>
            <tr>
              <td>Machine Efficiency Overhead (₹8/hr)</td>
              <td style="text-align: right;">₹${costBreakdown.machineEfficiencyCost}</td>
            </tr>
            <tr>
              <td>Packaging Charges</td>
              <td style="text-align: right;">₹${costBreakdown.setupFee}</td>
            </tr>
            ${costBreakdown.discount > 0 ? `
            <tr style="color: #10b981; font-weight: 600;">
              <td>Bulk Quantity Discount (Qty: ${quantity})</td>
              <td style="text-align: right;">-₹${costBreakdown.discount}</td>
            </tr>
            ` : ''}
            <tr style="font-weight: 700; font-size: 1rem; background-color: #f8fafc; border-top: 2px solid #cbd5e1;">
              <td>Estimated Grand Total (${quantity} pcs)</td>
              <td style="text-align: right; color: #8b5cf6; font-size: 1.1rem;">₹${costBreakdown.total}</td>
            </tr>
          </tbody>
        </table>

        <div class="mandatory-box">
          <p>PLS SEND US THE STL FILE ALONG WITH PDF IN WHATSAPP TO COMPLETE YOUR ORDER THIS IS MANDATORY</p>
        </div>

        <div class="footer">
          <p>We will reply soon in whatsapp. This is an instant estimation generated by Radhe Krishna 3D Printing.</p>
          <p>&copy; ${new Date().getFullYear()} Radhe Krishna 3D Printing. All Rights Reserved.</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 600);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim()) {
      alert("Please fill in all required fields (Name, Email, and Phone number).");
      return;
    }

    const orderId = `RK-EST-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 1. Generate & Open PDF
    printQuoteSummaryPDF(orderId, clientName, clientEmail, clientPhone, clientNotes);

    // 2. Save quote order details to Firestore
    const orderData = {
      id: orderId,
      customerName: clientName.trim(),
      customerPhone: clientPhone.trim(),
      customerEmail: clientEmail.trim(),
      customerNotes: clientNotes.trim(),
      estimationDetails: {
        fileName: selectedFile ? selectedFile.name : 'Unknown',
        width: modelMetrics ? parseFloat((modelMetrics.width * scale / 100).toFixed(1)) : 0,
        height: modelMetrics ? parseFloat((modelMetrics.height * scale / 100).toFixed(1)) : 0,
        depth: modelMetrics ? parseFloat((modelMetrics.depth * scale / 100).toFixed(1)) : 0,
        volume: modelMetrics ? parseFloat(modelMetrics.volume.toFixed(1)) : 0,
        weight: costBreakdown.weight,
        printTimeHours: costBreakdown.printTimeHours,
        material: selectedMaterial.name,
        infill: infill,
        scale: scale
      },
      costBreakdown: {
        materialCost: costBreakdown.materialCost,
        electricityCost: costBreakdown.electricityCost,
        machineEfficiencyCost: costBreakdown.machineEfficiencyCost,
        setupFee: costBreakdown.setupFee,
        discount: costBreakdown.discount,
        total: costBreakdown.total
      },
      status: 'pending',
      createdAt: new Date()
    };
    setDoc(doc(db, 'orders', orderId), orderData).catch(err => {
      console.error("Error saving estimation order: ", err);
      alert(`Database Error: Could not save quotation order to Firestore: ${err.message}`);
    });

    // Send email alert via Resend
    const emailHtml = `
      <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #eee; border-radius: 8px;">
        <h2 style="color: #00f0ff; border-bottom: 2px solid #00f0ff; padding-bottom: 10px; margin-top: 0;">New 3D Quote Estimation</h2>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Client Name:</strong> ${clientName.trim()}</p>
        <p><strong>Client Email:</strong> ${clientEmail.trim()}</p>
        <p><strong>Client Phone:</strong> ${clientPhone.trim()}</p>
        <p><strong>Additional Notes:</strong> ${clientNotes.trim() || 'None'}</p>
        
        <h3 style="color: #666; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px;">Model & Print Settings</h3>
        <ul style="padding-left: 20px; line-height: 1.5;">
          <li><strong>File Name:</strong> ${selectedFile ? selectedFile.name : 'Unknown'}</li>
          <li><strong>Dimensions:</strong> ${modelMetrics ? `${(modelMetrics.width * scale / 100).toFixed(1)} x ${(modelMetrics.height * scale / 100).toFixed(1)} x ${(modelMetrics.depth * scale / 100).toFixed(1)} mm` : 'N/A'}</li>
          <li><strong>Volume:</strong> ${modelMetrics ? modelMetrics.volume.toFixed(1) : 0} cc</li>
          <li><strong>Weight:</strong> ${costBreakdown.weight} g</li>
          <li><strong>Print Time:</strong> ${costBreakdown.printTimeHours} hours</li>
          <li><strong>Material:</strong> ${selectedMaterial.name}</li>
          <li><strong>Infill:</strong> ${infill}%</li>
          <li><strong>Scale:</strong> ${scale}%</li>
          <li><strong>Quantity:</strong> ${quantity} pcs</li>
        </ul>
        
        <h3 style="color: #666; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px;">Cost Breakdown</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; line-height: 1.5;">
          <tr>
            <td style="padding: 4px 0;"><strong>Material Cost:</strong></td>
            <td style="text-align: right; padding: 4px 0;">₹${costBreakdown.materialCost}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;"><strong>Electricity Charges:</strong></td>
            <td style="text-align: right; padding: 4px 0;">₹${costBreakdown.electricityCost}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;"><strong>Machine Efficiency Cost:</strong></td>
            <td style="text-align: right; padding: 4px 0;">₹${costBreakdown.machineEfficiencyCost}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0;"><strong>Packaging Charges:</strong></td>
            <td style="text-align: right; padding: 4px 0;">₹${costBreakdown.setupFee}</td>
          </tr>
          ${costBreakdown.discount > 0 ? `
          <tr>
            <td style="padding: 4px 0; color: #ff3b30;"><strong>Discount:</strong></td>
            <td style="text-align: right; padding: 4px 0; color: #ff3b30;">-₹${costBreakdown.discount}</td>
          </tr>` : ''}
          <tr style="border-top: 2px solid #eee; font-size: 1.1rem; font-weight: bold;">
            <td style="padding: 8px 0; color: #00f0ff;">Estimated Grand Total:</td>
            <td style="text-align: right; padding: 8px 0; color: #00f0ff;">₹${costBreakdown.total}</td>
          </tr>
        </table>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 20px;" />
        <p style="font-size: 0.8rem; color: #666; margin-top: 10px;">Submitted via Radhe Krishna Prints price estimation system.</p>
      </div>
    `;

    sendEmail({
      subject: `New 3D Quote Order: ${orderId} (${clientName.trim()})`,
      html: emailHtml
    }).catch(err => console.error("Error trigger email: ", err));

    // 3. Prefilled message redirection
    let waMessage = `*Radhe Krishna 3D Printing - Instant Quotation Summary*\n`;
    waMessage += `*Order ID:* ${orderId}\n`;
    waMessage += `---------------------------------------\n`;
    waMessage += `*Customer:* ${clientName}\n`;
    waMessage += `*Email:* ${clientEmail}\n`;
    waMessage += `*Phone:* ${clientPhone}\n`;
    waMessage += `*File:* ${selectedFile ? selectedFile.name : 'Unknown'}\n`;
    waMessage += `*Dimensions:* ${modelMetrics ? `${(modelMetrics.width * scale / 100).toFixed(1)} x ${(modelMetrics.height * scale / 100).toFixed(1)} x ${(modelMetrics.depth * scale / 100).toFixed(1)} mm` : ''}\n`;
    waMessage += `*Quantity:* ${quantity} pcs\n`;
    waMessage += `*Total Weight:* ${costBreakdown.weight} g\n`;
    waMessage += `*Total Print Time:* ${costBreakdown.printTimeHours} hrs\n`;
    if (clientNotes.trim()) {
      waMessage += `*Additional Notes:* ${clientNotes}\n`;
    }
    waMessage += `---------------------------------------\n`;
    waMessage += `*Material cost:* ₹${costBreakdown.materialCost}\n`;
    waMessage += `*Electricity charges:* ₹${costBreakdown.electricityCost}\n`;
    waMessage += `*Machine efficiency:* ₹${costBreakdown.machineEfficiencyCost}\n`;
    waMessage += `*Packaging charges:* ₹${costBreakdown.setupFee}\n`;
    if (costBreakdown.discount > 0) {
      waMessage += `*Discount:* -₹${costBreakdown.discount}\n`;
    }
    waMessage += `*Estimated Grand Total:* ₹${costBreakdown.total}\n`;
    waMessage += `---------------------------------------\n`;
    waMessage += `Hello, here is my STL print quotation summary. I will attach my STL file alongside this message as requested. Could you please confirm this estimation and print availability?`;

    const whatsappUrl = `https://wa.me/919492729809?text=${encodeURIComponent(waMessage)}`;
    setWhatsappUrl(whatsappUrl);
    
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 800);

    // 4. Complete form submission
    setFormSubmitted(true);
  };

  return (
    <section id="estimation" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Glow */}
      <div className="glow-spot-blue" style={{ top: '20%', left: '40%', opacity: 0.3 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>CALCULATOR</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Instant 3D Price Estimation
        </h2>
        <p>
          Drag and drop your STL files. Our WebGL parser inspects geometry volume, scale, and materials in real-time for immediate estimations.
        </p>
      </div>

      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2.5rem',
          alignItems: 'stretch'
        }}
      >
        {/* Left Side: Upload Zone / 3D Viewer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minHeight: '400px' }}>
          {!selectedFile ? (
            <div 
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className="dropzone"
              style={{
                flexGrow: 1,
                border: dragActive ? '2px dashed var(--accent-cyan)' : '2px dashed rgba(255,255,255,0.1)',
                background: dragActive ? 'rgba(0, 240, 255, 0.05)' : 'rgba(255,255,255,0.01)'
              }}
            >
              <div 
                style={{ 
                  padding: '1.25rem', 
                  borderRadius: '50%', 
                  background: 'rgba(0, 240, 255, 0.05)', 
                  color: 'var(--accent-cyan)',
                  marginBottom: '1.5rem',
                  boxShadow: '0 0 20px rgba(0, 240, 255, 0.1)'
                }}
              >
                <UploadCloud size={40} className="animate-float" />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Drag & Drop STL File</h3>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>or browse from your system storage</p>
              
              <label className="btn-glow" style={{ cursor: 'pointer', padding: '0.7rem 1.5rem', fontSize: '0.9rem' }}>
                Select 3D File
                <input 
                  type="file" 
                  accept=".stl" 
                  style={{ display: 'none' }} 
                  onChange={handleFileChange}
                />
              </label>
              <span style={{ fontSize: '0.75rem', marginTop: '1.5rem', color: 'rgba(255,255,255,0.3)' }}>
                Maximum size limit: 50MB. Format: Binary or ASCII .stl
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
              <div style={{ flexGrow: 1, position: 'relative', minHeight: '350px' }}>
                <ThreeViewer file={selectedFile} onModelLoaded={handleModelLoaded} />
                <button
                  onClick={() => { setSelectedFile(null); setModelMetrics(null); }}
                  className="btn-glow-outline"
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    padding: '0.4rem 0.9rem',
                    fontSize: '0.75rem',
                    backgroundColor: 'rgba(10, 10, 20, 0.8)',
                    zIndex: 10
                  }}
                >
                  Change File
                </button>
              </div>

              {/* Uploaded File Meta Data */}
              <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ padding: '0.6rem', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-purple)' }}>
                  <FileCode size={24} />
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'white', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {selectedFile.name}
                  </p>
                  <p style={{ fontSize: '0.8rem' }}>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Parameters & Estimation Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Settings Section */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Sliders size={20} style={{ color: 'var(--accent-cyan)' }} />
              <h3 style={{ fontSize: '1.3rem' }}>Parameters</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Material Dropdown */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>MATERIAL</label>
                <select
                  value={selectedMaterial.name}
                  onChange={(e) => {
                    const mat = MATERIALS.find(m => m.name === e.target.value);
                    if (mat) setSelectedMaterial(mat);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-light)',
                    color: 'white',
                    fontSize: '0.9rem',
                    cursor: 'pointer'
                  }}
                >
                  {MATERIALS.map((m) => (
                    <option key={m.name} value={m.name} style={{ backgroundColor: '#0a0a14', color: 'white' }}>
                      {m.name} ({m.type}) - ₹{m.costPerGram}/g
                    </option>
                  ))}
                </select>
                <span style={{ display: 'block', fontSize: '0.75rem', marginTop: '0.4rem', color: 'var(--text-muted)' }}>
                  {selectedMaterial.description}
                </span>
              </div>

              {/* Infill Density Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <span>INFILL DENSITY</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>
                    {infill}%
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={infill}
                  onChange={(e) => setInfill(parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: 'var(--accent-cyan)',
                    cursor: 'pointer'
                  }}
                />
              </div>

              {/* Bounding Scale Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <span>PRINT SCALE</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{scale}%</span>
                </div>
                {(() => {
                  const maxAllowableScale = modelMetrics
                    ? Math.floor((180 / Math.max(modelMetrics.width, modelMetrics.height, modelMetrics.depth)) * 100)
                    : 200;
                  const sliderMin = modelMetrics && Math.max(modelMetrics.width, modelMetrics.height, modelMetrics.depth) > 180
                    ? Math.max(5, Math.floor(maxAllowableScale / 4))
                    : 50;
                  const sliderMax = Math.max(sliderMin + 10, Math.min(200, maxAllowableScale));

                  return (
                    <>
                      <input
                        type="range"
                        min={sliderMin}
                        max={sliderMax}
                        step="5"
                        value={Math.min(scale, sliderMax)}
                        onChange={(e) => setScale(parseInt(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
                      />
                      {modelMetrics && (
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.3rem', lineHeight: '1.3' }}>
                          * Max machine scale limit is 18 cm (180 mm). Max scale for this model: {maxAllowableScale}%.
                        </p>
                      )}
                    </>
                  );
                })()}
              </div>

              {/* Quantity */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <span>QUANTITY</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{quantity} pcs</span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{
                    width: '100%',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-light)',
                    color: 'white',
                    fontSize: '0.9rem'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Quotation Estimate Summary Card */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '2rem', 
              border: modelMetrics ? '1px solid var(--border-neon)' : '1px solid var(--border-light)',
              boxShadow: modelMetrics ? '0 10px 30px rgba(0, 240, 255, 0.05)' : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Layers size={20} style={{ color: 'var(--accent-purple)' }} />
              <h3 style={{ fontSize: '1.3rem' }}>Calculation Results</h3>
            </div>

            {modelMetrics ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {/* Dimensions */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem', textAlign: 'center' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>WIDTH</span>
                    <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'white' }}>{(modelMetrics.width * scale / 100).toFixed(1)} mm</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>HEIGHT</span>
                    <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'white' }}>{(modelMetrics.height * scale / 100).toFixed(1)} mm</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>DEPTH</span>
                    <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'white' }}>{(modelMetrics.depth * scale / 100).toFixed(1)} mm</p>
                  </div>
                </div>

                {/* Estimate weight and details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Volume</span>
                    <span>{modelMetrics.volume.toFixed(1)} cm³</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Est. Total Weight</span>
                    <span style={{ color: 'white', fontWeight: 600 }}>{costBreakdown.weight} g</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Estimated Print Time</span>
                    <span style={{ color: 'white' }}>{costBreakdown.printTimeHours} hrs</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed rgba(255,255,255,0.05)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Material Cost (PLA @ ₹3/g)</span>
                    <span>₹{costBreakdown.materialCost}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Electricity (₹6/hr)</span>
                    <span>₹{costBreakdown.electricityCost}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Machine Efficiency (₹8/hr)</span>
                    <span>₹{costBreakdown.machineEfficiencyCost}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Packaging Charges</span>
                    <span>₹{costBreakdown.setupFee}</span>
                  </div>
                  {costBreakdown.discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                      <span>Bulk Discount Applied</span>
                      <span>-₹{costBreakdown.discount}</span>
                    </div>
                  )}
                </div>

                {/* Total Price */}
                <div 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    borderTop: '1px solid var(--border-light)', 
                    paddingTop: '1.25rem',
                    marginTop: '0.5rem'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>ESTIMATED TOTAL</span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Inc. taxes & support check</p>
                  </div>
                  <h4 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--accent-cyan)', textShadow: '0 0 10px rgba(0, 240, 255, 0.2)' }}>
                    ₹{costBreakdown.total}
                  </h4>
                </div>

                <button 
                  onClick={() => setShowSubmitModal(true)}
                  className="btn-glow" 
                  style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
                >
                  Submit Order Details
                  <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', textAlign: 'center', gap: '0.75rem' }}>
                <p style={{ fontSize: '0.95rem' }}>No 3D Model Loaded</p>
                <p style={{ fontSize: '0.8rem', maxWidth: '240px' }}>Upload an STL model to calculate specifications and receive immediate cost breakdown.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quote Submission Modal */}
      {showSubmitModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(5, 5, 12, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
        >
          <div 
            className="glass-panel"
            style={{
              maxWidth: '500px',
              width: '100%',
              padding: '2.5rem',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              border: '1px solid rgba(0, 240, 255, 0.2)'
            }}
          >
            <h3 style={{ fontSize: '1.6rem', marginBottom: '0.5rem', fontWeight: 700 }}>Request Formal Quote</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              We will verify your file's wall thickness and support constraints, and send a final invoice.
            </p>

            {/* Prominent Warning Note */}
            <div 
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                borderLeft: '4px solid #ef4444',
                padding: '0.75rem 1rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                color: '#fca5a5',
                lineHeight: '1.4',
                marginBottom: '1.5rem',
                fontWeight: 600
              }}
            >
              ⚠️ PLS SEND US THE STL FILE ALONG WITH PDF IN WHATSAPP TO COMPLETE YOUR ORDER THIS IS MANDATORY
            </div>

            {formSubmitted ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 0', gap: '1rem', textAlign: 'center' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                  <Check size={32} />
                </div>
                <h4 style={{ fontSize: '1.25rem', color: '#10b981', fontWeight: 600 }}>Quotation PDF Generated!</h4>
                <p style={{ fontSize: '0.85rem' }}>Your printing estimate has been generated in a printable PDF, and redirected to WhatsApp.</p>
                <div style={{ backgroundColor: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '0.85rem 1rem', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--accent-cyan)', lineHeight: '1.4', marginBottom: '1rem' }}>
                  <strong>Important:</strong> Please attach the downloaded PDF summary and your 3D STL file inside our WhatsApp chat window to finalize your order request!
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setFormSubmitted(false);
                    setShowSubmitModal(false);
                    setSelectedFile(null);
                    setModelMetrics(null);
                    setClientName('');
                    setClientEmail('');
                    setClientPhone('');
                    setClientNotes('');
                  }}
                  className="btn-glow"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'center',
                    textDecoration: 'none',
                    color: 'white',
                    backgroundColor: '#25D366',
                    border: 'none',
                    marginTop: '1.25rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  Click here to complete order
                </a>
                <p style={{ fontSize: '0.72rem', color: '#ff5b5b', marginTop: '0.4rem', fontWeight: 600, lineHeight: '1.3' }}>
                  Pressing this button is mandatory for order completion. This will redirect to WhatsApp.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuote} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>FULL NAME</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', color: 'white' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', color: 'white' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>PHONE NUMBER</label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', color: 'white' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>ADDITIONAL NOTES</label>
                  <textarea
                    rows={3}
                    placeholder="E.g., custom threads, colors, infill patterns..."
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', color: 'white', resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={() => setShowSubmitModal(false)}
                    className="btn-glow-outline"
                    style={{ justifyContent: 'center' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-glow"
                    style={{ justifyContent: 'center' }}
                  >
                    Submit Quotation
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, Heart, X, Check, Trash2, Plus, Minus, Send, PhoneCall } from 'lucide-react';
import { db } from '../firebase';
import { collection, onSnapshot, doc, setDoc } from 'firebase/firestore';
import { sendEmail } from '../utils/email';

const parsePrice = (priceVal: string | number): number => {
  if (typeof priceVal === 'number') return priceVal;
  const match = priceVal.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

export const getProductImageUrl = (image: string) => {
  if (!image) return '';
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }
  return `/assets/images/${image}`;
};

export const getProductImagePdfUrl = (image: string) => {
  if (!image) return '';
  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }
  return `${window.location.origin}/assets/images/${image}`;
};

interface Product {
  id: number | string;
  title: string;
  category: string;
  image: string;
  description: string;
  price: string;
  height: string;
  specs: {
    material: string;
    dimensions: string;
    weight: string;
    leadTime: string;
  };
}

interface CartItem {
  product: Product;
  quantity: number;
}

export const STATIC_PRODUCTS: Omit<Product, 'id'>[] = [
  {
    title: "Good luck Ganapathi",
    category: "Spiritual",
    image: "1_ganapati.png",
    description: "An elegant, highly detailed 3D-printed Lord Ganapathi idol. Ideal for home decor, spiritual mandir placement, and gifting for good fortune.",
    price: "129rs",
    height: "10cm",
    specs: {
      material: "Silk PLA / Matte PLA",
      dimensions: "80 x 65 x 100 mm",
      weight: "150 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Lord Venkateshwara swami",
    category: "Spiritual",
    image: "14_venky.png",
    description: "An intricate 3D icon of Lord Venkateshwara (Tirupati Balaji) showing complete traditional armor, crown, and weapons.",
    price: "399rs",
    height: "17cm",
    specs: {
      material: "Premium Gold Silk PLA",
      dimensions: "115 x 75 x 170 mm",
      weight: "190 g",
      leadTime: "3 Days"
    }
  },
  {
    title: "Lord Shiva with cow",
    category: "Spiritual",
    image: "4_shiva.png",
    description: "A majestic rendering of Lord Shiva seated beside a sacred cow, showcasing detailed drapery and iconographical elements.",
    price: "549rs",
    height: "17cm",
    specs: {
      material: "Bronze Silk PLA",
      dimensions: "140 x 120 x 170 mm",
      weight: "210 g",
      leadTime: "3 Days"
    }
  },
  {
    title: "Name customized keychains",
    category: "Customized & Lamps",
    image: "16_keychain.png",
    description: "Fully personalized keychains with custom 3D-extruded names and graphics. Excellent lightweight branding or personal gift items.",
    price: "60rs",
    height: "6cm to 10cm",
    specs: {
      material: "Tough PETG / PLA+",
      dimensions: "60-100 x 20 x 5 mm",
      weight: "10 g",
      leadTime: "1 Day"
    }
  },
  {
    title: "Stylish fish sculpture",
    category: "Art & Decor",
    image: "2_fish.png",
    description: "A modern, flowing stylized fish sculpture showing hydrodynamic abstract lines. Adds an artistic marine touch to office desks or display shelves.",
    price: "299rs",
    height: "16cm",
    specs: {
      material: "Dual-Tone Silk PLA",
      dimensions: "200 x 70 x 160 mm",
      weight: "110 g",
      leadTime: "1-2 Days"
    }
  },
  {
    title: "Sai Baba of Shirdi",
    category: "Spiritual",
    image: "3_saibaba.png",
    description: "A serene, detailed 3D sculpture of Shirdi Sai Baba in his classic seated posture. Crafted with high-fidelity layers for spiritual environments.",
    price: "289rs",
    height: "16cm",
    specs: {
      material: "Alabaster White Silk PLA",
      dimensions: "115 x 115 x 160 mm",
      weight: "120 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Fish hexa sculpture",
    category: "Art & Decor",
    image: "5_hexafish.png",
    description: "A unique geometric low-poly fish sculpture integrated within a hexagonal lattice. A stunning demonstration of modern digital fabrication art.",
    price: "349rs",
    height: "16cm",
    specs: {
      material: "Matte PLA",
      dimensions: "160 x 160 x 50 mm",
      weight: "95 g",
      leadTime: "1 Day"
    }
  },
  {
    title: "Divine baby Krishna",
    category: "Spiritual",
    image: "6_divinekrishna.png",
    description: "Adorable 3D sculpture of baby Krishna with his butter pot, capturing playful spiritual innocence in a glowing matte finish.",
    price: "89rs",
    height: "9cm",
    specs: {
      material: "Premium Matte PLA",
      dimensions: "75 x 75 x 90 mm",
      weight: "140 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Indian elephants (Small - 2pcs)",
    category: "Art & Decor",
    image: "7_elephants.png",
    description: "A set of detailed traditional Indian elephants adorned with ceremonial details. Small size set of 2 pieces.",
    price: "329rs",
    height: "11cm",
    specs: {
      material: "Copper Silk PLA",
      dimensions: "160 x 80 x 110 mm",
      weight: "180 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Indian elephants (Big - 2pcs)",
    category: "Art & Decor",
    image: "7_elephants.png",
    description: "A set of detailed traditional Indian elephants adorned with ceremonial details. Big size set of 2 pieces.",
    price: "419rs",
    height: "16cm",
    specs: {
      material: "Copper Silk PLA",
      dimensions: "230 x 115 x 160 mm",
      weight: "280 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Goddess Mahalaxmi (Small)",
    category: "Spiritual",
    image: "8_lakshmi.png",
    description: "Goddess Mahalaxmi seated on a lotus flower, holding lotus buds, symbolizing wealth, prosperity, and spiritual purity.",
    price: "59rs",
    height: "8cm",
    specs: {
      material: "Gold Silk PLA",
      dimensions: "60 x 60 x 80 mm",
      weight: "160 g",
      leadTime: "2-3 Days"
    }
  },
  {
    title: "Indian cow and calf",
    category: "Art & Decor",
    image: "9_cowcalf.png",
    description: "A beautiful sculpture representing the sacred bond between an Indian Kamadhenu cow and her calf. A peaceful addition to any living space.",
    price: "599rs",
    height: "15cm",
    specs: {
      material: "Ivory White Matte PLA",
      dimensions: "180 x 120 x 150 mm",
      weight: "175 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Radha Krishna",
    category: "Spiritual",
    image: "10_radhakrishna.png",
    description: "The divine couple Radha and Krishna standing in union under a tree, representing eternal love and absolute spiritual devotion.",
    price: "300rs",
    height: "12cm",
    specs: {
      material: "Bronze Silk PLA",
      dimensions: "80 x 70 x 120 mm",
      weight: "230 g",
      leadTime: "3 Days"
    }
  },
  {
    title: "Little Krishna",
    category: "Spiritual",
    image: "11_littlekrishna.png",
    description: "A detailed 3D miniature of young Krishna holding his flute, featuring intricate dress ornaments and a calm, smiling expression.",
    price: "349rs",
    height: "15cm",
    specs: {
      material: "High-Detail Silk PLA",
      dimensions: "100 x 90 x 155 mm",
      weight: "95 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Shreenathji",
    category: "Spiritual",
    image: "12_sreenathji.png",
    description: "A highly detailed 3D representation of Shreenathji in his traditional posture with his left arm raised. Beautifully optimized for wall or table placement.",
    price: "269rs",
    height: "16cm",
    specs: {
      material: "Sandalwood Silk PLA",
      dimensions: "120 x 40 x 160 mm",
      weight: "165 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Laughing Buddha",
    category: "Spiritual",
    image: "13_budha.png",
    description: "The traditional Laughing Buddha figure holding gold ingots, symbolizing wealth, happiness, and ultimate spiritual abundance.",
    price: "249rs",
    height: "12cm",
    specs: {
      material: "Jade Finish PLA",
      dimensions: "120 x 110 x 120 mm",
      weight: "135 g",
      leadTime: "1-2 Days"
    }
  },
  {
    title: "Mahakal",
    category: "Spiritual",
    image: "15_mahakal.png",
    description: "A powerful, stylized design of Mahakal Lord Shiva. Captures the intense and supreme meditative expression of Shiva.",
    price: "349rs",
    height: "16cm",
    specs: {
      material: "Charcoal Grey Matte PLA",
      dimensions: "135 x 100 x 160 mm",
      weight: "185 g",
      leadTime: "2 Days"
    }
  },
  {
    title: "Lithopane lamps",
    category: "Customized & Lamps",
    image: "17_lithopane.png",
    description: "A stunning 3D-printed photo lamp that reveals a highly detailed photo when lit from behind. The perfect personalized photo gift.",
    price: "149rs",
    height: "12cm",
    specs: {
      material: "High-Opacity White PLA",
      dimensions: "95 x 95 x 120 mm",
      weight: "280 g",
      leadTime: "3 Days"
    }
  },
  {
    title: "Aesthetic lamps mini",
    category: "Customized & Lamps",
    image: "18_lamp.png",
    description: "A mini geometric accent lamp designed with complex computational patterns, projecting beautiful light shadows on walls.",
    price: "129rs",
    height: "10-11cm",
    specs: {
      material: "Translucent PETG & LED",
      dimensions: "90 x 90 x 105 mm",
      weight: "150 g",
      leadTime: "2 Days"
    }
  }
];

export const Store: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(() => {
    return STATIC_PRODUCTS.map((p, idx) => ({
      id: `static-${idx}`,
      title: p.title,
      category: p.category,
      image: p.image,
      description: p.description,
      price: p.price,
      height: p.height,
      specs: p.specs
    }));
  });
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addedProductId, setAddedProductId] = useState<number | string | null>(null);
  const [favorites, setFavorites] = useState<(number | string)[]>([]);
  
  // Inquiry Form state
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    phone: '',
    address: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');

  // Firestore Sync & Auto Seeding
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (snapshot.empty) {
        // Fall back to showing static products locally (customers are read-only and cannot write to seed)
        const list: Product[] = STATIC_PRODUCTS.map((p, idx) => ({
          id: `static-${idx}`,
          title: p.title,
          category: p.category,
          image: p.image,
          description: p.description,
          price: p.price,
          height: p.height,
          specs: p.specs
        }));
        setProducts(list);
      } else {
        const list: Product[] = [];
        snapshot.forEach(doc => {
          const data = doc.data();
          list.push({
            id: doc.id,
            title: data.name || data.title || '',
            category: data.category || 'Store',
            image: data.image || '',
            description: data.description || '',
            price: typeof data.price === 'number' ? `${data.price}rs` : data.price,
            height: data.height || '',
            specs: data.specs || {
              material: "PLA",
              dimensions: "Not specified",
              weight: "Not specified",
              leadTime: "2-3 Days"
            }
          });
        });
        setProducts(list);
      }
    }, (error) => {
      console.warn("Firestore products read failed, falling back to static product catalog:", error);
      const list: Product[] = STATIC_PRODUCTS.map((p, idx) => ({
        id: `static-${idx}`,
        title: p.title,
        category: p.category,
        image: p.image,
        description: p.description,
        price: p.price,
        height: p.height,
        specs: p.specs
      }));
      setProducts(list);
    });

    return () => unsubscribe();
  }, []);

  const categories = ['All', 'Spiritual', 'Art & Decor', 'Customized & Lamps'];


  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => {
      return acc + (parsePrice(item.product.price) * item.quantity);
    }, 0);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setAddedProductId(product.id);
    setTimeout(() => {
      setAddedProductId(null);
    }, 1500);
  };

  const handleBuyNow = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev;
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
    setSelectedProduct(null);
  };

  const updateCartQuantity = (productId: number | string, amount: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + amount;
          return { ...item, quantity: newQty < 1 ? 1 : newQty };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId: number | string) => {
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleFavorite = (e: React.MouseEvent, productId: number | string) => {
    e.stopPropagation();
    if (favorites.includes(productId)) {
      setFavorites(prev => prev.filter(id => id !== productId));
    } else {
      setFavorites(prev => [...prev, productId]);
    }
  };

  const printOrderSummaryPDF = (orderId: string, name: string, phone: string, address: string, notes: string, items: CartItem[], isWhatsAppOrder: boolean) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to generate the PDF order summary.");
      return;
    }

    const itemsHtml = items.map((item, index) => {
      const itemPrice = parsePrice(item.product.price);
      const itemTotal = itemPrice * item.quantity;
      return `
        <tr>
          <td style="text-align: center; padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 0.85rem;">${index + 1}</td>
          <td style="text-align: center; padding: 12px; border-bottom: 1px solid #e2e8f0;">
            <img src="${getProductImagePdfUrl(item.product.image)}" style="max-height: 55px; max-width: 55px; object-fit: contain;" />
          </td>
          <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 0.85rem; color: #0f172a;">
            ${item.product.title}
            <div style="font-size: 0.75rem; color: #64748b; font-weight: normal; margin-top: 4px;">Height: ${item.product.height}</div>
          </td>
          <td style="text-align: center; padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 0.85rem;">${item.product.price}</td>
          <td style="text-align: center; padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 0.85rem;">${item.quantity}</td>
          <td style="text-align: right; padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: 700; font-size: 0.85rem; color: #8b5cf6;">${itemTotal}rs</td>
        </tr>
      `;
    }).join('');

    const subtotal = items.reduce((acc, item) => acc + (parsePrice(item.product.price) * item.quantity), 0);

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
        <title>Order Summary - Radhe Krishna 3D Printing</title>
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
          .table-container {
            margin-bottom: 30px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #f1f5f9;
            color: #475569;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 0.7rem;
            letter-spacing: 0.5px;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
          }
          .note-box {
            background-color: #fffbeb;
            border-left: 4px solid #f59e0b;
            padding: 15px 20px;
            border-radius: 4px;
            margin-bottom: 30px;
          }
          .note-box p {
            margin: 0;
            font-size: 0.9rem;
            color: #b45309;
            font-weight: 600;
            line-height: 1.4;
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

        <h3 class="title">${isWhatsAppOrder ? 'Order' : 'Enquiry'} Summary</h3>

        <div class="details-grid">
          <div class="detail-block">
            <h4>Customer Details</h4>
            <p>Name: <strong>${name}</strong></p>
            <p>Phone: <strong>${phone}</strong></p>
            <p>Address: <strong>${address}</strong></p>
          </div>
          <div class="detail-block" style="text-align: right;">
            <h4>Document Details</h4>
            <p>Order ID: <strong>${orderId}</strong></p>
            <p>Date: <strong>${dateStr}</strong></p>
            <p>Status: <strong>Under Construction Order</strong></p>
          </div>
        </div>

        ${notes ? `
        <div style="margin-bottom: 30px; background: #fff; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
          <h4 style="margin: 0 0 8px 0; color: #64748b; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.5px;">Customization Details / Notes</h4>
          <p style="margin: 0; font-size: 0.85rem; line-height: 1.4; white-space: pre-wrap; color: #334155;">${notes}</p>
        </div>
        ` : ''}

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th style="width: 8%;">Sl No.</th>
                <th style="width: 15%;">Product Image</th>
                <th style="text-align: left;">Product Name</th>
                <th style="width: 15%;">Unit Price</th>
                <th style="width: 12%;">Quantity</th>
                <th style="width: 15%; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td colspan="4" style="border-top: 2px solid #cbd5e1; padding: 12px; text-align: right; font-weight: 600; color: #475569; font-size: 0.85rem;">Estimated Subtotal:</td>
                <td colspan="2" style="border-top: 2px solid #cbd5e1; padding: 12px; text-align: right; font-weight: 700; color: #8b5cf6; font-size: 1rem;">${subtotal}rs</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="note-box">
          <p>We will reply soon in whatsapp,Please send this PDF to us on WhatsApp for your convenience to complete the order.</p>
        </div>

        <div class="footer">
          <p>This is a systematically generated order summary from Radhe Krishna 3D Printing.</p>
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

  const processCheckout = (isWhatsAppOrder: boolean) => {
    if (!inquiryForm.name.trim() || !inquiryForm.phone.trim() || !inquiryForm.address.trim()) {
      alert("Please fill in all required fields (Name, Address, and Contact No.).");
      return;
    }

    const orderId = `RK-ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    // 1. Generate & Open PDF
    printOrderSummaryPDF(
      orderId,
      inquiryForm.name,
      inquiryForm.phone,
      inquiryForm.address,
      inquiryForm.notes,
      cartItems,
      isWhatsAppOrder
    );

    // 2. Save order to Firestore
    const orderData = {
      id: orderId,
      customerName: inquiryForm.name,
      customerPhone: inquiryForm.phone,
      customerAddress: inquiryForm.address,
      customerNotes: inquiryForm.notes,
      items: cartItems.map(item => ({
        id: item.product.id,
        name: item.product.title,
        price: parsePrice(item.product.price),
        quantity: item.quantity
      })),
      costBreakdown: {
        total: calculateSubtotal()
      },
      status: 'pending',
      createdAt: new Date()
    };
    setDoc(doc(db, 'orders', orderId), orderData).catch(err => {
      console.error("Error saving order to Firestore: ", err);
      alert(`Database Error: Could not save order to Firestore: ${err.message}`);
    });

    // Send email alert via Resend
    const emailHtml = `
      <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; border: 1px solid #eee; border-radius: 8px;">
        <h2 style="color: #00f0ff; border-bottom: 2px solid #00f0ff; padding-bottom: 10px; margin-top: 0;">New Catalog Order</h2>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Customer Name:</strong> ${inquiryForm.name.trim()}</p>
        <p><strong>Customer Phone:</strong> ${inquiryForm.phone.trim()}</p>
        <p><strong>Customer Address:</strong> ${inquiryForm.address.trim()}</p>
        <p><strong>Customization Notes:</strong> ${inquiryForm.notes.trim() || 'None'}</p>
        
        <h3 style="color: #666; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px;">Ordered Items</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; line-height: 1.5;">
          <thead>
            <tr style="border-bottom: 1px solid #eee; text-align: left;">
              <th style="padding: 6px 0;">Item Name</th>
              <th style="padding: 6px 0; text-align: center;">Qty</th>
              <th style="padding: 6px 0; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${cartItems.map(item => {
              const itemPrice = parsePrice(item.product.price);
              const itemTotal = itemPrice * item.quantity;
              return `
                <tr style="border-bottom: 1px solid #f9f9f9;">
                  <td style="padding: 6px 0;">${item.product.title} (Height: ${item.product.height || 'N/A'})</td>
                  <td style="padding: 6px 0; text-align: center;">${item.quantity}</td>
                  <td style="padding: 6px 0; text-align: right;">₹${itemTotal}</td>
                </tr>
              `;
            }).join('')}
            <tr style="border-top: 2px solid #eee; font-size: 1.1rem; font-weight: bold;">
              <td style="padding: 8px 0; color: #00f0ff;" colspan="2">Total Order Value:</td>
              <td style="text-align: right; padding: 8px 0; color: #00f0ff;">₹${calculateSubtotal()}</td>
            </tr>
          </tbody>
        </table>
        <hr style="border: 0; border-top: 1px solid #eee; margin-top: 20px;" />
        <p style="font-size: 0.8rem; color: #666; margin-top: 10px;">Submitted via Radhe Krishna Prints Catalog Store.</p>
      </div>
    `;

    sendEmail({
      subject: `New Catalog Order: ${orderId} (${inquiryForm.name.trim()})`,
      html: emailHtml
    }).catch(err => console.error("Error trigger email: ", err));

    // 3. Prefilled message redirection with detailed copy of order details
    const messageWord = isWhatsAppOrder ? 'order' : 'enquiry';
    
    let waMessage = `*Radhe Krishna 3D Printing - ${isWhatsAppOrder ? 'Order' : 'Enquiry'} Summary*\n`;
    waMessage += `*Order ID:* ${orderId}\n`;
    waMessage += `---------------------------------------\n`;
    waMessage += `*Customer:* ${inquiryForm.name}\n`;
    waMessage += `*Phone:* ${inquiryForm.phone}\n`;
    waMessage += `*Address:* ${inquiryForm.address}\n`;
    if (inquiryForm.notes.trim()) {
      waMessage += `*Customizations:* ${inquiryForm.notes}\n`;
    }
    waMessage += `---------------------------------------\n`;
    waMessage += `*Items List:*\n`;
    cartItems.forEach((item, index) => {
      const itemPrice = parsePrice(item.product.price);
      const itemTotal = itemPrice * item.quantity;
      waMessage += `${index + 1}. *${item.product.title}* (Qty: ${item.quantity}, Height: ${item.product.height}) - ${item.product.price} each [Total: ${itemTotal}rs]\n`;
    });
    waMessage += `---------------------------------------\n`;
    waMessage += `*Estimated Subtotal:* ${calculateSubtotal()}rs\n`;
    waMessage += `---------------------------------------\n`;
    waMessage += `Hello, here is my ${messageWord} summary. Could you please let me know the expected pricing and delivery timeline for these items?`;

    const whatsappUrl = `https://wa.me/919492729809?text=${encodeURIComponent(waMessage)}`;
    setWhatsappUrl(whatsappUrl);
    
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 800);

    // 3. Clear cart and show success state
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setCartItems([]);
      setInquiryForm({ name: '', phone: '', address: '', notes: '' });
    }, 1200);
  };

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getGlowColor = (category: string) => {
    switch (category) {
      case 'Spiritual':
        return 'radial-gradient(circle, rgba(255, 191, 0, 0.28) 0%, rgba(255, 120, 0, 0.08) 55%, transparent 70%)';
      case 'Art & Decor':
        return 'radial-gradient(circle, rgba(0, 240, 255, 0.24) 0%, rgba(0, 102, 255, 0.06) 55%, transparent 70%)';
      case 'Customized & Lamps':
        return 'radial-gradient(circle, rgba(139, 92, 246, 0.28) 0%, rgba(236, 72, 153, 0.08) 55%, transparent 70%)';
      default:
        return 'radial-gradient(circle, rgba(0, 240, 255, 0.2) 0%, transparent 70%)';
    }
  };

  return (
    <section id="store" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Gradient Blob */}
      <div className="glow-spot-blue" style={{ top: '10%', right: '25%', opacity: 0.2 }} />

      {/* Header with Cart Count */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem' }}>
        <div>
          <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>ONLINE CATALOGUE</span>
          <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem' }} className="text-gradient">
            Explore 3D Printed Products
          </h2>
        </div>

        {/* Floating Cart Indicator */}
        <div 
          onClick={() => setIsCartOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.6rem 1.25rem',
            borderRadius: '25px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--border-light)',
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
          className="glass-panel"
        >
          <div style={{ position: 'relative' }}>
            <ShoppingCart size={20} style={{ color: 'var(--accent-cyan)' }} />
            {cartCount > 0 && (
              <span 
                style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'var(--accent-purple)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '16px',
                  height: '16px',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 6px var(--accent-purple)'
                }}
              >
                {cartCount}
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Inquiry Cart ({cartCount})</span>
        </div>
      </div>

      {/* Filtering and Search Controls Row */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          gap: '1.5rem',
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '1.5rem'
        }}
      >
        {/* Category Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.5rem 1.2rem',
                borderRadius: '20px',
                border: '1px solid',
                borderColor: selectedCategory === cat ? 'var(--accent-cyan)' : 'var(--border-light)',
                backgroundColor: selectedCategory === cat ? 'rgba(0, 240, 255, 0.05)' : 'transparent',
                color: selectedCategory === cat ? 'var(--accent-cyan)' : 'var(--text-muted)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
              className="category-tab"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Box */}
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            padding: '0.6rem 1rem',
            borderRadius: '20px',
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-light)',
            width: '280px'
          }}
        >
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '0.85rem',
              width: '100%'
            }}
          />
        </div>
      </div>

      {/* Products Flex Grid */}
      <div 
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '2rem'
        }}
      >
        {filteredProducts.map((product) => {
          const isFavorited = favorites.includes(product.id);
          const isAdded = addedProductId === product.id;
          return (
            <div
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className="glass-panel product-card"
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid var(--border-light)',
                position: 'relative',
                flex: '0 1 290px',
                width: '100%',
                maxWidth: '290px'
              }}
            >
              {/* Product Visual Container */}
              <div 
                style={{
                  height: '240px',
                  backgroundColor: 'rgba(5, 5, 12, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderBottom: '1px solid var(--border-light)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                className="product-image-container"
              >
                {/* Floating Wishlist Icon */}
                <button
                  onClick={(e) => handleFavorite(e, product.id)}
                  style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: 'rgba(10, 10, 20, 0.7)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isFavorited ? '#ef4444' : 'rgba(255,255,255,0.6)',
                    cursor: 'pointer',
                    zIndex: 5,
                    transition: 'var(--transition-fast)'
                  }}
                  className="wishlist-btn"
                >
                  <Heart size={18} fill={isFavorited ? '#ef4444' : 'none'} />
                </button>

                {/* Product Backglow */}
                <div 
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '180px',
                    height: '180px',
                    background: getGlowColor(product.category),
                    filter: 'blur(16px)',
                    zIndex: 1,
                    borderRadius: '50%',
                    pointerEvents: 'none',
                    transition: 'transform 0.5s ease, opacity 0.5s ease',
                    opacity: 0.7
                  }}
                  className="product-glow"
                />

                <img 
                  src={getProductImageUrl(product.image)} 
                  alt={product.title} 
                  style={{ 
                    position: 'relative',
                    zIndex: 2,
                    maxHeight: '85%',
                    maxWidth: '85%',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 10px rgba(255, 255, 255, 0.05))',
                    transition: 'transform 0.4s ease-out'
                  }} 
                  className="product-image-file"
                />
              </div>

              {/* Product Info */}
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flexGrow: 1 }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-purple)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {product.category.toUpperCase()}
                </span>
                
                <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{product.title}</h3>
                
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flexGrow: 1, lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {product.description}
                </p>

                {/* Price and Height info row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Height: <strong style={{ color: 'white' }}>{product.height}</strong></span>
                  <span style={{ fontWeight: 700, color: 'var(--accent-cyan)', fontSize: '1rem' }}>{product.price}</span>
                </div>

                {/* Bottom Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>{product.category}</span>
                  
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      onClick={(e) => handleAddToCart(e, product)}
                      className={isAdded ? 'btn-glow' : 'btn-glow-outline'}
                      style={{
                        padding: '0.4rem 0.75rem',
                        fontSize: '0.75rem',
                        background: isAdded ? 'linear-gradient(135deg, #10b981, #059669)' : '',
                        border: isAdded ? 'none' : '',
                        gap: '0.25rem'
                      }}
                    >
                      {isAdded ? (
                        <>
                          <Check size={12} /> Added
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={12} /> Add
                        </>
                      )}
                    </button>
                    <button
                      onClick={(e) => handleBuyNow(e, product)}
                      className="btn-glow"
                      style={{
                        padding: '0.4rem 0.75rem',
                        fontSize: '0.75rem',
                        gap: '0.25rem'
                      }}
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Quick View Modal */}
      {selectedProduct && (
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
          onClick={() => setSelectedProduct(null)}
        >
          <div 
            className="glass-panel"
            style={{
              maxWidth: '750px',
              width: '100%',
              padding: '2.5rem',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              border: '1px solid rgba(0, 240, 255, 0.2)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setSelectedProduct(null)}
              style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-light)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                cursor: 'pointer'
              }}
              className="close-modal-btn"
            >
              <X size={18} />
            </button>

            {/* Split layout */}
            <div 
              style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
                gap: '2.5rem',
                alignItems: 'center'
              }}
            >
              {/* Product Visual */}
              <div 
                style={{ 
                  height: '280px', 
                  backgroundColor: 'rgba(5, 5, 12, 0.5)', 
                  borderRadius: '12px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '1px solid var(--border-light)',
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                {/* Glow backdrop inside modal */}
                <div 
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '220px',
                    height: '220px',
                    background: getGlowColor(selectedProduct.category),
                    filter: 'blur(20px)',
                    zIndex: 1,
                    borderRadius: '50%',
                    pointerEvents: 'none',
                    opacity: 0.8
                  }}
                />
                <img 
                  src={getProductImageUrl(selectedProduct.image)} 
                  alt={selectedProduct.title} 
                  style={{ 
                    position: 'relative',
                    zIndex: 2,
                    maxHeight: '90%',
                    maxWidth: '90%',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.65)) drop-shadow(0 0 15px rgba(255,255,255,0.08))'
                  }} 
                />
              </div>

              {/* Product Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  {selectedProduct.category.toUpperCase()}
                </span>
                
                <h3 style={{ fontSize: '1.8rem', fontWeight: 700 }}>{selectedProduct.title}</h3>
                
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                  {selectedProduct.description}
                </p>

                {/* Specs Box */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', fontSize: '0.8rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Height</span>
                    <p style={{ fontWeight: 600, color: 'white' }}>{selectedProduct.height}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Production Time</span>
                    <p style={{ fontWeight: 600, color: 'white' }}>{selectedProduct.specs.leadTime}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Print Weight</span>
                    <p style={{ fontWeight: 600, color: 'white' }}>{selectedProduct.specs.weight}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Material</span>
                    <p style={{ fontWeight: 600, color: 'white' }}>{selectedProduct.specs.material}</p>
                  </div>
                </div>

                {/* Purchase Area */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px solid var(--border-light)', paddingTop: '1.25rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Price</span>
                    <p style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--accent-cyan)' }}>{selectedProduct.price}</p>
                  </div>
                  
                  <div
                    style={{ display: 'flex', gap: '1rem', width: '100%' }}
                  >
                    <button
                      onClick={(e) => {
                        handleAddToCart(e, selectedProduct);
                        setSelectedProduct(null);
                      }}
                      className="btn-glow-outline"
                      style={{ padding: '0.75rem 2rem', flex: 1, justifyContent: 'center', gap: '0.5rem' }}
                    >
                      <ShoppingCart size={18} /> Add to Cart
                    </button>
                    <button
                      onClick={(e) => handleBuyNow(e, selectedProduct)}
                      className="btn-glow"
                      style={{ padding: '0.75rem 2rem', flex: 1, justifyContent: 'center' }}
                    >
                      Buy Now
                    </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Inquiry Cart Drawer Overlay */}
      {isCartOpen && (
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
            zIndex: 99999,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
          onClick={() => setIsCartOpen(false)}
        >
          <div 
            className="glass-panel cart-drawer-active"
            style={{
              width: '100%',
              maxWidth: '480px',
              height: '100%',
              padding: '2rem 1.75rem',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-10px 0 40px rgba(0,0,0,0.6)',
              borderLeft: '1px solid rgba(0, 240, 255, 0.25)',
              position: 'relative',
              overflowY: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <ShoppingCart size={22} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Inquiry Cart</h3>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Success state */}
            {submitSuccess ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, gap: '1.5rem', textAlign: 'center' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '2px solid #10b981', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: '#10b981', boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)' }}>
                  <Check size={36} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'white', marginBottom: '0.5rem' }}>Summary PDF Generated!</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    Your order details have been systematically compiled into a printable PDF and sent directly to our WhatsApp number.
                  </p>
                  <div style={{ backgroundColor: 'rgba(0, 240, 255, 0.05)', border: '1px solid rgba(0, 240, 255, 0.2)', padding: '0.85rem 1rem', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--accent-cyan)', lineHeight: '1.4', marginBottom: '1.5rem' }}>
                    <strong>Note:</strong> Please drag or attach the downloaded PDF file into our WhatsApp window to complete the official submission!
                  </div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      setSubmitSuccess(false);
                      setIsCartOpen(false);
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
                      marginBottom: '0.5rem'
                    }}
                  >
                    Click here to complete order
                  </a>
                  <p style={{ fontSize: '0.72rem', color: '#ff5b5b', marginTop: '0.4rem', fontWeight: 600, lineHeight: '1.3' }}>
                    Pressing this button is mandatory for order completion. This will redirect to WhatsApp.
                  </p>
                </div>
              </div>
            ) : cartItems.length === 0 ? (
              /* Empty Cart state */
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1, gap: '1rem', color: 'var(--text-muted)', padding: '2rem 1rem', textAlign: 'center' }}>
                <ShoppingCart size={48} style={{ opacity: 0.2 }} />
                <p style={{ fontSize: '0.9rem' }}>Your inquiry cart is empty.</p>
                <button 
                  onClick={() => setIsCartOpen(false)} 
                  className="btn-glow-outline"
                  style={{ fontSize: '0.8rem', padding: '0.5rem 1.2rem', marginTop: '0.5rem' }}
                >
                  Browse Catalogue
                </button>
              </div>
            ) : (
              /* Filled Cart and Form */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', height: '100%' }}>
                
                {/* Under Construction Alert Note */}
                <div 
                  style={{
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderLeft: '3px solid #f59e0b',
                    padding: '0.8rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    color: '#fbbf24',
                    lineHeight: '1.45',
                    boxShadow: '0 0 15px rgba(245, 158, 11, 0.05)'
                  }}
                >
                  <strong>Note:</strong> After you press on <strong>Order via WhatsApp</strong>, a PDF will be generated automatically and an auto-generated message will be sent to us, but the PDF should be manually attached by the customer to us in WhatsApp to complete the order. Thank you!
                </div>

                {/* Cart Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '25vh', paddingRight: '0.25rem' }}>
                  {cartItems.map((item) => (
                    <div 
                      key={item.product.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem',
                        borderRadius: '12px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-light)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {/* Thumbnail with glow */}
                        <div style={{ width: '50px', height: '50px', borderRadius: '8px', background: 'rgba(5, 5, 12, 0.4)', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                          <div style={{ position: 'absolute', width: '30px', height: '30px', background: getGlowColor(item.product.category), filter: 'blur(5px)', borderRadius: '50%' }} />
                          <img src={getProductImageUrl(item.product.image)} alt={item.product.title} style={{ width: '80%', height: '80%', objectFit: 'contain', position: 'relative', zIndex: 2 }} />
                        </div>
                        <div>
                          <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{item.product.title}</h4>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.15rem' }}>
                            <span style={{ fontSize: '0.7rem', color: 'var(--accent-purple)' }}>{item.product.category}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>•</span>
                            <span style={{ fontSize: '0.7rem', color: 'white' }}>{item.product.height}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>•</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>{item.product.price}</span>
                          </div>
                        </div>
                      </div>

                      {/* Quantity Controls and Trash */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-light)', borderRadius: '15px', overflow: 'hidden', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                          <button 
                            onClick={() => updateCartQuantity(item.product.id, -1)}
                            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center' }}
                          >
                            <Minus size={12} />
                          </button>
                          <span style={{ fontSize: '0.8rem', color: 'white', padding: '0 0.5rem', fontWeight: 600 }}>{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQuantity(item.product.id, 1)}
                            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center' }}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.product.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Inquiry Form */}
                <div 
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                    borderTop: '1px solid var(--border-light)',
                    paddingTop: '1rem',
                    flexGrow: 1
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600, letterSpacing: '0.05em' }}>CUSTOMER INFORMATION</span>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <input 
                      type="text" 
                      placeholder="Your Name *"
                      required
                      value={inquiryForm.name}
                      onChange={(e) => setInquiryForm(prev => ({ ...prev, name: e.target.value }))}
                      className="input-glow"
                      style={{
                        padding: '0.55rem 0.8rem',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-light)',
                        color: 'white',
                        fontSize: '0.8rem'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <input 
                      type="tel" 
                      placeholder="Contact No. *"
                      required
                      value={inquiryForm.phone}
                      onChange={(e) => setInquiryForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="input-glow"
                      style={{
                        padding: '0.55rem 0.8rem',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-light)',
                        color: 'white',
                        fontSize: '0.8rem'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <input 
                      type="text" 
                      placeholder="Delivery Address *"
                      required
                      value={inquiryForm.address}
                      onChange={(e) => setInquiryForm(prev => ({ ...prev, address: e.target.value }))}
                      className="input-glow"
                      style={{
                        padding: '0.55rem 0.8rem',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-light)',
                        color: 'white',
                        fontSize: '0.8rem'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <textarea 
                      placeholder="Specify your details here for any customizations etc. (e.g. print scale, finish options)"
                      rows={2}
                      value={inquiryForm.notes}
                      onChange={(e) => setInquiryForm(prev => ({ ...prev, notes: e.target.value }))}
                      className="input-glow"
                      style={{
                        padding: '0.55rem 0.8rem',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-light)',
                        color: 'white',
                        fontSize: '0.8rem',
                        resize: 'none'
                      }}
                    />
                  </div>

                  {/* Subtotal Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)', paddingTop: '0.85rem', paddingBottom: '0.25rem', marginTop: '0.25rem' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Estimated Subtotal</span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{calculateSubtotal()}rs</span>
                  </div>

                  {/* Submission Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => processCheckout(true)}
                      className="btn-glow"
                      style={{
                        padding: '0.65rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontSize: '0.8rem',
                        backgroundColor: '#128C7E',
                        backgroundImage: 'none',
                        border: 'none',
                        color: 'white',
                        fontWeight: 600,
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        opacity: isSubmitting ? 0.7 : 1,
                        borderRadius: '8px'
                      }}
                    >
                      {isSubmitting ? 'Processing...' : <><PhoneCall size={14} /> Order via WhatsApp</>}
                    </button>
                    
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => processCheckout(false)}
                      className="btn-glow-outline"
                      style={{
                        padding: '0.65rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontSize: '0.8rem',
                        color: 'white',
                        fontWeight: 600,
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        opacity: isSubmitting ? 0.7 : 1,
                        borderRadius: '8px'
                      }}
                    >
                      {isSubmitting ? 'Processing...' : <><Send size={13} /> Enquiry</>}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Custom Styles */}
      <style>{`
        .product-card {
          transition: var(--transition-smooth);
        }
        .product-card:hover {
          transform: translateY(-8px);
          border-color: rgba(0, 240, 255, 0.25) !important;
          box-shadow: 0 12px 30px rgba(0, 240, 255, 0.08) !important;
        }
        .wishlist-btn:hover {
          color: #ef4444 !important;
          background: rgba(239, 68, 68, 0.1) !important;
          border-color: rgba(239, 68, 68, 0.3) !important;
        }
        .product-card:hover .product-image-file {
          transform: translateY(-8px) scale(1.06) rotate(2deg);
          filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.65)) drop-shadow(0 0 15px rgba(255, 255, 255, 0.12)) !important;
        }
        .product-card:hover .product-glow {
          transform: translate(-50%, -50%) scale(1.3) !important;
          filter: blur(12px) !important;
          opacity: 0.9 !important;
        }
        @keyframes drawerSlideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        .cart-drawer-active {
          animation: drawerSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .input-glow:focus {
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 0 8px rgba(0, 240, 255, 0.25) !important;
          outline: none;
        }
      `}</style>
    </section>
  );
};

import React, { useState, useEffect } from 'react';
import { db, auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { collection, query, doc, addDoc, updateDoc, deleteDoc, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { 
  LogOut, 
  Trash2, 
  Edit, 
  Plus, 
  Printer, 
  FileText, 
  X, 
  ShieldAlert, 
  Lock, 
  ShoppingBag,
  Package,
  Download,
  RefreshCcw
} from 'lucide-react';
import { getGoogleDriveEmbedUrl } from '../utils/googleDrive';
import { STATIC_PRODUCTS } from './Store';


interface AdminPortalProps {
  onClose: () => void;
}

interface Product {
  id: string;
  title: string;
  name?: string;
  price: number;
  height: string;
  image: string;
  description?: string;
  category?: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  id: string; // Order ID (RK-YYYYMMDD-XXXX)
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  customerNotes?: string;
  items?: OrderItem[];
  estimationDetails?: {
    fileName: string;
    width: number;
    height: number;
    depth: number;
    volume: number;
    weight: number;
    printTimeHours: number;
    material: string;
    infill: number;
    scale?: number;
  };
  costBreakdown: {
    materialCost?: number;
    electricityCost?: number;
    machineEfficiencyCost?: number;
    setupFee?: number;
    discount?: number;
    total: number;
  };
  status: 'pending' | 'confirmed' | 'shipped' | 'done' | 'cancelled';
  createdAt: any;
}

// SHA-256 helper
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

const ADMIN_EMAIL = 'radhekrishnaprints2@gmail.com';
const PASSCODE_HASH = '65e4c1807f9cff74dfb68a71103b949041ff0bc1f6512c3bcac07009247a1f6c'; // SHA-256 of radhekrishna@2026

export const AdminPortal: React.FC<AdminPortalProps> = ({ onClose }) => {
  // Authentication states
  const [passcode, setPasscode] = useState('');
  const [isPasscodeUnlocked, setIsPasscodeUnlocked] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'add-product' | 'innovance-generator'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>(() => {
    return STATIC_PRODUCTS.map((p, idx) => {
      let priceNum = 0;
      if (typeof p.price === 'number') {
        priceNum = p.price;
      } else if (typeof p.price === 'string') {
        const match = p.price.match(/\d+/);
        priceNum = match ? parseInt(match[0], 10) : 0;
      }
      return {
        id: `static-${idx}`,
        title: p.title,
        name: p.title,
        price: priceNum,
        height: p.height,
        image: p.image,
        description: p.description || '',
        category: p.category || ''
      };
    });
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Refresh Order states
  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');

  const handleRefreshOrders = async () => {
    setIsRefreshingOrders(true);
    setRefreshMessage('');
    try {
      const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(ordersQuery);
      const ordersList: Order[] = [];
      querySnapshot.forEach((doc) => {
        ordersList.push({ id: doc.id, ...doc.data() } as unknown as Order);
      });
      setOrders(ordersList);
      setFirestoreError(null);
      setRefreshMessage('Orders updated successfully!');
      setTimeout(() => setRefreshMessage(''), 3000);
    } catch (error: any) {
      console.error("Error manual refresh orders:", error);
      setFirestoreError(`Could not fetch new orders: ${error.message}. Please check connection or database rules.`);
    } finally {
      setIsRefreshingOrders(false);
    }
  };

  // Product CRUD states
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    height: '',
    imageLink: '',
    description: '',
    category: 'Home Decor'
  });
  const [productFormError, setProductFormError] = useState('');

  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  // Invoice Customizer Modal states
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [customizingInvoiceOrder, setCustomizingInvoiceOrder] = useState<Order | null>(null);
  const [invoiceForm, setInvoiceForm] = useState({
    billingName: '',
    billingPhone: '',
    billingAddress: '',
    billingEmail: '',
    shippingCost: '0',
    discount: '0',
    paymentStatus: 'Pending',
    paymentMethod: 'UPI',
    invoiceNotes: 'Thank you for choosing Radhe Krishna 3D Printing!'
  });

  // Custom Confirmation Delete Modal states
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<{
    type: 'order' | 'all-orders' | 'product' | 'all-products';
    id?: string;
  } | null>(null);

  // Custom Success Popup message state
  const [successPopupMessage, setSuccessPopupMessage] = useState<string | null>(null);

  // Innovance Generator states
  const [innovanceForm, setInnovanceForm] = useState({
    billingName: '',
    billingPhone: '',
    billingAddress: '',
    billingEmail: '',
    shippingCost: '0',
    discount: '0',
    paymentStatus: 'Pending',
    paymentMethod: 'UPI',
    invoiceNotes: 'Thank you for choosing Radhe Krishna 3D Printing!'
  });

  interface InnovanceItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
  }

  const [innovanceItems, setInnovanceItems] = useState<InnovanceItem[]>([
    { id: '1', name: 'Custom 3D Printing Service', price: 500, quantity: 1 }
  ]);

  const handleAddInnovanceItem = () => {
    const newId = (innovanceItems.length + 1).toString() + '-' + Date.now();
    setInnovanceItems(prev => [
      ...prev,
      { id: newId, name: '', price: 0, quantity: 1 }
    ]);
  };

  const handleRemoveInnovanceItem = (id: string) => {
    setInnovanceItems(prev => prev.filter(it => it.id !== id));
  };

  const handleUpdateInnovanceItem = (id: string, field: keyof InnovanceItem, value: any) => {
    setInnovanceItems(prev => prev.map(it => {
      if (it.id === id) {
        return { ...it, [field]: value };
      }
      return it;
    }));
  };

  // 1. Monitor Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (currentUser.email === ADMIN_EMAIL) {
          setUser(currentUser);
          setAuthError('');
        } else {
          // Deny access and sign out immediately
          setAuthError(`Access Denied: ${currentUser.email} does not have administrator privileges.`);
          signOut(auth);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Fetch Orders & Products once authenticated
  useEffect(() => {
    if (!user) return;

    // Real-time listener for Orders
    const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      const ordersList: Order[] = [];
      snapshot.forEach((doc) => {
        ordersList.push({ id: doc.id, ...doc.data() } as unknown as Order);
      });
      setOrders(ordersList);
      setFirestoreError(null);
    }, (error) => {
      console.error("Error fetching orders:", error);
      setFirestoreError("Could not connect to Orders database. Please check your Firestore security rules or internet connection.");
    });

    // Real-time listener for Products
    const productsQuery = query(collection(db, 'products'));
    const unsubscribeProducts = onSnapshot(productsQuery, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Database products catalog empty. Admin seeding defaults...");
        try {
          const promises = STATIC_PRODUCTS.map(p => 
            addDoc(collection(db, 'products'), p)
          );
          await Promise.all(promises);
        } catch (err: any) {
          console.error("Error seeding default catalog by Admin:", err);
          setFirestoreError(`Database Seeding Failed: ${err.message}. Please check your Firestore security rules or Console configuration.`);
        }
      } else {
        const productsList: Product[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          let priceNum = 0;
          if (typeof data.price === 'number') {
            priceNum = data.price;
          } else if (typeof data.price === 'string') {
            const match = data.price.match(/\d+/);
            priceNum = match ? parseInt(match[0], 10) : 0;
          }
          productsList.push({
            id: doc.id,
            title: data.title || data.name || '',
            name: data.name || data.title || '',
            price: priceNum,
            height: data.height || '',
            image: data.image || '',
            description: data.description || '',
            category: data.category || ''
          });
        });
        setProducts(productsList);
        setFirestoreError(null);
      }
    }, (error) => {
      console.error("Error fetching products:", error);
      setFirestoreError("Could not connect to Products database. Showing default catalog as fallback.");
      const fallbackList: Product[] = STATIC_PRODUCTS.map((p, idx) => {
        let priceNum = 0;
        if (typeof p.price === 'number') {
          priceNum = p.price;
        } else if (typeof p.price === 'string') {
          const match = p.price.match(/\d+/);
          priceNum = match ? parseInt(match[0], 10) : 0;
        }
        return {
          id: `static-${idx}`,
          title: p.title,
          name: p.title,
          price: priceNum,
          height: p.height,
          image: p.image,
          description: p.description || '',
          category: p.category || ''
        };
      });
      setProducts(fallbackList);
    });

    return () => {
      unsubscribeOrders();
      unsubscribeProducts();
    };
  }, [user]);

  // 3. Handlers
  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError('');
    try {
      const hashed = await sha256(passcode);
      if (hashed === PASSCODE_HASH) {
        setIsPasscodeUnlocked(true);
        setPasscode('');
      } else {
        setPasscodeError('Invalid administrative passcode. Access denied.');
      }
    } catch (err) {
      setPasscodeError('Error validating passcode.');
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setAuthError(err.message || 'Login failed.');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsPasscodeUnlocked(false);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus as any } : null);
      }
    } catch (err) {
      alert("Failed to update status. Please check security rules.");
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductFormError('');

    if (!productForm.name.trim() || !productForm.price || !productForm.height.trim() || !productForm.imageLink.trim()) {
      setProductFormError('Please fill out all required fields.');
      return;
    }

    const priceNum = parseFloat(productForm.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setProductFormError('Please enter a valid price.');
      return;
    }

    // Convert Drive Link
    const parsedImage = getGoogleDriveEmbedUrl(productForm.imageLink);

    const productData = {
      name: productForm.name.trim(),
      title: productForm.name.trim(),
      price: priceNum,
      height: productForm.height.trim(),
      image: parsedImage,
      description: productForm.description.trim(),
      category: productForm.category
    };

    try {
      if (editingProduct) {
        const productRef = doc(db, 'products', editingProduct.id);
        await updateDoc(productRef, productData);
      } else {
        await addDoc(collection(db, 'products'), productData);
      }
      // Reset form
      setProductForm({
        name: '',
        price: '',
        height: '',
        imageLink: '',
        description: '',
        category: 'Home Decor'
      });
      const isEdit = !!editingProduct;
      setEditingProduct(null);
      setIsProductModalOpen(false);
      setActiveTab('products');
      setSuccessPopupMessage(isEdit ? "Product updated successfully!" : "Product added successfully!");
    } catch (err: any) {
      setProductFormError(err.message || 'Failed to save product.');
    }
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || prod.title || '',
      price: prod.price.toString(),
      height: prod.height,
      imageLink: prod.image, // Could display converter help
      description: prod.description || '',
      category: prod.category || 'Home Decor'
    });
    setProductFormError('');
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = (productId: string) => {
    setConfirmDeleteTarget({ type: 'product', id: productId });
  };

  const handleDeleteOrder = (orderId: string) => {
    setConfirmDeleteTarget({ type: 'order', id: orderId });
  };

  const handleDeleteAllOrders = () => {
    setConfirmDeleteTarget({ type: 'all-orders' });
  };

  const handleDeleteAllProducts = () => {
    setConfirmDeleteTarget({ type: 'all-products' });
  };

  const executeDelete = async () => {
    if (!confirmDeleteTarget) return;
    const { type, id } = confirmDeleteTarget;
    setConfirmDeleteTarget(null);

    try {
      if (type === 'product' && id) {
        if (!id.startsWith('static-')) {
          await deleteDoc(doc(db, 'products', id));
        }
        setSuccessPopupMessage("Product deleted successfully!");
      } else if (type === 'order' && id) {
        await deleteDoc(doc(db, 'orders', id));
        if (selectedOrder && selectedOrder.id === id) {
          setSelectedOrder(null);
        }
        setSuccessPopupMessage("Order deleted successfully!");
      } else if (type === 'all-orders') {
        const promises = orders.map(o => deleteDoc(doc(db, 'orders', o.id)));
        await Promise.all(promises);
        setSelectedOrder(null);
        setSuccessPopupMessage("All orders deleted successfully!");
      } else if (type === 'all-products') {
        const dbProducts = products.filter(p => !p.id.startsWith('static-'));
        const promises = dbProducts.map(p => deleteDoc(doc(db, 'products', p.id)));
        await Promise.all(promises);
        setSuccessPopupMessage("All products deleted successfully!");
      }
    } catch (err: any) {
      alert("Delete operation failed: " + (err.message || err));
    }
  };

  const openInvoiceCustomizer = (order: Order) => {
    setCustomizingInvoiceOrder(order);
    setInvoiceForm({
      billingName: order.customerName,
      billingPhone: order.customerPhone,
      billingAddress: order.customerAddress || '',
      billingEmail: order.customerEmail || '',
      shippingCost: '0',
      discount: (order.costBreakdown.discount || 0).toString(),
      paymentStatus: order.status === 'done' ? 'Paid' : 'Pending',
      paymentMethod: 'UPI',
      invoiceNotes: 'Thank you for choosing Radhe Krishna 3D Printing!'
    });
    setIsInvoiceModalOpen(true);
  };

  const handlePrintInvoiceCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customizingInvoiceOrder) return;

    const order = customizingInvoiceOrder;
    const shipping = parseFloat(invoiceForm.shippingCost) || 0;
    const discount = parseFloat(invoiceForm.discount) || 0;
    const totalBeforeAdditions = order.estimationDetails 
      ? (order.costBreakdown.total - (order.costBreakdown.discount || 0))
      : order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || 0;
    
    const finalTotal = totalBeforeAdditions + shipping - discount;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to print the invoice.");
      return;
    }

    const dateStr = order.createdAt?.toDate 
      ? order.createdAt.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      : new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    let itemsTableRows = '';
    if (order.items && order.items.length > 0) {
      order.items.forEach(item => {
        itemsTableRows += `
          <tr>
            <td>${item.name}</td>
            <td style="text-align: center;">${item.quantity}</td>
            <td style="text-align: right;">₹${item.price}</td>
            <td style="text-align: right;">₹${item.price * item.quantity}</td>
          </tr>
        `;
      });
    } else if (order.estimationDetails) {
      const est = order.estimationDetails;
      itemsTableRows = `
        <tr>
          <td>
            <strong>Custom 3D Print: ${est.fileName}</strong><br/>
            <span style="font-size: 0.8rem; color: #475569;">
              Dimensions: ${(est.width).toFixed(1)}x${(est.height).toFixed(1)}x${(est.depth).toFixed(1)} mm | Weight: ${est.weight}g | Time: ${est.printTimeHours} hrs | Infill: ${est.infill}% | Scale: ${est.scale || 100}%
            </span>
          </td>
          <td style="text-align: center;">1</td>
          <td style="text-align: right;">₹${totalBeforeAdditions}</td>
          <td style="text-align: right;">₹${totalBeforeAdditions}</td>
        </tr>
      `;
    }

    const isEstimation = !!order.estimationDetails;

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${order.id}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #1e293b;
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
            letter-spacing: 1px;
            margin: 0 0 30px 0;
            font-size: 1.4rem;
            color: #0f172a;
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
            font-size: 0.75rem;
            letter-spacing: 0.5px;
          }
          .detail-block p {
            margin: 3px 0;
            font-size: 0.9rem;
            color: #1e293b;
          }
          .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .table th {
            background-color: #f1f5f9;
            color: #475569;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 0.75rem;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          .table td {
            padding: 12px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 0.85rem;
            color: #0f172a;
          }
          .totals-table {
            float: right;
            width: 300px;
            margin-top: 10px;
            border-collapse: collapse;
          }
          .totals-table td {
            padding: 8px 10px;
            font-size: 0.9rem;
          }
          .grand-total {
            font-weight: 700;
            font-size: 1.1rem;
            border-top: 2px solid #cbd5e1;
            color: #8b5cf6;
          }
          .footer {
            clear: both;
            margin-top: 60px;
            text-align: center;
            font-size: 0.75rem;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display: flex; align-items: center; gap: 15px;">
            <img src="/assets/images/logo_nav.png" alt="Radhe Krishna Logo" style="height: 50px; object-fit: contain;" />
            <div>
              <h2 style="color:#8b5cf6; margin:0;">Radhe Krishna 3D Printing</h2>
              <p style="margin:2px 0; font-size:0.8rem; color:#475569;">OU Colony, Shaikpet, Hyderabad, 500008, Telangana</p>
            </div>
          </div>
          <div style="text-align: right;">
            <h3 style="margin:0 0 5px 0; font-size:1.1rem;">ORDER INVOICE</h3>
            <p style="margin:2px 0; font-size:0.8rem; color:#475569;">Order ID: <strong>${order.id}</strong></p>
            <p style="margin:2px 0; font-size:0.8rem; color:#475569;">Date: <strong>${dateStr}</strong></p>
          </div>
        </div>

        <div class="details-grid">
          <div class="detail-block">
            <h4>Billed To (Customer)</h4>
            <p><strong>Name:</strong> ${invoiceForm.billingName}</p>
            <p><strong>Phone:</strong> ${invoiceForm.billingPhone}</p>
            ${invoiceForm.billingEmail ? `<p><strong>Email:</strong> ${invoiceForm.billingEmail}</p>` : ''}
            ${invoiceForm.billingAddress ? `<p><strong>Delivery Address:</strong> ${invoiceForm.billingAddress}</p>` : ''}
          </div>
          <div class="detail-block" style="text-align: right;">
            <h4>Seller Information</h4>
            <p><strong>Radhe Krishna 3D Printing</strong></p>
            <p>Hyderabad, India</p>
            <p>Phone: +91 9492729809</p>
            <p>Email: radhekrishnaprints2@gmail.com</p>
            <br/>
            <h4>Payment Info</h4>
            <p><strong>Status:</strong> ${invoiceForm.paymentStatus}</p>
            <p><strong>Method:</strong> ${invoiceForm.paymentMethod}</p>
          </div>
        </div>

        ${invoiceForm.invoiceNotes ? `
        <div style="margin-bottom: 25px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
          <h4 style="margin: 0 0 8px 0; color: #64748b; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px;">Invoice Notes & Remarks</h4>
          <p style="margin: 0; font-size: 0.85rem; line-height: 1.4; color: #334155; white-space: pre-wrap;">${invoiceForm.invoiceNotes}</p>
        </div>
        ` : ''}

        <table class="table">
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: center; width: 80px;">Qty</th>
              <th style="text-align: right; width: 120px;">Unit Price</th>
              <th style="text-align: right; width: 120px;">Total Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsTableRows}
          </tbody>
        </table>

        <div style="width: 100%; display: flex; justify-content: flex-end;">
          <table class="totals-table">
            ${isEstimation ? `
              <tr>
                <td>Estimated Printing Cost:</td>
                <td style="text-align: right;">₹${totalBeforeAdditions}</td>
              </tr>
            ` : `
              <tr>
                <td>Subtotal:</td>
                <td style="text-align: right;">₹${totalBeforeAdditions}</td>
              </tr>
            `}
            ${shipping > 0 ? `
              <tr>
                <td>Shipping & Handling:</td>
                <td style="text-align: right;">₹${shipping}</td>
              </tr>
            ` : ''}
            ${discount > 0 ? `
              <tr style="color: #10b981;">
                <td>Discount Adjustments:</td>
                <td style="text-align: right;">-₹${discount}</td>
              </tr>
            ` : ''}
            <tr class="grand-total">
              <td>Grand Total:</td>
              <td style="text-align: right;">₹${finalTotal}</td>
            </tr>
          </table>
        </div>

        <div class="footer">
          <p>Thank you for choosing Radhe Krishna 3D Printing!</p>
          <p>For support, please write to radhekrishnaprints2@gmail.com or contact +91 9492729809.</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
    setIsInvoiceModalOpen(false);
  };

  const handlePrintInnovance = (e: React.FormEvent) => {
    e.preventDefault();
    const shipping = parseFloat(innovanceForm.shippingCost) || 0;
    const discount = parseFloat(innovanceForm.discount) || 0;
    const subtotal = innovanceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const finalTotal = subtotal + shipping - discount;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Please allow popups to print the invoice.");
      return;
    }

    const dateStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const invoiceNum = 'RK-CUST-' + Math.floor(1000 + Math.random() * 9000);

    let itemsTableRows = '';
    innovanceItems.forEach(item => {
      itemsTableRows += `
        <tr>
          <td>${item.name || 'Custom Item'}</td>
          <td style="text-align: center;">${item.quantity}</td>
          <td style="text-align: right;">₹${item.price}</td>
          <td style="text-align: right;">₹${item.price * item.quantity}</td>
        </tr>
      `;
    });

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Innovance Invoice - ${invoiceNum}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #1e293b;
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
            letter-spacing: 1px;
            margin: 0 0 30px 0;
            font-size: 1.4rem;
            color: #0f172a;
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
            font-size: 0.75rem;
            letter-spacing: 0.5px;
          }
          .detail-block p {
            margin: 3px 0;
            font-size: 0.9rem;
            color: #1e293b;
          }
          .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          .table th {
            background-color: #f1f5f9;
            color: #475569;
            font-weight: 700;
            text-transform: uppercase;
            font-size: 0.75rem;
            padding: 12px 10px;
            border-bottom: 2px solid #cbd5e1;
            text-align: left;
          }
          .table td {
            padding: 12px 10px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 0.85rem;
            color: #0f172a;
          }
          .totals-table {
            float: right;
            width: 300px;
            margin-top: 10px;
            border-collapse: collapse;
          }
          .totals-table td {
            padding: 8px 10px;
            font-size: 0.9rem;
          }
          .grand-total {
            font-weight: 700;
            font-size: 1.1rem;
            border-top: 2px solid #cbd5e1;
            color: #8b5cf6;
          }
          .footer {
            clear: both;
            margin-top: 60px;
            text-align: center;
            font-size: 0.75rem;
            color: #64748b;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="display: flex; align-items: center; gap: 15px;">
            <img src="/assets/images/logo_nav.png" alt="Radhe Krishna Logo" style="height: 50px; object-fit: contain;" />
            <div>
              <h2 style="color:#8b5cf6; margin:0;">Radhe Krishna 3D Printing</h2>
              <p style="margin:2px 0; font-size:0.8rem; color:#475569;">OU Colony, Shaikpet, Hyderabad, 500008, Telangana</p>
            </div>
          </div>
          <div style="text-align: right;">
            <h3 style="margin:0 0 5px 0; font-size:1.1rem;">CUSTOM INVOICE</h3>
            <p style="margin:2px 0; font-size:0.8rem; color:#475569;">Invoice No: <strong>${invoiceNum}</strong></p>
            <p style="margin:2px 0; font-size:0.8rem; color:#475569;">Date: <strong>${dateStr}</strong></p>
          </div>
        </div>

        <div class="details-grid">
          <div class="detail-block">
            <h4>Billed To (Customer)</h4>
            <p><strong>Name:</strong> ${innovanceForm.billingName || 'N/A'}</p>
            <p><strong>Phone:</strong> ${innovanceForm.billingPhone || 'N/A'}</p>
            ${innovanceForm.billingEmail ? `<p><strong>Email:</strong> ${innovanceForm.billingEmail}</p>` : ''}
            ${innovanceForm.billingAddress ? `<p><strong>Delivery Address:</strong> ${innovanceForm.billingAddress}</p>` : ''}
          </div>
          <div class="detail-block" style="text-align: right;">
            <h4>Seller Information</h4>
            <p><strong>Radhe Krishna 3D Printing</strong></p>
            <p>Hyderabad, India</p>
            <p>Phone: +91 9492729809</p>
            <p>Email: radhekrishnaprints2@gmail.com</p>
            <br/>
            <h4>Payment Info</h4>
            <p><strong>Status:</strong> ${innovanceForm.paymentStatus}</p>
            <p><strong>Method:</strong> ${innovanceForm.paymentMethod}</p>
          </div>
        </div>

        ${innovanceForm.invoiceNotes ? `
        <div style="margin-bottom: 25px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 8px;">
          <h4 style="margin: 0 0 8px 0; color: #64748b; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px;">Invoice Notes & Remarks</h4>
          <p style="margin: 0; font-size: 0.85rem; line-height: 1.4; color: #334155; white-space: pre-wrap;">${innovanceForm.invoiceNotes}</p>
        </div>
        ` : ''}

        <table class="table">
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: center; width: 80px;">Qty</th>
              <th style="text-align: right; width: 120px;">Unit Price</th>
              <th style="text-align: right; width: 120px;">Total Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsTableRows}
          </tbody>
        </table>

        <div style="width: 100%; display: flex; justify-content: flex-end;">
          <table class="totals-table">
            <tr>
              <td>Subtotal:</td>
              <td style="text-align: right;">₹${subtotal}</td>
            </tr>
            ${shipping > 0 ? `
              <tr>
                <td>Shipping & Handling:</td>
                <td style="text-align: right;">₹${shipping}</td>
              </tr>
            ` : ''}
            ${discount > 0 ? `
              <tr style="color: #10b981;">
                <td>Discount Adjustments:</td>
                <td style="text-align: right;">-₹${discount}</td>
              </tr>
            ` : ''}
            <tr class="grand-total">
              <td>Grand Total:</td>
              <td style="text-align: right;">₹${finalTotal}</td>
            </tr>
          </table>
        </div>

        <div class="footer">
          <p>Thank you for choosing Radhe Krishna 3D Printing!</p>
          <p>For support, please write to radhekrishnaprints2@gmail.com or contact +91 9492729809.</p>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  const handleDownloadSingleOrderTXT = (order: Order) => {
    let txt = `RADHE KRISHNA 3D PRINTING - ORDER DETAILS\n`;
    txt += `==========================================\n`;
    txt += `Order ID: ${order.id}\n`;
    txt += `Status: ${order.status.toUpperCase()}\n`;
    txt += `Date: ${order.createdAt?.toDate ? order.createdAt.toDate().toLocaleString('en-IN') : 'Draft'}\n\n`;
    
    txt += `CUSTOMER DETAILS\n`;
    txt += `----------------\n`;
    txt += `Name: ${order.customerName}\n`;
    txt += `Phone: ${order.customerPhone}\n`;
    if (order.customerEmail) txt += `Email: ${order.customerEmail}\n`;
    if (order.customerAddress) txt += `Address: ${order.customerAddress}\n\n`;
    
    if (order.customerNotes) {
      txt += `CUSTOMER NOTES / INSTRUCTIONS\n`;
      txt += `-----------------------------\n`;
      txt += `${order.customerNotes}\n\n`;
    }

    if (order.estimationDetails) {
      const est = order.estimationDetails;
      txt += `3D ESTIMATION METRICS\n`;
      txt += `---------------------\n`;
      txt += `File Name: ${est.fileName}\n`;
      txt += `Dimensions: ${est.width} x ${est.height} x ${est.depth} mm\n`;
      txt += `Scale: ${est.scale || 100}%\n`;
      txt += `Infill: ${est.infill || 15}%\n`;
      txt += `Material: ${est.material}\n`;
      txt += `Weight: ${est.weight}g\n`;
      txt += `Print Time: ${est.printTimeHours} hours\n\n`;
    } else if (order.items && order.items.length > 0) {
      txt += `ORDER ITEMS\n`;
      txt += `-----------\n`;
      order.items.forEach((item, idx) => {
        txt += `${idx + 1}. ${item.name} x${item.quantity} (₹${item.price} each) - Total: ₹${item.price * item.quantity}\n`;
      });
      txt += `\n`;
    }

    txt += `PRICING BREAKDOWN\n`;
    txt += `-----------------\n`;
    if (order.estimationDetails) {
      txt += `Material Cost: ₹${order.costBreakdown.materialCost || 0}\n`;
      txt += `Electricity Cost: ₹${order.costBreakdown.electricityCost || 0}\n`;
      txt += `Machine Cost: ₹${order.costBreakdown.machineEfficiencyCost || 0}\n`;
      txt += `Packaging Charges: ₹${order.costBreakdown.setupFee || 0}\n`;
    }
    if (order.costBreakdown.discount) {
      txt += `Discount: -₹${order.costBreakdown.discount}\n`;
    }
    txt += `GRAND TOTAL: ₹${order.costBreakdown.total}\n`;
    txt += `==========================================\n`;

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Order_${order.id}_details.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadOrdersCSV = () => {
    if (orders.length === 0) {
      alert("No orders available to export.");
      return;
    }

    const headers = [
      "Order ID",
      "Type",
      "Customer Name",
      "Customer Phone",
      "Customer Email",
      "Delivery Address",
      "Created At",
      "Status",
      "Items Summary",
      "Material Cost",
      "Electricity Cost",
      "Machine Efficiency Cost",
      "Packaging Charges",
      "Discount",
      "Total Price",
      "Customer Notes"
    ];

    const rows = orders.map(o => {
      const type = o.estimationDetails ? "Custom Estimate" : "Store Order";
      const date = o.createdAt?.toDate 
        ? o.createdAt.toDate().toISOString().replace(/T/, ' ').replace(/\..+/, '')
        : "Draft";
      
      const itemsSummary = o.estimationDetails
        ? `Custom 3D Print (${o.estimationDetails.fileName})`
        : o.items?.map(it => `${it.name} x${it.quantity}`).join('; ') || '';

      const escapeCsv = (str: string) => {
        if (!str) return '""';
        return `"${str.toString().replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
      };

      return [
        o.id,
        type,
        escapeCsv(o.customerName),
        escapeCsv(o.customerPhone),
        escapeCsv(o.customerEmail || ''),
        escapeCsv(o.customerAddress || ''),
        date,
        o.status,
        escapeCsv(itemsSummary),
        o.costBreakdown.materialCost || 0,
        o.costBreakdown.electricityCost || 0,
        o.costBreakdown.machineEfficiencyCost || 0,
        o.costBreakdown.setupFee || 0,
        o.costBreakdown.discount || 0,
        o.costBreakdown.total,
        escapeCsv(o.customerNotes || '')
      ].join(',');
    });

    const csvString = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `RK_Orders_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render Passcode Screen
  if (!isPasscodeUnlocked) {
    return (
      <div style={modalOverlayStyle}>
        <div className="glass-panel" style={lockPanelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-purple)' }}>
              <Lock size={20} />
              <h3 style={{ fontSize: '1.3rem', fontWeight: 600, margin: 0 }}>System Authorization</h3>
            </div>
            <button onClick={onClose} style={closeBtnStyle}><X size={18} /></button>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.4' }}>
            This workspace is secure. Access is restricted exclusively to authorized administrators.
          </p>

          <form onSubmit={handlePasscodeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>PASSCODE</label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="••••••••••••"
                style={inputStyle}
              />
            </div>

            {passcodeError && (
              <span style={{ fontSize: '0.8rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldAlert size={14} /> {passcodeError}
              </span>
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <button type="button" onClick={onClose} className="btn-glow-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button type="submit" className="btn-glow" style={{ flex: 1, justifyContent: 'center' }}>Authorize</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Render Login Screen (Google Sign-In Gate)
  if (loadingAuth) {
    return (
      <div style={modalOverlayStyle}>
        <div className="glass-panel" style={lockPanelStyle}>
          <p style={{ textAlign: 'center', color: 'var(--accent-cyan)' }}>Loading Authentication State...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={modalOverlayStyle}>
        <div className="glass-panel" style={lockPanelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)' }}>
              <Lock size={20} />
              <h3 style={{ fontSize: '1.3rem', fontWeight: 600, margin: 0 }}>Administrator Sign In</h3>
            </div>
            <button onClick={onClose} style={closeBtnStyle}><X size={18} /></button>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.4' }}>
            Authorized passcode verified. Please sign in with your official administrator Google Account: <strong>{ADMIN_EMAIL}</strong>
          </p>

          {authError && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderLeft: '3px solid #ef4444', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.8rem', color: '#f87171', lineHeight: '1.4', marginBottom: '1rem' }}>
              <ShieldAlert size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'text-bottom' }} />
              {authError}
            </div>
          )}

          <button 
            onClick={handleGoogleLogin} 
            className="btn-glow" 
            style={{ width: '100%', justifyContent: 'center', gap: '0.75rem', padding: '0.85rem' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.28-4.53-2.85-4.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  // Render Full Admin Panel Workspace
  return (
    <div style={fullscreenOverlayStyle}>
      <div 
        className="glass-panel" 
        style={{
          width: '100%',
          maxWidth: '1350px',
          height: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid rgba(0, 240, 255, 0.2)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.8)'
        }}
      >
        {/* Workspace Header */}
        <div style={workspaceHeaderStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h2 className="text-gradient" style={{ fontSize: '1.6rem', fontWeight: 700, margin: 0 }}>RK Administration</h2>
            <span style={adminBadgeStyle}>Seller Hub</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Logged in: <strong style={{ color: 'white' }}>{user.email}</strong>
            </span>
            <button onClick={handleLogout} className="btn-glow-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', gap: '0.4rem' }}>
              <LogOut size={14} /> Sign Out
            </button>
            <button onClick={onClose} style={closeBtnStyle}><X size={20} /></button>
          </div>
        </div>

        {/* Workspace Toolbar Tabs */}
        <div style={workspaceToolbarStyle}>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              onClick={() => setActiveTab('orders')}
              style={activeTab === 'orders' ? tabActiveStyle : tabInactiveStyle}
            >
              <FileText size={16} /> Order Sheets ({orders.length})
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              style={activeTab === 'products' ? tabActiveStyle : tabInactiveStyle}
            >
              <Package size={16} /> Edit Existing Products ({products.length})
            </button>
            <button 
              onClick={() => {
                setActiveTab('add-product');
                setEditingProduct(null);
                setProductForm({ name: '', price: '', height: '', imageLink: '', description: '', category: 'Home Decor' });
                setProductFormError('');
              }}
              style={activeTab === 'add-product' ? tabActiveStyle : tabInactiveStyle}
            >
              <Plus size={16} /> Add New Product
            </button>
            <button 
              onClick={() => setActiveTab('innovance-generator')}
              style={activeTab === 'innovance-generator' ? tabActiveStyle : tabInactiveStyle}
            >
              <FileText size={16} /> Innovance Generator
            </button>
          </div>

          {activeTab === 'orders' && orders.length > 0 && (
            <button 
              onClick={handleDownloadOrdersCSV}
              className="btn-glow" 
              style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem', gap: '0.4rem' }}
            >
              <Download size={14} /> Export CSV
            </button>
          )}
        </div>

        {firestoreError && (
          <div style={{ 
            backgroundColor: 'rgba(239, 68, 68, 0.08)', 
            border: '1px solid rgba(239, 68, 68, 0.25)', 
            padding: '1.25rem 1.5rem', 
            borderRadius: '8px',
            fontSize: '0.85rem', 
            color: '#fca5a5', 
            display: 'flex', 
            flexDirection: 'column',
            gap: '0.75rem',
            marginBottom: '1.5rem',
            width: '100%'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <ShieldAlert size={18} style={{ color: '#ef4444' }} />
              <span>Database Connection Notice: {firestoreError}</span>
            </div>
            
            <div style={{ 
              fontSize: '0.8rem', 
              color: 'var(--text-muted)', 
              lineHeight: '1.5',
              paddingLeft: '1.5rem',
              borderLeft: '2px solid rgba(255,255,255,0.05)',
              marginTop: '0.25rem'
            }}>
              <p style={{ margin: '0 0 0.5rem 0' }}>If you are unable to view orders or edit products, follow these steps to configure Firebase:</p>
              <ol style={{ margin: '0 0 0.75rem 0', paddingLeft: '1.2rem' }}>
                <li>Open the <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-cyan)', textDecoration: 'underline' }}>Firebase Console</a>.</li>
                <li>Ensure <strong>Cloud Firestore</strong> is created and enabled in your project.</li>
                <li>Go to the <strong>Rules</strong> tab and configure public read/write permissions for testing:
                  <pre style={{ 
                    backgroundColor: 'rgba(0, 0, 0, 0.3)', 
                    padding: '0.5rem', 
                    borderRadius: '4px', 
                    color: 'white', 
                    fontSize: '0.75rem',
                    fontFamily: 'monospace',
                    overflowX: 'auto',
                    marginTop: '0.35rem'
                  }}>{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}</pre>
                </li>
              </ol>
              <p style={{ margin: 0 }}><em>Note: Fallen snapshots (static fallback products) are active so you can continue browsing locally.</em></p>
            </div>
          </div>
        )}

        {/* Tab Contents */}
        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '2rem', display: 'flex', gap: '2rem', alignItems: 'stretch' }}>
          
          {activeTab === 'orders' ? (
            <>
              {/* Left Column: Orders Grid */}
              <div style={{ flex: selectedOrder ? '1 1 60%' : '1 1 100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileText size={18} style={{ color: 'var(--accent-purple)' }} /> Registered Orders
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {refreshMessage && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                        {refreshMessage}
                      </span>
                    )}
                    {orders.length > 0 && (
                      <button
                        onClick={handleDeleteAllOrders}
                        className="btn-glow-outline"
                        style={{ 
                          fontSize: '0.8rem', 
                          padding: '0.45rem 0.8rem', 
                          gap: '0.4rem', 
                          display: 'flex', 
                          alignItems: 'center',
                          color: '#fca5a5',
                          borderColor: 'rgba(239, 68, 68, 0.4)',
                          cursor: 'pointer' 
                        }}
                        title="Delete All Orders"
                      >
                        <Trash2 size={13} />
                        Delete All Orders
                      </button>
                    )}
                    <button
                      onClick={handleRefreshOrders}
                      disabled={isRefreshingOrders}
                      className="btn-glow-outline"
                      style={{ 
                        fontSize: '0.8rem', 
                        padding: '0.45rem 0.8rem', 
                        gap: '0.4rem', 
                        display: 'flex', 
                        alignItems: 'center',
                        cursor: 'pointer' 
                      }}
                      title="Check for new orders"
                    >
                      <RefreshCcw 
                        size={13} 
                        style={{ animation: isRefreshingOrders ? 'spin 1s linear infinite' : 'none' }} 
                      />
                      {isRefreshingOrders ? 'Checking...' : 'Check for New Orders'}
                    </button>
                  </div>
                </div>
                
                {orders.length === 0 ? (
                  <div style={emptyStateStyle}>
                    <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                    <p style={{ margin: 0, fontSize: '0.95rem' }}>No orders registered in database yet.</p>
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Customer inquiries on WhatsApp are saved here automatically.</p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Summary</th>
                          <th style={{ textAlign: 'right' }}>Total</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr 
                            key={o.id} 
                            onClick={() => setSelectedOrder(o)}
                            style={{ 
                              cursor: 'pointer',
                              backgroundColor: selectedOrder?.id === o.id ? 'rgba(0, 240, 255, 0.05)' : 'transparent',
                              borderLeft: selectedOrder?.id === o.id ? '3px solid var(--accent-cyan)' : '3px solid transparent'
                            }}
                            className="order-row-hover"
                          >
                            <td style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{o.id}</td>
                            <td>
                              <div style={{ fontWeight: 500 }}>{o.customerName}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.customerPhone}</div>
                            </td>
                            <td>
                              {o.createdAt?.toDate 
                                ? o.createdAt.toDate().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                                : 'Draft'}
                            </td>
                            <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {o.estimationDetails 
                                ? `Custom 3D Print (${o.estimationDetails.fileName})`
                                : o.items?.map(it => `${it.name} x${it.quantity}`).join(', ')
                              }
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: 600, color: 'white' }}>₹{o.costBreakdown.total}</td>
                            <td>
                              <span style={getStatusBadgeStyle(o.status)}>
                                {o.status.toUpperCase()}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                              <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
                                <button 
                                  onClick={() => openInvoiceCustomizer(o)} 
                                  style={iconButtonStyle}
                                  title="Customize & Print Invoice"
                                >
                                  <Printer size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteOrder(o.id)} 
                                  style={{ ...iconButtonStyle, color: '#f87171' }}
                                  title="Delete Order"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Right Column: Selected Order Drawer */}
              {selectedOrder && (
                <div className="glass-panel" style={{ flex: '0 0 35%', minWidth: '350px', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        ORDER DETAILS 
                        <span style={{
                          fontSize: '0.65rem',
                          backgroundColor: selectedOrder.estimationDetails ? 'rgba(139, 92, 246, 0.15)' : 'rgba(0, 240, 255, 0.15)',
                          color: selectedOrder.estimationDetails ? 'var(--accent-purple)' : 'var(--accent-cyan)',
                          border: selectedOrder.estimationDetails ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid rgba(0, 240, 255, 0.3)',
                          padding: '0.05rem 0.3rem',
                          borderRadius: '3px',
                          fontWeight: 700
                        }}>
                          {selectedOrder.estimationDetails ? 'ESTIMATE' : 'STORE'}
                        </span>
                      </span>
                      <h4 style={{ fontSize: '1.25rem', margin: '0.1rem 0 0 0', color: 'white' }}>{selectedOrder.id}</h4>
                    </div>
                    <button onClick={() => setSelectedOrder(null)} style={closeBtnStyle}><X size={18} /></button>
                  </div>

                  <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem', flexGrow: 1, paddingRight: '0.25rem' }}>
                    {/* Status Select */}
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>ORDER STATUS</label>
                      <select 
                        value={selectedOrder.status} 
                        onChange={(e) => handleUpdateOrderStatus(selectedOrder.id, e.target.value)}
                        style={selectStyle}
                      >
                        <option value="pending" style={{ backgroundColor: '#0a0a14' }}>Pending Check</option>
                        <option value="confirmed" style={{ backgroundColor: '#0a0a14' }}>Confirmed Order</option>
                        <option value="shipped" style={{ backgroundColor: '#0a0a14' }}>Shipped / Printed</option>
                        <option value="done" style={{ backgroundColor: '#0a0a14' }}>Completed Order</option>
                        <option value="cancelled" style={{ backgroundColor: '#0a0a14' }}>Cancelled</option>
                      </select>
                    </div>

                    {/* Customer */}
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CUSTOMER DETAILS</span>
                      <p style={drawerDetailItem}><strong>Name:</strong> {selectedOrder.customerName}</p>
                      <p style={drawerDetailItem}><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
                      {selectedOrder.customerEmail && <p style={drawerDetailItem}><strong>Email:</strong> {selectedOrder.customerEmail}</p>}
                      {selectedOrder.customerAddress && <p style={drawerDetailItem}><strong>Address:</strong> {selectedOrder.customerAddress}</p>}
                    </div>

                    {/* Specifications */}
                    {selectedOrder.estimationDetails ? (
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>3D MODEL METRICS</span>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.4rem' }}>
                          <div style={metricBlock}>
                            <span style={metricLabel}>FILE</span>
                            <span style={metricValue} title={selectedOrder.estimationDetails.fileName}>{selectedOrder.estimationDetails.fileName}</span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>DIMENSIONS</span>
                            <span style={metricValue}>
                              {selectedOrder.estimationDetails.width}x{selectedOrder.estimationDetails.height}x{selectedOrder.estimationDetails.depth} mm
                            </span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>WEIGHT</span>
                            <span style={metricValue}>{selectedOrder.estimationDetails.weight}g</span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>PRINT TIME</span>
                            <span style={metricValue}>{selectedOrder.estimationDetails.printTimeHours} hrs</span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>SCALE</span>
                            <span style={metricValue}>{selectedOrder.estimationDetails.scale || 100}%</span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>INFILL</span>
                            <span style={metricValue}>{selectedOrder.estimationDetails.infill || 15}%</span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>MATERIAL</span>
                            <span style={metricValue}>{selectedOrder.estimationDetails.material}</span>
                          </div>
                          <div style={metricBlock}>
                            <span style={metricLabel}>VOLUME</span>
                            <span style={metricValue}>{selectedOrder.estimationDetails.volume || 0} cm³</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ORDER ITEMS</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.4rem' }}>
                          {selectedOrder.items?.map((item) => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.8rem', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)' }}>
                              <div>
                                <span style={{ fontWeight: 500, color: 'white' }}>{item.name}</span>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>x{item.quantity}</span>
                              </div>
                              <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Customer Notes */}
                    {selectedOrder.customerNotes && (
                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CUSTOMER NOTES</span>
                        <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)', backgroundColor: 'rgba(255,255,255,0.02)', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid var(--border-light)', whiteSpace: 'pre-wrap' }}>
                          {selectedOrder.customerNotes}
                        </p>
                      </div>
                    )}

                    {/* Pricing summary */}
                    <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem', marginTop: '0.5rem', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      {selectedOrder.estimationDetails && (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Material Cost:</span>
                            <span>₹{selectedOrder.costBreakdown.materialCost || 0}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Electricity Cost:</span>
                            <span>₹{selectedOrder.costBreakdown.electricityCost || 0}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Machine Efficiency:</span>
                            <span>₹{selectedOrder.costBreakdown.machineEfficiencyCost || 0}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Packaging Charges:</span>
                            <span>₹{selectedOrder.costBreakdown.setupFee || 0}</span>
                          </div>
                        </>
                      )}
                      {selectedOrder.costBreakdown.discount && selectedOrder.costBreakdown.discount > 0 ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                          <span>Discount:</span>
                          <span>-₹{selectedOrder.costBreakdown.discount}</span>
                        </div>
                      ) : null}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                        <strong style={{ color: 'white', fontSize: '0.95rem' }}>Grand Total:</strong>
                        <strong style={{ color: 'var(--accent-cyan)', fontSize: '1.25rem' }}>₹{selectedOrder.costBreakdown.total}</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                    <button 
                      onClick={() => handleDownloadSingleOrderTXT(selectedOrder)}
                      className="btn-glow-outline" 
                      style={{ flex: 1, justifyContent: 'center', gap: '0.4rem', padding: '0.75rem 0.5rem' }}
                      title="Download Details TXT"
                    >
                      <Download size={15} /> Save TXT
                    </button>
                    <button 
                      onClick={() => openInvoiceCustomizer(selectedOrder)}
                      className="btn-glow" 
                      style={{ flex: 2, justifyContent: 'center', gap: '0.4rem', padding: '0.75rem 0.5rem' }}
                    >
                      <Printer size={15} /> Customize & Print
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : activeTab === 'products' ? (
            // PRODUCTS TAB
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Package size={18} style={{ color: 'var(--accent-cyan)' }} /> Product Catalog Manager (Edit Existing)
                </h3>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {products.filter(p => !p.id.startsWith('static-')).length > 0 && (
                    <button 
                      onClick={handleDeleteAllProducts}
                      className="btn-glow-outline" 
                      style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', gap: '0.4rem', color: '#fca5a5', borderColor: 'rgba(239, 68, 68, 0.4)' }}
                    >
                      <Trash2 size={16} /> Delete All Products
                    </button>
                  )}
                  <button 
                    onClick={() => setActiveTab('add-product')}
                    className="btn-glow" 
                    style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', gap: '0.4rem' }}
                  >
                    <Plus size={16} /> Add Product
                  </button>
                </div>
              </div>

              <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={{ width: '80px' }}>Image</th>
                      <th>Product Name</th>
                      <th>Category</th>
                      <th>Height</th>
                      <th style={{ textAlign: 'right' }}>Price</th>
                      <th>Description</th>
                      <th style={{ textAlign: 'center', width: '120px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <img 
                            src={p.image} 
                            alt={p.title || p.name || ''} 
                            style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-light)' }} 
                          />
                        </td>
                        <td style={{ fontWeight: 600, color: 'white' }}>{p.title || p.name}</td>
                        <td>
                          <span style={categoryBadgeStyle}>{p.category || 'Store'}</span>
                        </td>
                        <td>{p.height}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--accent-cyan)' }}>₹{p.price}</td>
                        <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                          {p.description || '-'}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                            <button 
                              onClick={() => handleEditProduct(p)} 
                              style={iconButtonStyle}
                              title="Edit"
                            >
                              <Edit size={14} />
                            </button>
                            <button 
                              onClick={() => handleDeleteProduct(p.id)} 
                              style={{ ...iconButtonStyle, color: '#f87171' }}
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'add-product' ? (
            // DEDICATED ADD NEW PRODUCT TAB VIEW
            <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={20} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600, margin: 0 }}>Add New Catalog Product</h3>
              </div>
              
              <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {productFormError && (
                  <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderLeft: '3px solid #ef4444', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.8rem', color: '#f87171' }}>
                    {productFormError}
                  </div>
                )}
                
                <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={formLabelStyle}>PRODUCT NAME *</label>
                      <input
                        type="text"
                        required
                        value={productForm.name}
                        onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="E.g., Mini Ganesha, Aesthetic Lamp..."
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={formLabelStyle}>PRICE (INR) *</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={productForm.price}
                        onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                        placeholder="299"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '1rem' }}>
                    <div>
                      <label style={formLabelStyle}>HEIGHT (E.G. 16CM) *</label>
                      <input
                        type="text"
                        required
                        value={productForm.height}
                        onChange={(e) => setProductForm(prev => ({ ...prev, height: e.target.value }))}
                        placeholder="16cm"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={formLabelStyle}>CATEGORY</label>
                      <select
                        value={productForm.category}
                        onChange={(e) => setProductForm(prev => ({ ...prev, category: e.target.value }))}
                        style={selectStyle}
                      >
                        <option value="Home Decor" style={{ backgroundColor: '#0a0a14' }}>Home Decor</option>
                        <option value="Sculpture" style={{ backgroundColor: '#0a0a14' }}>Sculpture</option>
                        <option value="Keychains" style={{ backgroundColor: '#0a0a14' }}>Keychains</option>
                        <option value="Lamps" style={{ backgroundColor: '#0a0a14' }}>Lamps</option>
                        <option value="Custom" style={{ backgroundColor: '#0a0a14' }}>Custom Order</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={formLabelStyle}>IMAGE LINK OR FILE NAME *</label>
                    <input
                      type="text"
                      required
                      value={productForm.imageLink}
                      onChange={(e) => setProductForm(prev => ({ ...prev, imageLink: e.target.value }))}
                      placeholder="e.g., 9_cowcalf.png or Google Drive Link"
                      style={inputStyle}
                    />
                    <span style={{ display: 'block', fontSize: '0.72rem', marginTop: '0.3rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>
                      Provide local asset name (e.g. <code>9_cowcalf.png</code>) or Google Drive Link. Ensure sharing settings in Google Drive are configured as <em>"Anyone with link can view"</em>.
                    </span>
                  </div>

                  <div>
                    <label style={formLabelStyle}>PRODUCT DESCRIPTION</label>
                    <textarea
                      rows={3}
                      value={productForm.description}
                      onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe dimensions, infill specs, colors available..."
                      style={{ ...inputStyle, resize: 'vertical' }}
                    />
                  </div>

                  <button type="submit" className="btn-glow" style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', marginTop: '0.5rem' }}>
                    {editingProduct ? 'Save Product' : 'Create Product'}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            // INVOICE / INNOVANCE GENERATOR TAB VIEW
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileText size={18} style={{ color: 'var(--accent-purple)' }} /> Custom Innovance Generator
                </h3>
              </div>

              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                {/* Billing details form (Left panel) */}
                <div className="glass-panel" style={{ flex: '1 1 50%', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-light)' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', margin: 0, borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>Billing Details</h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={formLabelStyle}>CUSTOMER NAME</label>
                      <input
                        type="text"
                        value={innovanceForm.billingName}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, billingName: e.target.value }))}
                        placeholder="John Doe"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={formLabelStyle}>CUSTOMER PHONE</label>
                      <input
                        type="text"
                        value={innovanceForm.billingPhone}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, billingPhone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={formLabelStyle}>CUSTOMER EMAIL (OPTIONAL)</label>
                      <input
                        type="email"
                        value={innovanceForm.billingEmail}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, billingEmail: e.target.value }))}
                        placeholder="john@example.com"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={formLabelStyle}>SHIPPING / DELIVERY ADDRESS</label>
                      <input
                        type="text"
                        value={innovanceForm.billingAddress}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, billingAddress: e.target.value }))}
                        placeholder="123 Street Name, City, State, Pincode"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={formLabelStyle}>PAYMENT METHOD</label>
                      <input
                        type="text"
                        value={innovanceForm.paymentMethod}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                        placeholder="UPI"
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={formLabelStyle}>PAYMENT STATUS</label>
                      <select
                        value={innovanceForm.paymentStatus}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, paymentStatus: e.target.value }))}
                        style={selectStyle}
                      >
                        <option value="Paid" style={{ backgroundColor: '#0a0a14' }}>Paid / Received</option>
                        <option value="Pending" style={{ backgroundColor: '#0a0a14' }}>Pending / COD</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={formLabelStyle}>SHIPPING CHARGES (INR)</label>
                      <input
                        type="number"
                        min="0"
                        value={innovanceForm.shippingCost}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, shippingCost: e.target.value }))}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label style={formLabelStyle}>DISCOUNT ADJUSTMENTS (INR)</label>
                      <input
                        type="number"
                        min="0"
                        value={innovanceForm.discount}
                        onChange={(e) => setInnovanceForm(prev => ({ ...prev, discount: e.target.value }))}
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={formLabelStyle}>INVOICE NOTES / REMARKS</label>
                    <textarea
                      rows={2}
                      value={innovanceForm.invoiceNotes}
                      onChange={(e) => setInnovanceForm(prev => ({ ...prev, invoiceNotes: e.target.value }))}
                      placeholder="Thank you for choosing Radhe Krishna 3D Printing!"
                      style={{ ...inputStyle, resize: 'vertical' }}
                    />
                  </div>
                </div>

                {/* Items and totals layout (Right panel) */}
                <div className="glass-panel" style={{ flex: '1 1 40%', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'white', margin: 0 }}>Innovance Items</h4>
                    <button 
                      type="button" 
                      onClick={handleAddInnovanceItem} 
                      className="btn-glow-outline"
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', gap: '0.25rem' }}
                    >
                      <Plus size={12} /> Add Item
                    </button>
                  </div>

                  {/* Items List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.25rem' }}>
                    {innovanceItems.map((item, index) => (
                      <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.75rem', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--accent-purple)', fontWeight: 600 }}>ITEM #{index + 1}</span>
                          {innovanceItems.length > 1 && (
                            <button 
                              type="button" 
                              onClick={() => handleRemoveInnovanceItem(item.id)} 
                              style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: 0 }}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                        
                        <div>
                          <label style={{ ...formLabelStyle, fontSize: '0.7rem' }}>ITEM NAME / DESCRIPTION</label>
                          <input
                            type="text"
                            required
                            value={item.name}
                            onChange={(e) => handleUpdateInnovanceItem(item.id, 'name', e.target.value)}
                            placeholder="e.g. Custom 3D Printed Statue"
                            style={{ ...inputStyle, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                          <div>
                            <label style={{ ...formLabelStyle, fontSize: '0.7rem' }}>UNIT PRICE (₹)</label>
                            <input
                              type="number"
                              required
                              min="0"
                              value={item.price}
                              onChange={(e) => handleUpdateInnovanceItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                              style={{ ...inputStyle, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                            />
                          </div>
                          <div>
                            <label style={{ ...formLabelStyle, fontSize: '0.7rem' }}>QUANTITY</label>
                            <input
                              type="number"
                              required
                              min="1"
                              value={item.quantity}
                              onChange={(e) => handleUpdateInnovanceItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                              style={{ ...inputStyle, padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                            />
                          </div>
                        </div>
                        
                        <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Total: <strong style={{ color: 'white' }}>₹{item.price * item.quantity}</strong>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Calculations Summary */}
                  <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Subtotal:</span>
                      <span>₹{innovanceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)}</span>
                    </div>
                    {parseFloat(innovanceForm.shippingCost) > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Shipping Fee:</span>
                        <span>₹{innovanceForm.shippingCost}</span>
                      </div>
                    )}
                    {parseFloat(innovanceForm.discount) > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#10b981' }}>
                        <span>Discount Adjustments:</span>
                        <span>-₹{innovanceForm.discount}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed rgba(255,255,255,0.1)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                      <strong style={{ color: 'white', fontSize: '0.95rem' }}>Grand Total:</strong>
                      <strong style={{ color: 'var(--accent-cyan)', fontSize: '1.25rem' }}>
                        ₹{innovanceItems.reduce((sum, item) => sum + (item.price * item.quantity), 0) + (parseFloat(innovanceForm.shippingCost) || 0) - (parseFloat(innovanceForm.discount) || 0)}
                      </strong>
                    </div>
                  </div>

                  <button 
                    onClick={handlePrintInnovance} 
                    className="btn-glow" 
                    style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', padding: '0.8rem', marginTop: '0.5rem' }}
                  >
                    <Printer size={16} /> Generate & Print Innovance PDF
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product ADD/EDIT Modal Overlay */}
      {isProductModalOpen && (
        <div style={modalOverlayStyle2}>
          <div className="glass-panel" style={{ ...lockPanelStyle, maxWidth: '550px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 600, margin: 0 }}>
                {editingProduct ? 'Edit Product Details' : 'Add New Catalog Product'}
              </h3>
              <button onClick={() => setIsProductModalOpen(false)} style={closeBtnStyle}><X size={18} /></button>
            </div>

            {productFormError && (
              <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderLeft: '3px solid #ef4444', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.8rem', color: '#f87171', marginBottom: '1rem' }}>
                {productFormError}
              </div>
            )}

            <form onSubmit={handleProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={formLabelStyle}>PRODUCT NAME *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="E.g., Mini Ganesha, Aesthetic Lamp..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={formLabelStyle}>PRICE (INR) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={productForm.price}
                    onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="299"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '1rem' }}>
                <div>
                  <label style={formLabelStyle}>HEIGHT (E.G. 16CM) *</label>
                  <input
                    type="text"
                    required
                    value={productForm.height}
                    onChange={(e) => setProductForm(prev => ({ ...prev, height: e.target.value }))}
                    placeholder="16cm"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={formLabelStyle}>CATEGORY</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm(prev => ({ ...prev, category: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="Home Decor" style={{ backgroundColor: '#0a0a14' }}>Home Decor</option>
                    <option value="Sculpture" style={{ backgroundColor: '#0a0a14' }}>Sculpture</option>
                    <option value="Keychains" style={{ backgroundColor: '#0a0a14' }}>Keychains</option>
                    <option value="Lamps" style={{ backgroundColor: '#0a0a14' }}>Lamps</option>
                    <option value="Custom" style={{ backgroundColor: '#0a0a14' }}>Custom Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={formLabelStyle}>IMAGE LINK OR FILE NAME *</label>
                <input
                  type="text"
                  required
                  value={productForm.imageLink}
                  onChange={(e) => setProductForm(prev => ({ ...prev, imageLink: e.target.value }))}
                  placeholder="e.g., 9_cowcalf.png or Google Drive Link"
                  style={inputStyle}
                />
                <span style={{ display: 'block', fontSize: '0.72rem', marginTop: '0.3rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>
                  Provide local asset name (e.g. <code>9_cowcalf.png</code>) or Google Drive Link. Ensure sharing settings in Google Drive are configured as <em>"Anyone with link can view"</em>.
                </span>
              </div>

              <div>
                <label style={formLabelStyle}>PRODUCT DESCRIPTION</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe dimensions, infill specs, colors available..."
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem' }}>
                <button type="button" onClick={() => setIsProductModalOpen(false)} className="btn-glow-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" className="btn-glow" style={{ flex: 1, justifyContent: 'center' }}>
                  {editingProduct ? 'Save Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Invoice Configuration Modal Overlay */}
      {isInvoiceModalOpen && (
        <div style={modalOverlayStyle2}>
          <div className="glass-panel" style={{ ...lockPanelStyle, maxWidth: '600px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 600, margin: 0, color: 'white' }}>
                Invoice Customization
              </h3>
              <button onClick={() => setIsInvoiceModalOpen(false)} style={closeBtnStyle}><X size={18} /></button>
            </div>

            <form onSubmit={handlePrintInvoiceCustom} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={formLabelStyle}>BILLING NAME</label>
                  <input
                    type="text"
                    required
                    value={invoiceForm.billingName}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, billingName: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={formLabelStyle}>CUSTOMER CONTACT PHONE</label>
                  <input
                    type="text"
                    required
                    value={invoiceForm.billingPhone}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, billingPhone: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={formLabelStyle}>DELIVERY / BILLING ADDRESS</label>
                  <input
                    type="text"
                    value={invoiceForm.billingAddress}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, billingAddress: e.target.value }))}
                    placeholder="Enter delivery address"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={formLabelStyle}>CUSTOMER EMAIL (OPTIONAL)</label>
                  <input
                    type="email"
                    value={invoiceForm.billingEmail}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, billingEmail: e.target.value }))}
                    placeholder="customer@email.com"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={formLabelStyle}>SHIPPING & DELIVERY CHARGES (INR)</label>
                  <input
                    type="number"
                    min="0"
                    value={invoiceForm.shippingCost}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, shippingCost: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={formLabelStyle}>DISCOUNT ADJUSTMENTS (INR)</label>
                  <input
                    type="number"
                    min="0"
                    value={invoiceForm.discount}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, discount: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={formLabelStyle}>PAYMENT METHOD</label>
                  <input
                    type="text"
                    value={invoiceForm.paymentMethod}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                    placeholder="E.g., UPI, Cash, Cards"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={formLabelStyle}>PAYMENT STATUS</label>
                  <select
                    value={invoiceForm.paymentStatus}
                    onChange={(e) => setInvoiceForm(prev => ({ ...prev, paymentStatus: e.target.value }))}
                    style={selectStyle}
                  >
                    <option value="Paid" style={{ backgroundColor: '#0a0a14' }}>Paid / Received</option>
                    <option value="Pending" style={{ backgroundColor: '#0a0a14' }}>Pending / COD</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={formLabelStyle}>INVOICE NOTES / INSTRUCTIONS</label>
                <textarea
                  rows={2}
                  value={invoiceForm.invoiceNotes}
                  onChange={(e) => setInvoiceForm(prev => ({ ...prev, invoiceNotes: e.target.value }))}
                  placeholder="E.g., Thank you for your business!"
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setIsInvoiceModalOpen(false)} className="btn-glow-outline" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="submit" className="btn-glow" style={{ flex: 1, justifyContent: 'center', gap: '0.4rem' }}>
                  <Printer size={16} /> Generate & Print PDF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Custom Confirm Delete Modal */}
      {confirmDeleteTarget && (
        <div style={modalOverlayStyle2}>
          <div className="glass-panel" style={{ ...lockPanelStyle, maxWidth: '400px', textAlign: 'center' }}>
            <div style={{ color: '#ef4444', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
              <ShieldAlert size={48} className="animate-pulse" />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'white', marginBottom: '0.75rem' }}>Confirm Deletion</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.4' }}>
              {confirmDeleteTarget.type === 'order' && "Are you sure you want to delete this order? This action is permanent."}
              {confirmDeleteTarget.type === 'all-orders' && "Are you sure you want to delete ALL orders? This action is permanent and irreversible."}
              {confirmDeleteTarget.type === 'product' && "Are you sure you want to delete this product? This action is permanent."}
              {confirmDeleteTarget.type === 'all-products' && "Are you sure you want to delete ALL products from the database? This action is permanent and irreversible."}
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="button" 
                onClick={() => setConfirmDeleteTarget(null)} 
                className="btn-glow-outline" 
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={executeDelete} 
                className="btn-glow" 
                style={{ flex: 1, justifyContent: 'center', backgroundColor: '#ef4444', border: '1px solid #ef4444', color: 'white' }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Success Popup Modal */}
      {successPopupMessage && (
        <div style={modalOverlayStyle2}>
          <div className="glass-panel" style={{ ...lockPanelStyle, maxWidth: '380px', textAlign: 'center' }}>
            <div style={{ color: '#10b981', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
              <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" stroke="#10b981"></circle>
                <path d="M9 12l2 2 4-4" stroke="#10b981"></path>
              </svg>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'white', marginBottom: '0.75rem' }}>Success</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.4' }}>
              {successPopupMessage}
            </p>
            <button 
              type="button" 
              onClick={() => setSuccessPopupMessage(null)} 
              className="btn-glow" 
              style={{ width: '100%', justifyContent: 'center' }}
            >
              OK
            </button>
          </div>
        </div>
      )}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

// Internal Inline Styles
const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'rgba(3, 3, 8, 0.92)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  zIndex: 99999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem'
};

const modalOverlayStyle2: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'rgba(3, 3, 8, 0.8)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  zIndex: 999999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem'
};

const lockPanelStyle: React.CSSProperties = {
  maxWidth: '420px',
  width: '100%',
  padding: '2.25rem',
  border: '1px solid rgba(255,255,255,0.06)',
  boxShadow: '0 20px 45px rgba(0,0,0,0.5)',
  position: 'relative'
};

const fullscreenOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'rgba(3, 3, 8, 0.95)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  zIndex: 99999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '2rem'
};

const workspaceHeaderStyle: React.CSSProperties = {
  padding: '1.25rem 2rem',
  borderBottom: '1px solid var(--border-light)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: 'rgba(255,255,255,0.01)'
};

const workspaceToolbarStyle: React.CSSProperties = {
  padding: '0.75rem 2rem',
  borderBottom: '1px solid var(--border-light)',
  backgroundColor: 'rgba(0,0,0,0.2)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
};

const tabActiveStyle: React.CSSProperties = {
  background: 'rgba(0, 240, 255, 0.08)',
  border: '1px solid var(--accent-cyan)',
  color: 'var(--accent-cyan)',
  padding: '0.5rem 1.25rem',
  borderRadius: '6px',
  fontSize: '0.88rem',
  fontWeight: 600,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  transition: 'var(--transition-fast)'
};

const tabInactiveStyle: React.CSSProperties = {
  background: 'transparent',
  border: '1px solid transparent',
  color: 'var(--text-muted)',
  padding: '0.5rem 1.25rem',
  borderRadius: '6px',
  fontSize: '0.88rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  transition: 'var(--transition-fast)'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.75rem 1rem',
  borderRadius: '8px',
  backgroundColor: 'rgba(255,255,255,0.03)',
  border: '1px solid var(--border-light)',
  color: 'white',
  fontSize: '0.9rem'
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.75rem 1rem',
  borderRadius: '8px',
  backgroundColor: 'rgba(255,255,255,0.03)',
  border: '1px solid var(--border-light)',
  color: 'white',
  fontSize: '0.9rem',
  cursor: 'pointer'
};

const formLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  color: 'var(--text-muted)',
  marginBottom: '0.4rem',
  letterSpacing: '0.5px'
};

const closeBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-muted)',
  cursor: 'pointer',
  padding: '0.2rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'var(--transition-fast)'
};

const adminBadgeStyle: React.CSSProperties = {
  fontSize: '0.7rem',
  fontWeight: 700,
  color: 'var(--accent-purple)',
  border: '1px solid rgba(139, 92, 246, 0.4)',
  backgroundColor: 'rgba(139, 92, 246, 0.08)',
  padding: '0.2rem 0.5rem',
  borderRadius: '4px',
  textTransform: 'uppercase',
  letterSpacing: '0.5px'
};

const categoryBadgeStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  fontWeight: 500,
  color: 'var(--text-muted)',
  backgroundColor: 'rgba(255,255,255,0.05)',
  border: '1px solid var(--border-light)',
  padding: '0.2rem 0.5rem',
  borderRadius: '4px'
};

const emptyStateStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '250px',
  border: '2px dashed var(--border-light)',
  borderRadius: '8px',
  color: 'var(--text-muted)',
  textAlign: 'center',
  padding: '2rem'
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.9rem',
  textAlign: 'left'
};

const iconButtonStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.02)',
  border: '1px solid var(--border-light)',
  color: 'var(--text-muted)',
  padding: '0.45rem',
  borderRadius: '6px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'var(--transition-fast)'
};

const drawerDetailItem: React.CSSProperties = {
  margin: '0.35rem 0',
  fontSize: '0.88rem',
  color: 'var(--text-muted)'
};

const metricBlock: React.CSSProperties = {
  backgroundColor: 'rgba(255,255,255,0.02)',
  border: '1px solid var(--border-light)',
  borderRadius: '6px',
  padding: '0.6rem 0.8rem',
  display: 'flex',
  flexDirection: 'column'
};

const metricLabel: React.CSSProperties = {
  fontSize: '0.68rem',
  color: 'var(--text-muted)',
  fontWeight: 600,
  letterSpacing: '0.5px'
};

const metricValue: React.CSSProperties = {
  fontSize: '0.9rem',
  color: 'white',
  fontWeight: 600,
  marginTop: '0.1rem',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis'
};

const getStatusBadgeStyle = (status: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    fontSize: '0.72rem',
    fontWeight: 700,
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    display: 'inline-block'
  };

  switch (status) {
    case 'pending':
      return { ...base, color: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)' };
    case 'confirmed':
      return { ...base, color: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.3)' };
    case 'shipped':
      return { ...base, color: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.3)' };
    case 'done':
      return { ...base, color: '#10b981', backgroundColor: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' };
    case 'cancelled':
      return { ...base, color: '#ef4444', backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)' };
    default:
      return base;
  }
};

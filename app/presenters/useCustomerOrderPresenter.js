'use client';
import {useState,useMemo,useRef,useEffect} from 'react';
import {orderModel} from '../models/orderModel';
import {summarizeCart} from '../models/cartModel';
export function useCustomerOrderPresenter({
  menus,
  catalogReady,
  catalogError,
  schedule,
  onWaitingOrder,
  waitingForPayment = false,
  customerProfile = null,
  customerToken = ''
}) {
  const {orderMode,todayName,tomorrowName,customDayName,todayIsoDate,tomorrowIsoDate,customDate,defaultCustomIsoDate} = schedule;
  const [checkoutError,setCheckoutError] = useState('');
  const submitting = useRef(false);
  const checkoutAttempt = useRef(null);
  const attributionRef = useRef({});
  const accountRef = useRef(customerProfile?.id || null);
  const activeAccount = customerProfile?.id || null;
  const [accountOwner, setAccountOwner] = useState(activeAccount);
  // Keranjang
  const [cart, setCart] = useState({});

  // Modals Pelanggan
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [lastSubmittedOrder, setLastSubmittedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data Diri (otomatis terisi dari profil terverifikasi bila pelanggan login)
  const [formData, setFormData] = useState({
    userName: customerProfile?.full_name || '',
    company: customerProfile?.company || 'PT BMT',
    division: customerProfile?.division || '',
    location: customerProfile?.default_location || '',
    notes: '',
    paymentMethod: 'Kasbon'
  });

  if (accountOwner !== activeAccount) {
    setAccountOwner(activeAccount);
    setCart({});
    setFormData({ userName: '', company: 'PT BMT', division: '', location: '', notes: '', paymentMethod: 'Kasbon' });
    setShowCheckoutModal(false); setShowSuccessModal(false); setLastSubmittedOrder(null); setCheckoutError('');
  }
  useEffect(() => {
    accountRef.current = activeAccount;
    attributionRef.current = {}; checkoutAttempt.current = null;
    return () => { accountRef.current = undefined; };
  }, [activeAccount]);

  const effectiveFormData = useMemo(
    () =>
      customerProfile
        ? {
            ...formData,
            userName: customerProfile.full_name || formData.userName,
            company: customerProfile.company || 'PT BMT',
            division: customerProfile.division || formData.division,
            location: formData.location || customerProfile.default_location || ''
          }
        : formData,
    [formData, customerProfile]
  );

  // Cart Actions
  const handleAddToCart = (id) => {
    setCart((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const handleAddFromRecommendation = (id, attribution) => {
    if (attribution?.menu_id && attribution?.request_id) {
      attributionRef.current[id] = attribution;
    }
    handleAddToCart(id);
  };

  const handleRemoveFromCart = (id) => {
    setCart((prev) => {
      const next = { ...prev };
      if (next[id] > 1) {
        next[id] -= 1;
      } else {
        delete next[id];
        delete attributionRef.current[id];
      }
      return next;
    });
  };

  const handleClearCart = () => { setCart({}); attributionRef.current = {}; };

  const cartSummary = useMemo(() => catalogReady
    ? summarizeCart(cart,menus) : {itemsList:[],totalItems:0,totalPrice:0},[cart,menus,catalogReady]);

  // Submit Order Pelanggan
  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (waitingForPayment) {
      setCheckoutError('Selesaikan pembayaran pesanan sebelumnya terlebih dahulu.'); return;
    }
    if (cartSummary.totalItems === 0 || submitting.current || catalogError || !catalogReady) return;
    submitting.current = true;
    setCheckoutError('');

    setIsSubmitting(true);
    const chosenScheduleDay =
      orderMode === 'today'
        ? todayName
        : orderMode === 'tomorrow'
        ? tomorrowName
        : customDayName;

    const chosenIsoDate =
      orderMode === 'today'
        ? todayIsoDate
        : orderMode === 'tomorrow'
        ? tomorrowIsoDate
        : (customDate || defaultCustomIsoDate);

    const attributedItems = cartSummary.itemsList
      .map((it) => attributionRef.current[it.id])
      .filter(Boolean);

    const payload = {
      userName: effectiveFormData.userName,
      company: effectiveFormData.company || 'PT BMT',
      division: effectiveFormData.division,
      location: effectiveFormData.location,
      notes: effectiveFormData.notes || '',
      paymentMethod: effectiveFormData.paymentMethod || 'Kasbon',
      items: cartSummary.itemsList,
      totalPrice: cartSummary.totalPrice,
      orderDay:
        orderMode === 'today'
          ? `Hari Ini (${chosenScheduleDay})`
          : orderMode === 'tomorrow'
          ? `Besok (${chosenScheduleDay})`
          : `PO (${chosenScheduleDay})`,
      orderDate: chosenIsoDate,
      ...(attributedItems.length ? { recommendationAttribution: attributedItems } : {})
    };

    const signature = JSON.stringify(payload);
    if (!checkoutAttempt.current || checkoutAttempt.current.signature !== signature) {
      const bytes = new Uint8Array(32);
      const token = typeof crypto !== 'undefined' && crypto.getRandomValues
        ? Array.from(crypto.getRandomValues(bytes), byte => byte.toString(16).padStart(2, '0')).join('') : undefined;
      checkoutAttempt.current = { signature, token };
    }
    if (checkoutAttempt.current.token) payload.paymentToken = checkoutAttempt.current.token;

    const submittingAccount = activeAccount;
    try {
      const resData = await orderModel.submitOrder(
        payload,
        customerToken ? { token: customerToken } : undefined
      );
      if (accountRef.current !== submittingAccount) return;
      if (!resData.success || !resData.order) throw new Error('Konfirmasi pesanan dari server tidak valid.');
      if (resData.order.payment_status === 'waiting') onWaitingOrder?.(resData.order);
      checkoutAttempt.current = null;
      attributionRef.current = {};
      setLastSubmittedOrder(resData.order);
      setShowCheckoutModal(false);
      setShowSuccessModal(true);
      setCart({});
    } catch(error) {
      if (accountRef.current !== submittingAccount) return;
      setCheckoutError(error.message || 'Pesanan belum tersimpan. Silakan coba kembali.');
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };


  return {cart,setCart,cartSummary,handleAddToCart,handleAddFromRecommendation,handleRemoveFromCart,handleClearCart,
    formData:effectiveFormData,setFormData,showCheckoutModal,setShowCheckoutModal,showSuccessModal,setShowSuccessModal,
    lastSubmittedOrder,isSubmitting,handleSubmitOrder,checkoutError};
}

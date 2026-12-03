'use client';
import { useState,useEffect,useMemo,useRef,useCallback } from 'react';
import { kasbonModel,buildKasbonMatrix } from '../models/kasbonModel';
import { orderModel } from '../models/orderModel';
import { jakartaIsoDate } from '../models/dateModel';
export function useKasbonPresenter({ token,isLoggedIn,onError,showToast,onOrdersChanged }) {
  const [initialPeriod] = useState(() => jakartaIsoDate().split('-'));
  const [kasbonMonth,updateKasbonMonth] = useState(Number(initialPeriod[1]));
  const [kasbonYear,updateKasbonYear] = useState(Number(initialPeriod[0]));
  const [kasbonCompany,updateKasbonCompany] = useState('Semua');
  const [kasbonDivision,updateKasbonDivision] = useState('Semua');
  const [revision,setRevision] = useState(0);
  const [report,setReport] = useState({ key:'',rows:[],orders:[] });
  const [failure,setFailure] = useState({key:'',message:''});
  const [savingPayments,setSavingPayments] = useState({});
  const [nameEditor,setNameEditor] = useState(null);
  const [nameSaving,setNameSaving] = useState(false);
  const inFlight = useRef(new Set());
  const nameLocked = useRef(false);
  const setKasbonMonth = useCallback(value => {
    if (value === kasbonMonth) return;
    setReport({key:'',rows:[],orders:[]});setFailure({key:'',message:''});setNameEditor(null);
    updateKasbonMonth(value);
  },[kasbonMonth]);
  const setKasbonYear = useCallback(value => {
    if (value === kasbonYear) return;
    setReport({key:'',rows:[],orders:[]});setFailure({key:'',message:''});setNameEditor(null);
    updateKasbonYear(value);
  },[kasbonYear]);
  const setKasbonCompany = useCallback(value => {
    if (value === kasbonCompany) return;
    setReport({key:'',rows:[],orders:[]});setFailure({key:'',message:''});setNameEditor(null);
    updateKasbonCompany(value);
  },[kasbonCompany]);
  const setKasbonDivision = useCallback(value => {
    if (value === kasbonDivision) return;
    setReport({key:'',rows:[],orders:[]});setFailure({key:'',message:''});setNameEditor(null);
    updateKasbonDivision(value);
  },[kasbonDivision]);
  const queryKey = JSON.stringify([token,kasbonMonth,kasbonYear,kasbonCompany,kasbonDivision,revision]);
  useEffect(() => {
    if (!isLoggedIn) return;
    const controller = new AbortController();
    kasbonModel.getReport({month:kasbonMonth,year:kasbonYear,company:kasbonCompany,division:kasbonDivision},token,controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setReport({key:queryKey,rows:data.rows,orders:data.orders});
          setFailure({key:queryKey,message:''});
        }
      }).catch(error => {
        if (!controller.signal.aborted) {
          setFailure({key:queryKey,message:error.message});onError(error);
        }
      });
    return () => controller.abort();
  },[isLoggedIn,token,kasbonMonth,kasbonYear,kasbonCompany,kasbonDivision,queryKey,onError]);
  const loaded = isLoggedIn && report.key === queryKey && !(failure.key === queryKey && failure.message);
  const rows = useMemo(() => loaded ? report.rows : [],[loaded,report.rows]);
  const kasbonOrders = loaded ? report.orders : [];
  const monthlyKasbonMatrix = useMemo(() => buildKasbonMatrix(rows,kasbonMonth,kasbonYear),[rows,kasbonMonth,kasbonYear]);
  const handleToggleKasbonPayment = async (row,isPaid) => {
    const operationKey = queryKey + row.employeeKey;
    if (!loaded || row.totalKasbon <= 0 || inFlight.current.has(operationKey)) return;
    inFlight.current.add(operationKey);
    setSavingPayments(prev => ({...prev,[row.employeeKey]:true}));
    try {
      const { payment } = await kasbonModel.setPayment({
        month:kasbonMonth,year:kasbonYear,employeeKey:row.employeeKey,isPaid
      },token);
      setReport(prev => prev.key !== queryKey ? prev : {...prev,rows:prev.rows.map(item =>
        item.employeeKey === row.employeeKey ? {...item,isPaid:payment.is_paid,paidAt:payment.paid_at} : item)});
      showToast(isPaid ? 'Pelunasan kasbon berhasil dicatat.' : 'Status dikembalikan menjadi belum lunas.');
    } catch (error) { onError(error); }
    finally {
      inFlight.current.delete(operationKey);
      setSavingPayments(prev => {const next={...prev};delete next[row.employeeKey];return next;});
    }
  };
  const handleExportKasbonCsv = async () => {
    try { await orderModel.exportKasbonCsv({month:kasbonMonth,year:kasbonYear,company:kasbonCompany,division:kasbonDivision},token); }
    catch(error) {onError(error);}
  };
  const visibleNameEditor = isLoggedIn && nameEditor?.token === token ? nameEditor : null;
  const openKasbonNameEditor = (row) => {
    if (!loaded || nameLocked.current || !row?.employeeKey) return;
    setNameEditor({ token, row, userName: row.userName || '', error: '' });
  };
  const updateKasbonNameDraft = (value) => {
    if (nameLocked.current) return;
    setNameEditor(prev => prev ? { ...prev, userName: value, error: '' } : prev);
  };
  const closeKasbonNameEditor = () => {
    if (nameLocked.current) return;
    setNameEditor(null);
  };
  const saveKasbonNameEditor = async (event) => {
    event?.preventDefault();
    if (!visibleNameEditor || nameLocked.current) return;
    const trimmed = String(visibleNameEditor.userName ?? '').trim();
    if (!trimmed) {
      setNameEditor(prev => prev ? { ...prev, error: 'Nama pelanggan wajib diisi.' } : prev);
      return;
    }
    if (trimmed.length > 255) {
      setNameEditor(prev => prev ? { ...prev, error: 'Nama pelanggan maksimal 255 karakter.' } : prev);
      return;
    }
    if (trimmed === String(visibleNameEditor.row.userName ?? '').trim()) {
      setNameEditor(null);
      return;
    }
    nameLocked.current = true;
    setNameSaving(true);
    setNameEditor(prev => prev ? { ...prev, error: '' } : prev);
    try {
      const response = await kasbonModel.renameCustomer({
        month: kasbonMonth,
        year: kasbonYear,
        employeeKey: visibleNameEditor.row.employeeKey,
        userName: trimmed
      }, token);
      if (!response?.success) throw new Error('Perubahan nama belum dikonfirmasi oleh server.');
      setNameEditor(null);
      setRevision(value => value + 1);
      onOrdersChanged?.();
      showToast('Nama karyawan diperbarui di Kasbon Bulanan, Riwayat Pesanan & CSV.');
    } catch (error) {
      setNameEditor(prev => prev ? { ...prev, error: error.message } : prev);
      onError(error);
    } finally {
      nameLocked.current = false;
      setNameSaving(false);
    }
  };
  return {kasbonMonth,setKasbonMonth,kasbonYear,setKasbonYear,kasbonCompany,setKasbonCompany,
    kasbonDivision,setKasbonDivision,kasbonOrders,monthlyKasbonMatrix,savingPayments,handleToggleKasbonPayment,
    kasbonNameEditor:visibleNameEditor,kasbonNameSaving:nameSaving,
    openKasbonNameEditor,updateKasbonNameDraft,closeKasbonNameEditor,saveKasbonNameEditor,
    refreshKasbon:() => setRevision(value=>value+1),
    handleExportKasbonCsv,kasbonLoading:isLoggedIn && report.key !== queryKey && failure.key !== queryKey,
    kasbonError:failure.key === queryKey ? failure.message : ''};
}

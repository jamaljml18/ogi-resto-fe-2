"use client";
import { useEffect, useRef, useState } from 'react';
import { orderModel } from '../models/orderModel';
import { createOrderEditDraft, calculateOrderEdit } from '../models/orderEditModel';

export function useOrderEditorPresenter({ token, active, onError, onSaved, showToast }) {
  const [editor, setEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const generation = useRef(0), controller = useRef(null), locked = useRef(false), nextKey = useRef(100);
  useEffect(() => () => { generation.current++; controller.current?.abort(); }, [token, active]);
  const visible = active && editor?.token === token ? editor : null;
  const calculated = calculateOrderEdit(visible?.draft || [], visible?.menus || []);

  const trimmedUserName = String(visible?.userName ?? '').trim();
  const originalUserName = String(visible?.order?.user_name ?? '').trim();
  const customerNameChanged = Boolean(visible?.order) && trimmedUserName !== originalUserName;
  const customerNameError = !visible?.order
    ? ''
    : !trimmedUserName
      ? 'Nama pelanggan wajib diisi.'
      : trimmedUserName.length > 255
        ? 'Nama pelanggan maksimal 255 karakter.'
        : '';
  const nameOnlyEdit = Boolean(visible?.order) && customerNameChanged && !visible.itemsDirty;
  const validationError = customerNameError || (nameOnlyEdit ? '' : calculated.error);

  async function openOrderEditor(number, options = {}) {
    if (!active || !token || locked.current) return;
    const focusField = options?.focusField || '';
    const request = ++generation.current; controller.current?.abort();
    const abort = new AbortController(); controller.current = abort;
    setEditor({number,token,loading:true,order:null,menus:[],draft:[],userName:'',itemsDirty:false,focusField,error:''});
    try {
      const data = await orderModel.getOrderForEditing(number, token, abort.signal);
      if (request !== generation.current || abort.signal.aborted) return;
      if (!data.order || !Number.isSafeInteger(Number(data.order.revision)) || !Array.isArray(data.menus)) throw new Error('Data editor belum lengkap. Periksa migrasi 007 dan muat ulang.');
      nextKey.current = 100;
      setEditor({number,token,loading:false,order:data.order,menus:data.menus,
        draft:createOrderEditDraft(data.order,data.menus),userName:data.order.user_name || '',itemsDirty:false,focusField,error:''});
    } catch (error) {
      if (request !== generation.current || abort.signal.aborted) return;
      setEditor(previous => ({...previous,loading:false,error:error.message})); onError(error);
    }
  }
  function closeOrderEditor() {
    if (locked.current) return;
    generation.current++; controller.current?.abort(); setEditor(null);
  }
  function updateOrderEditorCustomerName(value) {
    if (locked.current) return;
    setEditor(previous => previous ? {...previous,error:'',userName:value} : previous);
  }
  function updateOrderEditorLine(key, field, value) {
    if (locked.current || !['id','qty'].includes(field)) return;
    setEditor(previous => previous ? {...previous,error:'',itemsDirty:true,draft:previous.draft.map(line => line.key === key ? {...line,[field]:value} : line)} : previous);
  }
  function addOrderEditorLine() {
    if (locked.current) return;
    const key = ++nextKey.current;
    setEditor(previous => previous && previous.draft.length < 50 ? {...previous,error:'',itemsDirty:true,draft:[...previous.draft,{key,id:'',qty:'1',originalName:''}]} : previous);
  }
  function removeOrderEditorLine(key) {
    if (locked.current) return;
    setEditor(previous => previous && previous.draft.length > 1 ? {...previous,error:'',itemsDirty:true,draft:previous.draft.filter(line => line.key !== key)} : previous);
  }
  async function saveOrderEditor(event) {
    event?.preventDefault();
    if (!visible?.order || visible.loading || validationError || locked.current) return;
    locked.current = true; setSaving(true); const request = generation.current;
    setEditor(previous => ({...previous,error:''}));
    try {
      const revision = Number(visible.order.revision);
      let result;
      let toastMessage;
      if (nameOnlyEdit) {
        result = await orderModel.editOrderCustomerName(visible.number,{revision,userName:trimmedUserName},token);
        toastMessage = 'Nama pelanggan diperbarui di riwayat pesanan & laporan CSV.';
      } else {
        const payload = customerNameChanged
          ? {revision,items:calculated.items,userName:trimmedUserName}
          : {revision,items:calculated.items};
        result = await orderModel.editOrderItems(visible.number,payload,token);
        toastMessage = customerNameChanged
          ? 'Nama pelanggan & menu pesanan diperbarui.'
          : 'Menu pesanan diperbarui. Total dihitung ulang oleh server.';
      }
      if (!result.success || !result.order) throw new Error('Perubahan belum dikonfirmasi server. Muat ulang riwayat sebelum mencoba lagi.');
      if (request !== generation.current) return;
      setEditor(null); showToast(toastMessage);
      await onSaved?.(result.order);
    } catch (error) {
      if (request !== generation.current) return;
      setEditor(previous => previous ? {...previous,error:error.message} : previous); onError(error);
    } finally { locked.current = false; setSaving(false); }
  }
  return { orderEditor:visible, orderEditorSaving:saving, orderEditorLines:calculated.lines,
    orderEditorTotal:calculated.total, orderEditorValidation:validationError,
    orderEditorNameChanged:customerNameChanged,
    openOrderEditor,closeOrderEditor,updateOrderEditorCustomerName,updateOrderEditorLine,addOrderEditorLine,removeOrderEditorLine,
    saveOrderEditor,reloadOrderEditor:() => visible && openOrderEditor(visible.number,{focusField:visible.focusField}) };
}

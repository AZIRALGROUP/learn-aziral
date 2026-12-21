import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft, Check, ClipboardList, RotateCw } from 'lucide-react'
import { useAuth } from '../../app/contexts/AuthContext'
import { usePageTitle } from '../../app/hooks/usePageTitle'
import { courseName, money, paidApi, statusLabel, type AdminOrder } from './api'
import '../course.css'
import './premium.css'

type OrderList = {orders:AdminOrder[],salesEnabled:boolean}

function OrderCard({order, busy, change}:{
  order:AdminOrder
  busy:boolean
  change:(action:'invoice'|'confirm'|'cancel',body?:object)=>Promise<void>
}) {
  const [reference,setReference]=useState('')
  const [verified,setVerified]=useState(false)
  const [cancel,setCancel]=useState(false)
  return <article className="premium-order">
    <div className="cr-between">
      <h2>{courseName(order.course)}</h2>
      <strong>{money(order.price)}</strong>
    </div>
    <p className="premium-status">{statusLabel[order.status]}</p>
    <p>{order.name} · {order.email}</p>
    <p>Телефон для счёта <a href={'tel:'+order.phone}>{order.phone}</a></p>
    <small>Заявка {order.id} · {new Date(order.created).toLocaleString('ru-RU')}</small>
    {order.status==='requested' && <>
      <p>В Onlinebank откройте QR-платежи, создайте счёт для этого номера на {money(order.price)} и отправьте его клиенту.</p>
      <button className="cr-btn" disabled={busy} onClick={()=>void change('invoice')}>Счёт отправлен</button>
    </>}
    {order.status==='invoiced' && <form onSubmit={event=>{
      event.preventDefault()
      if (verified && reference.trim()) void change('confirm',{paymentRef:reference})
    }}>
      <label className="premium-field">Уникальный номер платежа из Onlinebank
        <input value={reference} onChange={event=>setReference(event.target.value)} required minLength={3} maxLength={128} placeholder="Номер операции"/>
      </label>
      <label className="premium-checkbox">
        <input type="checkbox" checked={verified} onChange={event=>setVerified(event.target.checked)}/>
        <span>Я проверил реальное поступление {money(order.price)} на бизнес-счёт, сверил заказ и оплату.</span>
      </label>
      <button className="cr-btn" type="submit" disabled={busy || !verified || reference.trim().length<3}>
        <Check size={16}/> Подтвердить оплату и открыть курс
      </button>
    </form>}
    {order.status==='paid' && <p className="cr-done"><Check size={16}/> Доступ открыт · платёж {order.paymentRef}</p>}
    {['requested','invoiced'].includes(order.status) && <div className="premium-order-actions">
      {cancel ? <>
        <p>{order.status==='invoiced' ? 'Перед отменой убедитесь в Onlinebank, что счёт отменён и оплата не поступила.' : 'Убедитесь, что счёт не был отправлен и оплата не поступила.'}</p>
        <button disabled={busy} className="cr-plain" onClick={()=>void change('cancel')}>Проверено, отменить заявку</button>
        <button className="cr-plain" onClick={()=>setCancel(false)}>Вернуться</button>
      </> : <button className="cr-plain" onClick={()=>setCancel(true)}>Отменить неоплаченную заявку</button>}
    </div>}
  </article>
}

function Orders() {
  const [data,setData]=useState<OrderList>()
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [approved,setApproved]=useState(false)
  const load=useCallback(async()=>{
    try {
      setData(await paidApi<OrderList>('admin/orders'))
      setError('')
    } catch(e) { setError(e instanceof Error?e.message:'Не удалось загрузить заявки') }
  },[])
  useEffect(()=>{
    void load()
    const timer=window.setInterval(()=>void load(),30000)
    window.addEventListener('focus',load)
    return ()=>{window.clearInterval(timer);window.removeEventListener('focus',load)}
  },[load])
  async function update(path:string,body:object) {
    if (busy) return
    setBusy(true)
    setError('')
    try { await paidApi(path,'POST',body); await load();setApproved(false) }
    catch(e){setError(e instanceof Error?e.message:'Не удалось сохранить изменения')}
    finally {setBusy(false)}
  }
  return <main className="cr">
    <div className="cr-read">
      <nav className="cr-nav cr-between"><Link to="/profile"><ArrowLeft size={17}/> Профиль</Link>
        <button className="cr-plain" disabled={busy} onClick={()=>void load()}><RotateCw size={16}/> Обновить</button></nav>
      <article className="cr-paper">
        <h1>Оплата курсов</h1>
        <p>Безопасность ОС и криптография · 1 990 ₸ за полный курс.</p>
        {error && <p role="alert">{error}</p>}
        {!data ? <p role="status">Загружаем заявки…</p> : <>
          <div className="premium-checkout">
            <h2>{data.salesEnabled ? 'Приём заявок включён' : 'Покупка ожидает подключения Halyk QR'}</h2>
            {data.salesEnabled ?
              <button className="cr-btn cr-light" disabled={busy} onClick={()=>void update('admin/settings',{salesEnabled:false})}>Приостановить новые заявки</button> :
              <>
                <p>Включите приём заявок только после одобрения Halyk QR и проверки, что можете выставить счёт физическому лицу в Onlinebank.</p>
                <label className="premium-checkbox"><input type="checkbox" checked={approved} onChange={event=>setApproved(event.target.checked)}/> Halyk QR подключён, счета доступны</label>
                <button className="cr-btn" disabled={busy || !approved} onClick={()=>void update('admin/settings',{salesEnabled:true})}>Включить покупку курсов</button>
              </>}
          </div>
          <h2><ClipboardList size={19}/> Заявки · {data.orders.length}</h2>
          {!data.orders.length && <p>Новых заявок пока нет.</p>}
          <div className="premium-orders">
            {data.orders.map(order=><OrderCard key={order.id+order.status} order={order} busy={busy}
              change={(action,body={})=>update('admin/orders/'+order.id+'/'+action,body)}/>)}
          </div>
        </>}
      </article>
    </div>
  </main>
}

export default function PaymentOrdersPage() {
  usePageTitle('Оплата курсов')
  const {user,loading}=useAuth()
  if (loading) return <main className="cr" role="status">Проверяем доступ…</main>
  if (user?.role!=='admin') return <Navigate to="/profile" replace/>
  return <Orders key={user.id}/>
}

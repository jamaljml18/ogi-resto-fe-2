'use client';

import React, { memo } from 'react';
import HeritageUiIcon from './HeritageUiIcon';

function OrderModeView({
  orderMode,
  setOrderMode,
  todayName,
  tomorrowName,
  todayDateStr,
  tomorrowDateStr,
  tomorrowIsoDate,
  customDate,
  setCustomDate,
  customDayName,
  customDateStr,
  activeSelectedDay
}) {
  return (
    <div className="order-mode-container">
      <div className="order-mode-segmented">
        <button
          type="button"
          className={`order-mode-btn ${orderMode === 'today' ? 'active' : ''}`}
          onClick={() => setOrderMode('today')}
        >
          <span className="order-mode-icon">
            <HeritageUiIcon name="today" size={20} onDark={orderMode === 'today'} />
          </span>
          <div className="order-mode-info">
            <span className="order-mode-title">Pesan Hari Ini</span>
            <span className="order-mode-desc">
              {todayName}, {todayDateStr}
            </span>
          </div>
        </button>

        <button
          type="button"
          className={`order-mode-btn ${orderMode === 'tomorrow' ? 'active' : ''}`}
          onClick={() => setOrderMode('tomorrow')}
        >
          <span className="order-mode-icon">
            <HeritageUiIcon name="tomorrow" size={20} onDark={orderMode === 'tomorrow'} />
          </span>
          <div className="order-mode-info">
            <span className="order-mode-title">Pre-Order Besok</span>
            <span className="order-mode-desc">
              {tomorrowName}, {tomorrowDateStr}
            </span>
          </div>
        </button>

        <button
          type="button"
          className={`order-mode-btn ${orderMode === 'custom' ? 'active' : ''}`}
          onClick={() => setOrderMode('custom')}
        >
          <span className="order-mode-icon">
            <HeritageUiIcon name="calendar" size={20} onDark={orderMode === 'custom'} />
          </span>
          <div className="order-mode-info">
            <span className="order-mode-title">Pre-Order Bebas</span>
            <span className="order-mode-desc">
              {orderMode === 'custom' && customDate ? `${customDayName}, ${customDateStr}` : 'Pilih Tanggal'}
            </span>
          </div>
        </button>
      </div>

      {orderMode === 'custom' && (
        <div className="custom-date-picker-box">
          <div className="custom-date-picker-content">
            <div className="custom-date-picker-label">
              <span className="custom-date-picker-title heritage-label-with-icon">
                <HeritageUiIcon name="calendar" size={16} />
                <span>Tentukan Tanggal Pengantaran:</span>
              </span>
              <span className="custom-date-picker-sub">Pilih tanggal di muka, menu otomatis mengikuti jadwal hari tersebut</span>
            </div>
            <div className="custom-date-picker-input-wrap">
              <input
                type="date"
                id="custom-order-date-input"
                className="custom-date-input"
                value={customDate || tomorrowIsoDate}
                min={tomorrowIsoDate}
                onChange={(e) => setCustomDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      <div className="order-day-banner" style={{ margin: '10px 0 0' }}>
        <span className="order-day-banner-copy">
          <span className="heritage-inline-icon" aria-hidden="true">
            <HeritageUiIcon
              name={orderMode === 'today' ? 'today' : orderMode === 'tomorrow' ? 'tomorrow' : 'calendar'}
              size={15}
            />
          </span>
          <span>
            {orderMode === 'today'
              ? 'Menampilkan menu siap saji hari ini: '
              : orderMode === 'tomorrow'
              ? 'Menampilkan menu pre-order untuk besok: '
              : `Menampilkan menu pre-order untuk ${customDateStr}: `}
            <strong>{activeSelectedDay}</strong>
          </span>
        </span>
        <span className={`order-day-badge ${orderMode === 'today' ? 'is-live' : ''}`}>
          {orderMode === 'today' && <span className="order-day-live-dot" aria-hidden="true" />}
          {orderMode === 'today' ? 'Pesan Langsung' : orderMode === 'tomorrow' ? 'Booking Besok' : 'Pre-Order Khusus'}
        </span>
      </div>
    </div>
  );
}

export default memo(OrderModeView);

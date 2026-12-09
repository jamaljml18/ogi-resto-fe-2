'use client';

import React from 'react';
import TabletopBackdrop from './TabletopBackdrop';

/**
 * Stage meja makan Ogi Resto dengan ilustrasi tangan pelayan elegan
 * yang menyodorkan karcis login/register ke atas meja dan mengambilnya kembali.
 *
 * phase:
 * - 'standby'    : menunggu WelcomeIntro selesai (karcis di luar kanan layar)
 * - 'presenting' : tangan menyodorkan karcis ke tengah meja lalu mundur lembut
 * - 'idle'       : karcis tenang di atas taplak linen, siap diisi pengguna
 * - 'taking'     : tangan datang kembali, memegang karcis, dan membawanya pergi
 */
export default function ServerHandTicketStage({ phase = 'idle', wide = false, embedded = false, children }) {
  const stage = (
    <div className={`ticket-stage-viewport is-${phase}`}>
      <div className={`ticket-carrier${wide ? ' is-wide' : ''}`}>
        {/* Karcis / kartu tamu Ogi Resto */}
        <div className="ticket-card-frame">
          <span className="ticket-notch ticket-notch-left" aria-hidden="true" />
          <span className="ticket-notch ticket-notch-right" aria-hidden="true" />
          {children}
        </div>

        {/* Tangan pelayan (berlengan jas burgundy, manset putih, & kancing emas) */}
        <div className="server-hand-layer" aria-hidden="true">
            <svg
              className="server-hand-svg"
              viewBox="0 0 320 190"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="ogi-hand-skin" x1="18" y1="44" x2="178" y2="144" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f7d3b2" />
                  <stop offset="56%" stopColor="#e6b68d" />
                  <stop offset="100%" stopColor="#cf976d" />
                </linearGradient>
                <linearGradient id="ogi-hand-thumb" x1="12" y1="68" x2="122" y2="112" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fae0c6" />
                  <stop offset="68%" stopColor="#e8ba93" />
                  <stop offset="100%" stopColor="#ce976e" />
                </linearGradient>
                <linearGradient id="ogi-cuff-white" x1="158" y1="48" x2="212" y2="146" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fffdf9" />
                  <stop offset="62%" stopColor="#f4ece0" />
                  <stop offset="100%" stopColor="#dfd1bc" />
                </linearGradient>
                <linearGradient id="ogi-sleeve-burgundy" x1="194" y1="34" x2="318" y2="162" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#8f2c44" />
                  <stop offset="54%" stopColor="#6c1c30" />
                  <stop offset="100%" stopColor="#49101f" />
                </linearGradient>
                <radialGradient id="ogi-cufflink-gold" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#fff3cf" />
                  <stop offset="55%" stopColor="#d8a85a" />
                  <stop offset="100%" stopColor="#8a5f22" />
                </radialGradient>
              </defs>

              {/* Bayangan lembut tangan di atas meja / pinggir karcis */}
              <path
                d="M32 108C58 100 116 96 176 112L318 148L318 184L168 164C110 156 54 148 26 128C18 122 20 112 32 108Z"
                fill="#2e160a"
                fillOpacity="0.18"
              />

              {/* Jari-jari penyangga di sisi bawah karcis */}
              <path
                d="M52 114C66 106 114 96 164 98L166 138C122 142 74 140 50 132C40 128 42 118 52 114Z"
                fill="#d6a076"
                stroke="#b77f57"
                strokeWidth="1.2"
              />

              {/* Punggung telapak & pergelangan tangan */}
              <path
                d="M78 72C102 62 138 58 176 64L182 132C142 138 104 134 78 120C62 111 60 80 78 72Z"
                fill="url(#ogi-hand-skin)"
                stroke="#be8860"
                strokeWidth="1.3"
              />

              {/* Ibu jari menjepit lembut tepi kanan karcis */}
              <path
                d="M16 86C14 75 26 67 44 68C70 69 96 74 122 80C128 91 124 106 110 110C84 114 54 110 30 103C19 100 17 93 16 86Z"
                fill="url(#ogi-hand-thumb)"
                stroke="#bd875f"
                strokeWidth="1.35"
                strokeLinejoin="round"
              />
              {/* Kuku & garis sendi ibu jari halus */}
              <path
                d="M22 85C22 79 29 75 37 76C39 81 38 89 34 94C27 94 22 90 22 85Z"
                fill="#fcebd9"
                fillOpacity="0.72"
              />
              <path
                d="M66 80C68 86 67 93 64 98"
                stroke="#c58f67"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.65"
              />
              <path
                d="M42 76C64 76 88 80 108 85"
                stroke="#fff4e4"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.45"
              />

              {/* Manset kemeja putih bersih */}
              <path
                d="M166 56L206 49L216 146L174 142C168 114 164 84 166 56Z"
                fill="url(#ogi-cuff-white)"
                stroke="#cbb89c"
                strokeWidth="1.3"
              />
              <path
                d="M174 62L180 136"
                stroke="#e2d4be"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              {/* Kancing manset emas */}
              <circle cx="192" cy="118" r="5.2" fill="url(#ogi-cufflink-gold)" stroke="#845a20" strokeWidth="1" />

              {/* Lengan jas pelayan Ogi Resto burgundy dengan trim emas */}
              <path
                d="M198 44L320 26L320 166L208 152C202 118 198 80 198 44Z"
                fill="url(#ogi-sleeve-burgundy)"
                stroke="#3d0c19"
                strokeWidth="1.4"
              />
              {/* Aksen garis benang emas pada ujung lengan jas */}
              <path
                d="M210 47L219 149"
                stroke="#e6c27a"
                strokeWidth="2.2"
                strokeOpacity="0.78"
              />
              <path
                d="M217 46L226 150"
                stroke="#e6c27a"
                strokeWidth="0.9"
                strokeOpacity="0.45"
              />
              {/* Lipatan kain jas lembut */}
              <path
                d="M238 66C262 62 288 60 314 58"
                stroke="#a83d57"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.42"
              />
              <path
                d="M244 128C270 132 294 134 316 136"
                stroke="#320914"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.45"
              />
            </svg>
          </div>
        </div>
      </div>
  );

  if (embedded) return stage;

  return (
    <main className="dining-table-surface customer-auth-table-shell">
      <TabletopBackdrop />
      {stage}
    </main>
  );
}

// ============================================
// Super-App Wallet (Placeholder)
// ============================================

import { icon } from '../utils/icons.js';
import { formatCurrency } from '../utils/format.js';
import { Auth } from '../auth.js';
import { setPageTitle } from '../components/topbar.js';

export async function render() {
  setPageTitle('Wallet');
  const user = Auth.getCurrentUser() || {};
  const walletNum = (user.userId || user.id || '001').replace('USR-', '');

  return `
    <div class="page-header">
      <div>
        <div class="page-header__title">Arttha Wallet</div>
        <div class="page-header__subtitle">Your digital wallet for everyday payments</div>
      </div>
    </div>

    <!-- Wallet Balance Card -->
    <div class="grid-3 mb-6">
      <div class="card" style="grid-column:1/3">
        <div class="card__body" style="background:linear-gradient(135deg,var(--color-primary),var(--color-accent));color:#fff;border-radius:var(--radius-lg);padding:32px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px">
            <div style="font-size:14px;opacity:0.85">Available Balance</div>
            <div style="width:40px;height:40px;border-radius:10px;background:rgba(255,255,255,0.15);display:flex;align-items:center;justify-content:center">
              ${icon('wallet', 22)}
            </div>
          </div>
          <div style="font-size:36px;font-weight:700;margin-bottom:8px">${formatCurrency(15420.50, 'AED')}</div>
          <div style="font-size:13px;opacity:0.75">Wallet ID: WAL-${walletNum}-001</div>
        </div>
      </div>

      <div class="card">
        <div class="card__body" style="text-align:center;padding:24px">
          <div style="width:120px;height:120px;border-radius:12px;background:var(--color-bg-secondary);margin:0 auto 16px;display:flex;align-items:center;justify-content:center;border:2px dashed var(--color-border)">
            ${icon('qrCode', 48)}
          </div>
          <div style="font-size:13px;font-weight:500">My QR Code</div>
          <div style="font-size:11px;color:var(--color-text-tertiary)">Scan to receive payment</div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="grid-4 mb-6">
      ${[
        { label: 'Top Up', icon: 'plus', color: 'primary', badge: '' },
        { label: 'Send Money', icon: 'send', color: 'accent', badge: '' },
        { label: 'QR Pay', icon: 'qrCode', color: 'success', badge: '' },
        { label: 'Request', icon: 'download', color: 'warning', badge: '' },
      ].map(a => `
        <div class="card card--hoverable" style="cursor:pointer">
          <div class="card__body" style="text-align:center;padding:24px">
            <div style="width:52px;height:52px;border-radius:14px;background:var(--color-${a.color}-50);color:var(--color-${a.color});display:flex;align-items:center;justify-content:center;margin:0 auto 12px">
              ${icon(a.icon, 24)}
            </div>
            <div style="font-size:14px;font-weight:500">${a.label}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <!-- Recent Activity & Linked Cards -->
    <div class="grid-2 mb-6">
      <div class="card">
        <div class="card__header"><span class="card__title">Recent Wallet Activity</span></div>
        <div class="card__body" style="padding:0">
          ${[
            { desc: 'Coffee Shop - Al Wahda Mall', amount: -12.50, time: '2 hours ago', icon: 'shoppingBag' },
            { desc: 'Top Up from Savings', amount: 500, time: 'Yesterday', icon: 'plus' },
            { desc: 'Careem Ride', amount: -32.00, time: 'Yesterday', icon: 'activity' },
            { desc: 'Du Mobile Recharge', amount: -55.00, time: '2 days ago', icon: 'globe' },
            { desc: 'Received from Ahmed K.', amount: 250, time: '3 days ago', icon: 'download' },
          ].map(tx => `
            <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-bottom:1px solid var(--color-border)">
              <div style="width:36px;height:36px;border-radius:10px;background:var(--color-${tx.amount > 0 ? 'success' : 'danger'}-50);color:var(--color-${tx.amount > 0 ? 'success' : 'danger'});display:flex;align-items:center;justify-content:center;flex-shrink:0">
                ${icon(tx.icon, 18)}
              </div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:500">${tx.desc}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">${tx.time}</div>
              </div>
              <div style="font-weight:600;font-size:14px;color:var(--color-${tx.amount > 0 ? 'success' : 'text-primary'})">${tx.amount > 0 ? '+' : ''}${formatCurrency(Math.abs(tx.amount), 'AED')}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <!-- Linked Cards -->
        <div class="card mb-4">
          <div class="card__header"><span class="card__title">Linked Cards</span></div>
          <div class="card__body">
            <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--color-bg-secondary);border-radius:var(--radius-md);margin-bottom:12px">
              <div style="width:40px;height:28px;border-radius:4px;background:linear-gradient(135deg,#1a365d,#2a4a7f);display:flex;align-items:center;justify-content:center">
                ${icon('creditCard', 18)}
              </div>
              <div style="flex:1">
                <div style="font-size:13px;font-weight:500">Arttha Debit Card</div>
                <div style="font-size:11px;color:var(--color-text-tertiary)">**** 4521</div>
              </div>
              <span class="badge badge--success">Active</span>
            </div>
            <button class="btn btn--secondary btn--sm btn--block">${icon('plus', 14)} Add Card</button>
          </div>
        </div>

        <!-- Promotions -->
        <div class="card">
          <div class="card__header"><span class="card__title">Offers</span></div>
          <div class="card__body">
            ${[
              { title: '10% Cashback at Carrefour', expiry: 'Expires Mar 31', color: 'success' },
              { title: 'Free transfer to any bank', expiry: 'Expires Apr 15', color: 'accent' },
            ].map(offer => `
              <div style="padding:12px;background:var(--color-${offer.color}-50);border-radius:var(--radius-md);margin-bottom:8px">
                <div style="font-size:13px;font-weight:600;color:var(--color-${offer.color}-dark)">${offer.title}</div>
                <div style="font-size:11px;color:var(--color-text-tertiary);margin-top:4px">${offer.expiry}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Coming Soon Banner -->
    <div class="card" style="border:2px dashed var(--color-border)">
      <div class="card__body" style="text-align:center;padding:32px">
        <div style="font-size:32px;margin-bottom:8px">${icon('star', 32)}</div>
        <div style="font-size:18px;font-weight:600;margin-bottom:4px">More Wallet Features Coming Soon</div>
        <div style="font-size:14px;color:var(--color-text-secondary);max-width:500px;margin:0 auto">
          Bill splitting, recurring payments, loyalty rewards, and integration with Arttha Marketplace are on the way.
        </div>
      </div>
    </div>
  `;
}
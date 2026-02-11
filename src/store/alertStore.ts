import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Alert, AlertStatus, WebhookLog } from '../types';

interface AlertState {
  alerts: Alert[];
  webhookLogs: WebhookLog[];
  addAlert: (alert: Alert) => void;
  updateStatus: (id: string, status: AlertStatus) => void;
  updateNotes: (id: string, notes: string) => void;
  sendWebhook: (alertId: string) => void;
  getAlert: (id: string) => Alert | undefined;
  resetAlerts: () => void;
}

export const useAlertStore = create<AlertState>()(
  persist(
    (set, get) => ({
      alerts: [],
      webhookLogs: [],

      addAlert: (alert) =>
        set((s) => {
          // Don't add duplicate alerts (same symbol within 5 minutes)
          const exists = s.alerts.some(
            (a) =>
              a.symbol === alert.symbol &&
              Math.abs(new Date(a.timestamp).getTime() - new Date(alert.timestamp).getTime()) < 5 * 60 * 1000,
          );
          if (exists) return s;
          return { alerts: [alert, ...s.alerts] };
        }),

      updateStatus: (id, status) =>
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, status } : a)),
        })),

      updateNotes: (id, notes) =>
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === id ? { ...a, analystNotes: notes } : a)),
        })),

      sendWebhook: (alertId) => {
        const alert = get().alerts.find((a) => a.id === alertId);
        if (!alert) return;
        const log: WebhookLog = {
          id: `WH-${Date.now()}`,
          timestamp: new Date().toISOString(),
          alertId,
          payload: JSON.stringify(alert, null, 2),
          status: 'sent',
        };
        set((s) => ({ webhookLogs: [log, ...s.webhookLogs] }));
      },

      getAlert: (id) => get().alerts.find((a) => a.id === id),

      resetAlerts: () => set({ alerts: [], webhookLogs: [] }),
    }),
    { name: 'bse_demo_alerts' },
  ),
);

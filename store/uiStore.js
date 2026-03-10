import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * UI Store
 * Manages UI state including sidebar, modals, theme, and notifications
 */
const useUIStore = create(
  persist(
    (set, get) => ({
      // State
      sidebar: {
        isOpen: true,
        isPinned: false,
        activeSection: null,
      },
      theme: 'light', // 'light' | 'dark' | 'system'
      modals: {
        uploadPaper: false,
        createSession: false,
        analysisSettings: false,
        userProfile: false,
        settings: false,
      },
      notifications: [],
      toast: null,
      isFullscreen: false,
      layout: 'default', // 'default' | 'compact' | 'wide'
      breadcrumbs: [],

      // Actions - Sidebar
      toggleSidebar: () => {
        set((state) => ({
          sidebar: {
            ...state.sidebar,
            isOpen: !state.sidebar.isOpen,
          },
        }));
      },

      openSidebar: () => {
        set((state) => ({
          sidebar: {
            ...state.sidebar,
            isOpen: true,
          },
        }));
      },

      closeSidebar: () => {
        set((state) => ({
          sidebar: {
            ...state.sidebar,
            isOpen: false,
          },
        }));
      },

      toggleSidebarPin: () => {
        set((state) => ({
          sidebar: {
            ...state.sidebar,
            isPinned: !state.sidebar.isPinned,
          },
        }));
      },

      setActiveSidebarSection: (section) => {
        set((state) => ({
          sidebar: {
            ...state.sidebar,
            activeSection: section,
          },
        }));
      },

      // Actions - Theme
      setTheme: (theme) => {
        set({ theme });

        // Apply theme to document
        if (typeof window !== 'undefined') {
          const root = window.document.documentElement;
          root.classList.remove('light', 'dark');

          if (theme === 'system') {
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            root.classList.add(systemTheme);
          } else {
            root.classList.add(theme);
          }
        }
      },

      toggleTheme: () => {
        const { theme } = get();
        const newTheme = theme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
      },

      // Actions - Modals
      openModal: (modalName) => {
        set((state) => ({
          modals: {
            ...state.modals,
            [modalName]: true,
          },
        }));
      },

      closeModal: (modalName) => {
        set((state) => ({
          modals: {
            ...state.modals,
            [modalName]: false,
          },
        }));
      },

      closeAllModals: () => {
        set((state) => ({
          modals: Object.keys(state.modals).reduce((acc, key) => {
            acc[key] = false;
            return acc;
          }, {}),
        }));
      },

      // Actions - Notifications
      addNotification: (notification) => {
        const id = Date.now().toString();
        const newNotification = {
          id,
          timestamp: new Date().toISOString(),
          read: false,
          ...notification,
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications],
        }));

        return id;
      },

      markNotificationAsRead: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.map((notif) =>
            notif.id === notificationId ? { ...notif, read: true } : notif
          ),
        }));
      },

      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((notif) => ({ ...notif, read: true })),
        }));
      },

      removeNotification: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.filter((notif) => notif.id !== notificationId),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      // Actions - Toast
      showToast: (message, type = 'info', duration = 3000) => {
        const toastId = Date.now().toString();
        set({
          toast: {
            id: toastId,
            message,
            type, // 'success' | 'error' | 'warning' | 'info'
            duration,
          },
        });

        // Auto-hide toast after duration
        if (duration > 0) {
          setTimeout(() => {
            const { toast } = get();
            if (toast?.id === toastId) {
              set({ toast: null });
            }
          }, duration);
        }
      },

      hideToast: () => {
        set({ toast: null });
      },

      // Actions - Layout
      toggleFullscreen: () => {
        set((state) => ({
          isFullscreen: !state.isFullscreen,
        }));

        if (typeof window !== 'undefined') {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
          } else {
            document.exitFullscreen();
          }
        }
      },

      setLayout: (layout) => {
        set({ layout });
      },

      // Actions - Breadcrumbs
      setBreadcrumbs: (breadcrumbs) => {
        set({ breadcrumbs });
      },

      addBreadcrumb: (breadcrumb) => {
        set((state) => ({
          breadcrumbs: [...state.breadcrumbs, breadcrumb],
        }));
      },

      clearBreadcrumbs: () => {
        set({ breadcrumbs: [] });
      },
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        sidebar: state.sidebar,
        theme: state.theme,
        layout: state.layout,
      }),
    }
  )
);

export default useUIStore;

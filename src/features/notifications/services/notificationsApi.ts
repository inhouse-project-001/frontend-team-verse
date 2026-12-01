import { baseApi } from '@/services/api/baseApi';
import type { NotificationItem } from '@/types/api';

export const notificationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Expected endpoint: /notifications – Expected method: GET – Expected response: NotificationItem[]
    getNotifications: build.query<NotificationItem[], void>({
      query: () => '/notifications',
      providesTags: ['Notifications'],
    }),
    // TODO(BACKEND): Expected endpoint: /notifications/read-all – Expected method: POST
    markAllNotificationsRead: build.mutation<{ ok: boolean }, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const { useGetNotificationsQuery, useMarkAllNotificationsReadMutation } = notificationsApi;

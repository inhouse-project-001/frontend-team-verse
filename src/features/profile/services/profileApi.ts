import { baseApi } from '@/services/api/baseApi';
import type { UserProfile } from '@/types/api';

export interface UpdateProfileBody {
  aboutMe: string;
  /** Comma-separated text – the ERD stores skills as one text column. */
  skills: string;
}

export const profileApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Replace mock implementation with the actual API endpoint.
    // Expected endpoint: /users/{id}
    // Expected method: GET
    // Expected response: UserProfile (person + designation + department path + manager + teams)
    getProfile: build.query<UserProfile, number>({
      query: (id) => `/users/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Profile', id }],
    }),
    // TODO(BACKEND): Expected endpoint: /users/me – Expected method: PATCH
    // Expected request: UpdateProfileBody (ONLY aboutMe and skills are user-editable)
    // Expected response: UserProfile
    updateMyProfile: build.mutation<UserProfile, UpdateProfileBody>({
      query: (body) => ({ url: '/users/me', method: 'PATCH', body }),
      invalidatesTags: (r) => [{ type: 'Profile', id: r?.id }, 'Dashboard', 'Hierarchy', 'Team'],
    }),
  }),
});

export const { useGetProfileQuery, useUpdateMyProfileMutation } = profileApi;

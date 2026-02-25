import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { UserProfile, Match, FreeMessage, Notification, Gender } from '../backend';
import { ExternalBlob } from '../backend';
import { Principal } from '@dfinity/principal';

// ─── Profile ────────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      try {
        return await actor.getCallerUserProfile();
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useRegisterUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      displayName: string;
      age: bigint;
      gender: Gender;
      bio: string;
      interests: string[];
      location: string;
      preferredGender: Gender;
      ageRange: [bigint, bigint];
      photoFiles?: File[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.registerUser(
        params.displayName,
        params.age,
        params.gender,
        params.bio,
        params.interests,
        params.location,
        params.preferredGender,
        params.ageRange
      );

      // Upload photos after registration
      if (params.photoFiles && params.photoFiles.length > 0) {
        for (const file of params.photoFiles) {
          const arrayBuffer = await file.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          const blob = ExternalBlob.fromBytes(bytes);
          await actor.uploadProfilePhoto(blob);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      profile: UserProfile;
      newPhotoFiles?: File[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(params.profile);

      if (params.newPhotoFiles && params.newPhotoFiles.length > 0) {
        for (const file of params.newPhotoFiles) {
          const arrayBuffer = await file.arrayBuffer();
          const bytes = new Uint8Array(arrayBuffer);
          const blob = ExternalBlob.fromBytes(bytes);
          await actor.uploadProfilePhoto(blob);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useUpdateVisibility() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (isVisible: boolean) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateVisibility(isVisible);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ─── Discovery ───────────────────────────────────────────────────────────────

export function useDiscoveryFeed() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile[]>({
    queryKey: ['discoveryFeed'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getDiscoveryFeed();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useLikeUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (likedUserPrincipal: Principal): Promise<boolean> => {
      if (!actor) throw new Error('Actor not available');
      return await actor.likeUser(likedUserPrincipal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discoveryFeed'] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });
}

// ─── Matches ─────────────────────────────────────────────────────────────────

export function useMatches() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Match[]>({
    queryKey: ['matches'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getMatches();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetUserProfile(principal: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserProfile | null>({
    queryKey: ['userProfile', principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal || !identity) return null;
      try {
        return await actor.getUserProfile(principal);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !actorFetching && !!principal && !!identity,
  });
}

// ─── Messages ────────────────────────────────────────────────────────────────

export function useMessages(chatUser: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FreeMessage[]>({
    queryKey: ['messages', chatUser?.toString()],
    queryFn: async () => {
      if (!actor || !chatUser) return [];
      try {
        return await actor.getMessages(chatUser);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!chatUser,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { receiver: Principal; text: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.sendMessage(params.receiver, params.text);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['messages', variables.receiver.toString()] });
    },
  });
}

// ─── Notifications ───────────────────────────────────────────────────────────

export function useNotifications() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getNotifications();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 15000,
  });
}

// ─── Block User ──────────────────────────────────────────────────────────────

export function useBlockUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userPrincipal: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.blockUser(userPrincipal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discoveryFeed'] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    },
  });
}

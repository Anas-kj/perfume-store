import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { api, errorMessage } from '../../lib/api'
import type { Cart, WishlistItem } from '../../types/api'
import { useAuth } from '../auth/useAuth'

const CART = ['cart']
const WISHLIST = ['wishlist']

export function useCart() {
  const { user } = useAuth()
  return useQuery({
    queryKey: CART,
    queryFn: async () => (await api.get<Cart>('/cart')).data,
    enabled: user !== null,
  })
}

export function useWishlist() {
  const { user } = useAuth()
  return useQuery({
    queryKey: WISHLIST,
    queryFn: async () => (await api.get<WishlistItem[]>('/wishlist')).data,
    enabled: user !== null,
  })
}

/** Every cart endpoint answers with the whole cart, so the cache is replaced directly. */
function useCartMutation<T>(send: (input: T) => Promise<{ data: Cart }>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: T) => (await send(input)).data,
    onSuccess: (cart) => {
      queryClient.setQueryData(CART, cart)
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (error) => {
      toast.error(errorMessage(error))
      void queryClient.invalidateQueries({ queryKey: CART })
    },
  })
}

export const useUpdateCartItem = () =>
  useCartMutation(({ id, quantity }: { id: number; quantity: number }) =>
    api.put<Cart>(`/cart/items/${id}`, { quantity }),
  )

export const useRemoveCartItem = () =>
  useCartMutation((id: number) => api.delete<Cart>(`/cart/items/${id}`))

export const useClearCart = () => useCartMutation(() => api.delete<Cart>('/cart'))

export function useMoveToCart() {
  const queryClient = useQueryClient()
  const move = useCartMutation((perfumeId: number) =>
    api.post<Cart>(`/cart/from-wishlist/${perfumeId}`),
  )
  return {
    isPending: move.isPending,
    move: (item: WishlistItem) =>
      move.mutate(item.perfumeId, {
        onSuccess: () => toast.success(`${item.perfumeName} moved to your cart`),
        onSettled: () => queryClient.invalidateQueries({ queryKey: WISHLIST }),
      }),
  }
}

/** Runs an action for signed-in customers and sends everyone else to log in first. */
function useRequireLogin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  return (action: () => void) => {
    if (user) action()
    else navigate('/login', { state: { from: pathname + search } })
  }
}

type Named = { id: number; name: string }

export function useAddToCart() {
  const requireLogin = useRequireLogin()
  const navigate = useNavigate()
  const add = useCartMutation((input: { perfumeId: number; quantity: number }) =>
    api.post<Cart>('/cart/items', input),
  )
  return {
    isPending: add.isPending,
    addToCart: (perfume: Named, quantity = 1) =>
      requireLogin(() =>
        add.mutate(
          { perfumeId: perfume.id, quantity },
          {
            onSuccess: () =>
              toast.success(`${perfume.name} added to your cart`, {
                action: { label: 'View cart', onClick: () => navigate('/cart') },
              }),
          },
        ),
      ),
  }
}

export function useWishlistToggle(perfume: Named) {
  const requireLogin = useRequireLogin()
  const queryClient = useQueryClient()
  const wishlist = useWishlist()
  const saved = wishlist.data?.some((item) => item.perfumeId === perfume.id) ?? false

  const change = useMutation({
    mutationFn: () =>
      saved
        ? api.delete(`/wishlist/${perfume.id}`)
        : api.post('/wishlist', { perfumeId: perfume.id }),
    onSuccess: () =>
      toast.success(
        saved ? `${perfume.name} removed from your wishlist` : `${perfume.name} saved to your wishlist`,
      ),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: WISHLIST }),
        queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
      ]),
  })

  return {
    saved,
    isPending: change.isPending,
    toggle: () => requireLogin(() => change.mutate()),
  }
}

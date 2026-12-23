import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from '../../lib/api'
import type { Brand, Category, PagedResult, Perfume, PerfumeDetail, Review } from '../../types/api'

export type PerfumeQuery = {
  q?: string
  brandId?: number
  categoryId?: number
  minPrice?: string
  maxPrice?: string
  concentration?: string
  sort?: string
  page?: number
  pageSize?: number
  includeInactive?: boolean
}

export const usePerfumes = (params: PerfumeQuery, enabled = true) =>
  useQuery({
    queryKey: ['perfumes', 'list', params],
    queryFn: async () => (await api.get<PagedResult<Perfume>>('/perfumes', { params })).data,
    placeholderData: keepPreviousData,
    enabled,
  })

export const usePerfume = (slug: string) =>
  useQuery({
    queryKey: ['perfumes', 'detail', slug],
    queryFn: async () =>
      (await api.get<PerfumeDetail>(`/perfumes/${encodeURIComponent(slug)}`)).data,
  })

export const useBrands = () =>
  useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await api.get<Brand[]>('/brands')).data,
  })

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<Category[]>('/categories')).data,
  })

const reviewsQuery = (perfumeId: number) => ({
  queryKey: ['reviews', perfumeId],
  queryFn: async () => (await api.get<Review[]>(`/perfumes/${perfumeId}/reviews`)).data,
})

export const useReviews = (perfumeId: number) => useQuery(reviewsQuery(perfumeId))

/** The latest review of each of the highest-rated perfumes. */
export function useTopReviews() {
  const rated = usePerfumes({ sort: 'rating', pageSize: 4 }).data?.items ?? []
  const perfumes = rated.filter((perfume) => perfume.reviewCount > 0)
  const results = useQueries({ queries: perfumes.map((perfume) => reviewsQuery(perfume.id)) })
  return perfumes.flatMap((perfume, index) => {
    const review = results[index].data?.find((candidate) => candidate.comment)
    return review ? [{ review, perfume }] : []
  })
}

function useReviewMutation<T>(send: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    // Not awaited: the refresh can unmount the caller, which would drop its own onSuccess.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews'] })
      void queryClient.invalidateQueries({ queryKey: ['perfumes'] })
    },
  })
}

export const useCreateReview = (perfumeId: number) =>
  useReviewMutation((input: { rating: number; comment: string }) =>
    api.post(`/perfumes/${perfumeId}/reviews`, input),
  )

export const useDeleteReview = () =>
  useReviewMutation((reviewId: number) => api.delete(`/reviews/${reviewId}`))

export type CatalogResource = 'perfumes' | 'brands' | 'categories'

/** Perfume lists show brand and category names (and vice versa counts), so all refresh together. */
function useCatalogMutation<T>(send: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: () => {
      void queryClient.invalidateQueries()
    },
  })
}

export const useSaveCatalogItem = (resource: CatalogResource, id?: number) =>
  useCatalogMutation((input: object) =>
    id === undefined ? api.post(`/${resource}`, input) : api.put(`/${resource}/${id}`, input),
  )

export const useDeleteCatalogItem = (resource: CatalogResource) =>
  useCatalogMutation((id: number) => api.delete(`/${resource}/${id}`))

import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { AxiosError } from 'axios';
import { catchError, firstValueFrom } from 'rxjs';
import type { GetProductsQueryDto } from './dto/get-products-query.dto';
import type { SearchProductsQueryDto } from './dto/search-products-query.dto';
import type { Product, ProductsResponse } from './types/product';
import { Category } from './types/category';

@Injectable()
export class ProductsService {
  private readonly baseUrl = 'https://dummyjson.com/products';

  constructor(private readonly httpService: HttpService) {}

  async findAll(query: GetProductsQueryDto): Promise<ProductsResponse> {
    return this.fetchProducts<ProductsResponse>(this.baseUrl, query);
  }

  async search(query: SearchProductsQueryDto): Promise<ProductsResponse> {
    const { q, limit = 30, skip = 0, ...restQuery } = query;

    const response = await this.fetchProducts<ProductsResponse>(
      `${this.baseUrl}/search`,
      {
        ...restQuery,
        q,
        limit: 0,
        skip: 0,
      },
    );

    if (!q || !q.trim()) {
      return {
        ...response,
        products: response.products.slice(skip, skip + limit),
        total: response.products.length,
        skip,
        limit,
      };
    }

    const normalizedQuery = q.toLowerCase().trim();
    const filteredByTitle = response.products.filter((product) =>
      product.title?.toLowerCase().includes(normalizedQuery),
    );

    return {
      ...response,
      products: filteredByTitle.slice(skip, skip + limit),
      total: filteredByTitle.length,
      skip,
      limit,
    };
  }

  async findAllCategories(): Promise<Category[]> {
    return this.fetchProducts<Category[]>(`${this.baseUrl}/categories`);
  }

  async findByCategory(
    category: string,
    query: GetProductsQueryDto,
  ): Promise<ProductsResponse> {
    return this.fetchProducts<ProductsResponse>(
      `${this.baseUrl}/category/${encodeURIComponent(category)}`,
      query,
    );
  }

  async findOne(id: number): Promise<Product> {
    return this.fetchProducts<Product>(`${this.baseUrl}/${id}`);
  }

  private async fetchProducts<T>(url: string, params?: object): Promise<T> {
    const { data } = await firstValueFrom(
      this.httpService.get<T>(url, { params }).pipe(
        catchError((error: AxiosError) => {
          const status = error.response?.status ?? HttpStatus.BAD_GATEWAY;
          const message =
            (error.response?.data as { message?: string })?.message ??
            'Failed to fetch products';
          throw new HttpException(message, status);
        }),
      ),
    );
    return data;
  }
}

import axios, { AxiosInstance } from 'axios';

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export class FakeStoreClient {
  private readonly http: AxiosInstance;
  private readonly retries: number;
  private readonly baseDelayMs: number;

  constructor(baseURL: string, timeoutMs: number, retries = 3, baseDelayMs = 300) {
    this.http = axios.create({
      baseURL,
      timeout: timeoutMs,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9,pt-BR;q=0.8',
        Referer: 'https://fakestoreapi.com/',
        Origin: 'https://fakestoreapi.com',
      },
    });
    this.retries = retries;
    this.baseDelayMs = baseDelayMs;
  }

  private async withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastErr: any;
    for (let attempt = 0; attempt < this.retries; attempt++) {
      try {
        return await fn();
      } catch (e: any) {
        lastErr = e;
        if (e?.response?.status === 404) throw e;
        if (e?.response?.status && e.response.status >= 400 && e.response.status < 500) break;
        await sleep(this.baseDelayMs * Math.pow(2, attempt));
      }
    }
    throw lastErr;
  }

  async getProductById(id: number): Promise<any | null> {
    return this.withRetry(async () => {
      const res = await this.http.get(`/products/${id}`);
      return res.data;
    }).catch((e) => {
      if (e?.response?.status === 404) return null;
      throw e;
    });
  }

  async getProducts(): Promise<any[]> {
    return this.withRetry(async () => {
      const res = await this.http.get(`/products`);
      return Array.isArray(res.data) ? res.data : [];
    });
  }
}

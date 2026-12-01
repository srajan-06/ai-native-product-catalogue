import { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';

const API_BASE_URL = 'http://localhost:3000/api';

interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  rating: number;
}

type View =
  | { page: 'home' }
  | { page: 'category'; category: string }
  | { page: 'product'; productId: number };

type EnquiryStatus = 'idle' | 'sending' | 'success' | 'error';

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

function EnquiryForm({ productId }: { productId: number }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<EnquiryStatus>('idle');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');

    try {
      const response = await fetch(`${API_BASE_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          message: message.trim()
        })
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Request failed: ${response.status}`);
      }

      setStatus('success');
    } catch (error) {
      console.error('Enquiry submission failed:', error);
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <p className="enquiry-success" role="status">
        Thank you. Your enquiry has been received.
      </p>
    );
  }

  return (
    <form className="enquiry-form" onSubmit={submit}>
      <h2>Enquire about this product</h2>

      <label>
        Name
        <input
          required
          minLength={2}
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
        />
      </label>

      <label>
        Email
        <input
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
      </label>

      <label>
        Phone (optional)
        <input
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          autoComplete="tel"
        />
      </label>

      <label>
        Message (optional)
        <textarea
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>

      {status === 'error' && (
        <p className="error" role="alert">
          Could not submit your enquiry. Please try again.
        </p>
      )}

      <button className="submit-enquiry" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Submit enquiry'}
      </button>
    </form>
  );
}

function App() {
  const [view, setView] = useState<View>({ page: 'home' });
  const [categories, setCategories] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getJson<string[]>(`${API_BASE_URL}/categories`)
      .then((items) => {
        if (!cancelled) setCategories(items);
      })
      .catch((requestError) => {
        console.error('Categories request failed:', requestError);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setLoading(true);
      setError(null);
      setSelectedProduct(null);

      try {
        if (view.page === 'product') {
          const product = await getJson<Product>(
            `${API_BASE_URL}/products/${view.productId}`
          );

          if (!cancelled) setSelectedProduct(product);
          return;
        }

        if (view.page === 'category') {
          const items = await getJson<Product[]>(
            `${API_BASE_URL}/categories/${encodeURIComponent(view.category)}/products`
          );

          if (!cancelled) {
            const topRated = [...items]
              .sort((a, b) => b.rating - a.rating)
              .slice(0, 5);

            setProducts(items);
            setFeatured(topRated);
          }
          return;
        }

        if (searchTerm !== null) {
          const items = await getJson<Product[]>(
            `${API_BASE_URL}/products?q=${encodeURIComponent(searchTerm)}`
          );

          if (!cancelled) {
            setProducts(items);
            setFeatured([]);
          }
          return;
        }

        const [allProducts, featuredProducts] = await Promise.all([
          getJson<Product[]>(`${API_BASE_URL}/products`),
          getJson<Product[]>(`${API_BASE_URL}/products/featured`)
        ]);

        if (!cancelled) {
          setProducts(allProducts);
          setFeatured(featuredProducts);
        }
      } catch (requestError) {
        console.error('Product request failed:', requestError);

        if (!cancelled) {
          setError('Could not load products. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [view, searchTerm]);

  function goHome() {
    setSearchTerm(null);
    setSearchInput('');
    setView({ page: 'home' });
  }

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setView({ page: 'home' });
    setSearchTerm(searchInput.trim());
  }

  function openCategory(category: string) {
    setSearchTerm(null);
    setSearchInput('');
    setView({ page: 'category', category });
  }

  function openProduct(product: Product) {
    setView({ page: 'product', productId: product.id });
  }

  const heading =
    view.page === 'product'
      ? 'Product details'
      : searchTerm !== null
        ? `Search results for “${searchTerm}”`
        : view.page === 'category'
          ? view.category
          : 'Featured products';

  return (
    <div className="app">
      <header className="site-header">
        <button className="brand" onClick={goHome} aria-label="Go to home">
          Officeworks <span>Catalogue</span>
        </button>

        <form className="search" onSubmit={search}>
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
          />
          <button type="submit">Search</button>
        </form>
      </header>

      <nav className="category-nav" aria-label="Product categories">
        <button onClick={goHome}>Home</button>
        {categories.map((category) => (
          <button key={category} onClick={() => openCategory(category)}>
            {category}
          </button>
        ))}
      </nav>

      <main className="content">
        {view.page === 'product' && selectedProduct ? (
          <ProductDetails
            product={selectedProduct}
            onBack={goHome}
          />
        ) : (
          <>
            <div className="page-heading">
              <p className="eyebrow">
                {view.page === 'category' ? 'SHOP BY CATEGORY' : 'DISCOVER'}
              </p>
              <h1>{heading}</h1>
              <p>Browse our collection and find something you’ll love.</p>
            </div>

            {loading && <p className="message">Loading products…</p>}
            {error && <p className="message error">{error}</p>}

            {!loading && !error && view.page === 'product' && (
              <p className="message">Loading product…</p>
            )}

            {!loading && !error && featured.length > 0 && searchTerm === null && (
              <section>
                <h2>
                  {view.page === 'category'
                    ? 'Top rated in this category'
                    : 'Top rated'}
                </h2>
                <ProductGrid products={featured} onSelect={openProduct} />
              </section>
            )}

            {!loading && !error && searchTerm === null && (
              <section>
                <h2>
                  {view.page === 'category'
                    ? 'More in this category'
                    : 'All products'}
                </h2>
                <ProductGrid
                  products={
                    view.page === 'category'
                      ? products.filter(
                          (product) =>
                            !featured.some((item) => item.id === product.id)
                        )
                      : products
                  }
                  onSelect={openProduct}
                />
              </section>
            )}

            {!loading && !error && searchTerm !== null && (
              <>
                {products.length > 0 ? (
                  <ProductGrid products={products} onSelect={openProduct} />
                ) : (
                  <p className="message">No products matched that search.</p>
                )}
              </>
            )}
          </>
        )}
      </main>

      <footer className="site-footer">A product catalogue demo</footer>
      <style>{styles}</style>
    </div>
  );
}

function ProductGrid({
  products,
  onSelect
}: {
  products: Product[];
  onSelect: (product: Product) => void;
}) {
  if (products.length === 0) {
    return <p className="message">No products to show.</p>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <button
          className="product-card"
          key={product.id}
          onClick={() => onSelect(product)}
        >
          <span className="image-wrap">
            <img src={product.imageUrl} alt={product.title} loading="lazy" />
          </span>
          <span className="product-category">{product.category}</span>
          <span className="product-title">{product.title}</span>
          <span className="product-meta">
            <span>${product.price.toFixed(2)}</span>
            <span>★ {product.rating.toFixed(1)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function ProductDetails({
  product,
  onBack
}: {
  product: Product;
  onBack: () => void;
}) {
  return (
    <article className="product-detail">
      <button className="back-button" onClick={onBack}>
        ← Back to products
      </button>

      <div className="detail-layout">
        <div className="detail-image">
          <img src={product.imageUrl} alt={product.title} />
        </div>

        <div>
          <p className="eyebrow">{product.category}</p>
          <h1>{product.title}</h1>
          <p className="detail-rating">★ {product.rating.toFixed(1)} rating</p>
          <p className="detail-price">${product.price.toFixed(2)}</p>
          <p className="detail-description">{product.description}</p>
          <EnquiryForm productId={product.id} />
        </div>
      </div>
    </article>
  );
}

const styles = `
  * { box-sizing: border-box; }

  body {
    margin: 0;
    background: #f5f6f7;
    color: #20252a;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }

  button, input, textarea { font: inherit; }
  button { cursor: pointer; }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  .site-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 18px max(5vw, 24px);
    background: #fff;
    border-bottom: 1px solid #e6e8eb;
  }

  .brand {
    border: 0;
    background: none;
    color: #142b4a;
    font-weight: 800;
    font-size: 22px;
  }

  .brand span { color: #e55420; }

  .search { display: flex; width: min(480px, 55vw); }

  .search input {
    flex: 1;
    min-width: 0;
    border: 1px solid #ccd2d8;
    border-right: 0;
    border-radius: 8px 0 0 8px;
    padding: 11px 14px;
    outline-color: #e55420;
  }

  .search button {
    border: 0;
    color: #fff;
    background: #e55420;
    border-radius: 0 8px 8px 0;
    padding: 0 18px;
    font-weight: 700;
  }

  .category-nav {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 12px max(5vw, 24px);
    background: #142b4a;
  }

  .category-nav button {
    flex: 0 0 auto;
    border: 0;
    border-radius: 20px;
    padding: 8px 14px;
    color: #fff;
    background: transparent;
    text-transform: capitalize;
  }

  .category-nav button:hover { background: #29466c; }

  .content {
    width: min(1200px, 90vw);
    margin: 0 auto;
    padding: 44px 0 64px;
    flex: 1;
  }

  .page-heading { margin-bottom: 32px; }

  .eyebrow {
    color: #e55420;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: .12em;
    text-transform: uppercase;
  }

  h1 {
    margin: 6px 0 10px;
    color: #142b4a;
    font-size: clamp(30px, 4vw, 42px);
  }

  h2 { margin: 38px 0 18px; color: #142b4a; font-size: 22px; }

  .page-heading > p:last-child { color: #68727c; }

  .product-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(205px, 1fr));
    gap: 18px;
  }

  .product-card {
    display: flex;
    flex-direction: column;
    text-align: left;
    padding: 16px;
    min-width: 0;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #fff;
    transition: transform .15s, box-shadow .15s;
  }

  .product-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px #142b4a14;
  }

  .image-wrap {
    height: 175px;
    display: grid;
    place-items: center;
    margin-bottom: 15px;
  }

  .image-wrap img { max-width: 100%; max-height: 100%; object-fit: contain; }

  .product-category { color: #68727c; font-size: 12px; text-transform: capitalize; }

  .product-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 44px;
    margin: 7px 0 12px;
    color: #20252a;
    font-weight: 650;
    line-height: 1.4;
  }

  .product-meta {
    display: flex;
    justify-content: space-between;
    color: #142b4a;
    font-weight: 750;
  }

  .product-meta span:last-child, .detail-rating { color: #c47a0b; }
  .message { padding: 24px 0; color: #68727c; }
  .error { color: #b42318; }

  .site-footer {
    padding: 22px 5vw;
    background: #142b4a;
    color: #fff;
    text-align: center;
  }

  .product-detail { padding: 10px 0; }

  .back-button {
    margin-bottom: 24px;
    border: 0;
    background: none;
    color: #29466c;
    font-weight: 700;
  }

  .detail-layout {
    display: grid;
    grid-template-columns: minmax(250px, .9fr) 1.1fr;
    gap: 48px;
    align-items: center;
  }

  .detail-image {
    display: grid;
    place-items: center;
    height: 440px;
    padding: 30px;
    border-radius: 14px;
    background: #fff;
  }

  .detail-image img { max-width: 100%; max-height: 100%; object-fit: contain; }
  .detail-price { color: #142b4a; font-size: 30px; font-weight: 800; }
  .detail-description { color: #59636e; line-height: 1.75; }

  .enquiry-form {
    display: grid;
    gap: 14px;
    margin-top: 28px;
    padding: 20px;
    border: 1px solid #e5e8eb;
    border-radius: 12px;
    background: #fff;
  }

  .enquiry-form h2 { margin: 0 0 4px; }

  .enquiry-form label {
    display: grid;
    gap: 6px;
    color: #38434d;
    font-size: 14px;
    font-weight: 650;
  }

  .enquiry-form input, .enquiry-form textarea {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #ccd2d8;
    border-radius: 7px;
    font: inherit;
  }

  .submit-enquiry {
    justify-self: start;
    border: 0;
    border-radius: 7px;
    padding: 11px 18px;
    background: #e55420;
    color: white;
    font-weight: 700;
  }

  .submit-enquiry:disabled { opacity: .65; cursor: wait; }

  .enquiry-success {
    margin-top: 24px;
    padding: 16px;
    border-radius: 8px;
    background: #eaf7ed;
    color: #216e39;
  }

  @media (max-width: 650px) {
    .site-header { align-items: stretch; flex-direction: column; gap: 14px; }
    .search { width: 100%; }
    .content { padding-top: 28px; }
    .detail-layout { grid-template-columns: 1fr; gap: 26px; }
    .detail-image { height: 300px; }
  }
`;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <App />
);
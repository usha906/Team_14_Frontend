import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { productApi } from "../../api/productApi";
import { categoryApi } from "../../api/categoryApi";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import ProductCard from "../../components/product/ProductCard";
import "./customer.css";

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest" },
  { value: "price:asc", label: "Price: Low to High" },
  { value: "price:desc", label: "Price: High to Low" },
  { value: "averageRating:desc", label: "Top Rated" },
];

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ content: [], totalPages: 0, pageNumber: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Local filter draft (applied on submit / change), URL is source of truth
  const [keyword, setKeyword] = useState(searchParams.get("q") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const categoryId = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "createdAt:desc";
  const page = parseInt(searchParams.get("page") || "0", 10);

  useEffect(() => {
    categoryApi.getAll().then((res) => setCategories(res.data || [])).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [sortBy, direction] = sort.split(":");
    const q = searchParams.get("q");
    const hasFilters = categoryId || minPrice || maxPrice || q;

    try {
      let res;
      if (hasFilters) {
        res = await productApi.filter({
          categoryId: categoryId || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          keyword: q || undefined,
          page,
          sortBy,
          direction,
        });
      } else {
        res = await productApi.browse({ page, sortBy, direction });
      }
      setResult(res.data);
    } catch (err) {
      setError(err.message || "Could not load products.");
      setResult({ content: [], totalPages: 0, pageNumber: 0, totalElements: 0 });
    } finally {
      setLoading(false);
    }
  }, [searchParams, categoryId, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  const applyFilters = (e) => {
    e?.preventDefault();
    const next = new URLSearchParams(searchParams);
    keyword ? next.set("q", keyword) : next.delete("q");
    minPrice ? next.set("minPrice", minPrice) : next.delete("minPrice");
    maxPrice ? next.set("maxPrice", maxPrice) : next.delete("maxPrice");
    next.set("page", "0");
    setSearchParams(next);
  };

  const setCategory = (id) => {
    const next = new URLSearchParams(searchParams);
    id ? next.set("category", id) : next.delete("category");
    next.set("page", "0");
    setSearchParams(next);
  };

  const setSort = (value) => {
    const next = new URLSearchParams(searchParams);
    next.set("sort", value);
    setSearchParams(next);
  };

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(p));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <Navbar />

      <div className="container qc-catalog">
        <aside className="qc-filters">
          <form onSubmit={applyFilters}>
            <div className="field">
              <label>Search</label>
              <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search products…" />
            </div>

            <div className="qc-filter-block">
              <span className="qc-filter-title">Category</span>
              <button
                type="button"
                className={`qc-filter-chip ${!categoryId ? "active" : ""}`}
                onClick={() => setCategory("")}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={`qc-filter-chip ${String(categoryId) === String(c.id) ? "active" : ""}`}
                  onClick={() => setCategory(c.id)}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="qc-filter-block">
              <span className="qc-filter-title">Price range</span>
              <div className="qc-price-row">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span>–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Apply filters
            </button>
          </form>
        </aside>

        <main className="qc-catalog-main">
          <div className="qc-catalog-head">
            <h1>{categoryId ? categories.find((c) => String(c.id) === categoryId)?.name : "All groceries"}</h1>
            <div className="qc-sort">
              <label htmlFor="sort">Sort by</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!loading && <p className="qc-result-count">{result.totalElements} products found</p>}

          {error && <div className="form-error-banner">{error}</div>}

          {loading ? (
            <div className="qc-product-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div className="qc-skeleton-card" key={i} />
              ))}
            </div>
          ) : result.content.length === 0 ? (
            <div className="qc-empty">
              <p>No products match these filters yet.</p>
            </div>
          ) : (
            <div className="qc-product-grid">
              {result.content.map((p) => (
                <ProductCard product={p} key={p.id} />
              ))}
            </div>
          )}

          {result.totalPages > 1 && (
            <div className="qc-pagination">
              <button disabled={page === 0} onClick={() => goToPage(page - 1)}>
                ← Prev
              </button>
              <span>
                Page {result.pageNumber + 1} of {result.totalPages}
              </span>
              <button disabled={result.last} onClick={() => goToPage(page + 1)}>
                Next →
              </button>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
